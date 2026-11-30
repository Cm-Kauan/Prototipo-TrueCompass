import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { api } from '../api'
import { vibrar } from '../lib/util'
import type { Mensagem } from '../tipos'
import { Aviso } from '../ui/Folha'
import { Icone } from '../ui/Icone'
import { Painel } from './Perfil'

const RAPIDAS: Record<'passageiro' | 'motorista', string[]> = {
  passageiro: ['Já estou no local', 'Estou chegando', 'Pode me esperar um minuto?', 'Ok, obrigado!'],
  motorista: ['Estou chegando', 'Cheguei ao local', 'Estou em frente', 'Ok!'],
}

/** Um aviso de digitação a cada 2,2 s basta: o indicador dura 4,5 s do outro lado. */
const INTERVALO_DIGITANDO_MS = 2200

function hora(iso: string | null) {
  if (!iso) return ''
  const data = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? iso : `${iso}Z`)
  return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

/** Três pontinhos pulando — o sinal que todo app de mensagem usa. */
function BalaoDigitando({ nome }: { nome: string }) {
  return (
    <motion.div className="balao dele digitando" initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                aria-label={`${nome} está digitando`}>
      {[0, 1, 2].map((i) => (
        <motion.i key={i} animate={{ y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />
      ))}
    </motion.div>
  )
}

/**
 * Aviso que desce sobre o mapa quando chega mensagem com o chat fechado.
 *
 * POR QUE EXISTE: antes, a mensagem do outro lado virava só um número no
 * botão "Mensagem", dentro da folha. Quem estava olhando o mapa não via nada
 * — a mensagem chegava e não aparecia. Agora ela aparece com o texto, e um
 * toque abre a conversa. Arrastar para cima dispensa.
 */
export function AvisoDeMensagem({ mensagem, de, aoAbrir, aoFechar }: {
  mensagem: Mensagem; de: string; aoAbrir: () => void; aoFechar: () => void
}) {
  // A contagem recomeça a cada mensagem nova: duas seguidas não somem juntas.
  useEffect(() => {
    const id = setTimeout(aoFechar, 7000)
    return () => clearTimeout(id)
  }, [mensagem.id])

  return (
    <motion.button className="aviso-mensagem" onClick={aoAbrir}
                   initial={{ y: -110, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                   exit={{ y: -110, opacity: 0 }}
                   transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                   drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.6, bottom: 0 }}
                   onDragEnd={(_e, info) => { if (info.offset.y < -24) aoFechar() }}>
      <span className="aviso-avatar" aria-hidden="true">{de.slice(0, 1).toUpperCase()}</span>
      <span className="aviso-corpo">
        <b>{de}</b>
        <span className="aviso-texto">{mensagem.texto}</span>
      </span>
      <span className="aviso-acao" aria-hidden="true"><Icone nome="chat" tamanho={18} /></span>
    </motion.button>
  )
}

/**
 * Chat da corrida. O histórico vem do backend uma vez; as mensagens novas
 * chegam pelo WebSocket da corrida (`novaMensagem`) — nada de consultar a
 * cada segundo. A própria mensagem enviada entra pela resposta do POST, e o
 * eco que volta pelo socket é fundido pelo id.
 */
export function TelaChat({ token, corridaId, euId, papel, outroNome, novaMensagem, digitandoPor,
                           lidasAte, aberto, aoFechar }: {
  token: string; corridaId: number; euId: number; papel: 'passageiro' | 'motorista'
  outroNome: string; novaMensagem: Mensagem | null; digitandoPor: number | null
  lidasAte: number; aberto: boolean; aoFechar: () => void
}) {
  const [mensagens, definirMensagens] = useState<Mensagem[]>([])
  const [texto, definirTexto] = useState('')
  const [enviando, definirEnviando] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const fimRef = useRef<HTMLDivElement>(null)
  const ultimoAviso = useRef(0)

  // São sempre duas pessoas na conversa: quem não sou eu é o outro lado.
  const outroDigitando = digitandoPor !== null && digitandoPor !== euId

  // Funde pelo id em vez de só acrescentar: a mesma mensagem pode voltar com
  // `lida_em` preenchido, e o recibo precisa aparecer sem recarregar nada.
  const juntar = (novas: Mensagem[]) => definirMensagens((atual) => {
    const porId = new Map(atual.map((m) => [m.id, m]))
    for (const m of novas) porId.set(m.id, { ...porId.get(m.id), ...m })
    return [...porId.values()].sort((a, b) => a.id - b.id)
  })

  useEffect(() => { api.mensagens(token, corridaId).then(juntar).catch((f: Error) => definirErro(f.message)) }, [corridaId])
  useEffect(() => { if (novaMensagem) juntar([novaMensagem]) }, [novaMensagem?.id])
  useEffect(() => { fimRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) },
            [mensagens.length, outroDigitando, aberto])

  // Com a conversa aberta, o que chega do outro lado já nasce lido. Falhar
  // aqui não atrapalha ninguém: o "visto" é cortesia, não regra de negócio.
  useEffect(() => {
    if (!aberto) return
    if (!mensagens.some((m) => m.autor_id !== euId && !m.lida_em)) return
    api.marcarLidas(token, corridaId).catch(() => {})
  }, [aberto, mensagens.length])

  function aoDigitar(valor: string) {
    definirTexto(valor)
    const agora = Date.now()
    if (!valor.trim() || agora - ultimoAviso.current < INTERVALO_DIGITANDO_MS) return
    ultimoAviso.current = agora
    api.avisarDigitando(token, corridaId).catch(() => {})
  }

  async function enviar(conteudo: string) {
    const limpo = conteudo.trim()
    if (!limpo || enviando) return
    definirEnviando(true)
    definirErro(null)
    try {
      juntar([await api.enviarMensagem(token, corridaId, limpo)])
      definirTexto('')
      vibrar(8)
    } catch (f) {
      definirErro((f as Error).message)
    } finally {
      definirEnviando(false)
    }
  }

  // O recibo vai só na última que eu mandei: repetir "Visto" em cada balão
  // vira ruído, e é a última que diz se a conversa chegou.
  const minhaUltima = [...mensagens].reverse().find((m) => m.autor_id === euId)

  return (
    <Painel titulo={outroNome} aoFechar={aoFechar}>
      <div className="chat-mensagens" role="log" aria-live="polite">
        {mensagens.length === 0 && !erro && (
          <div className="chat-vazio">
            <Icone nome="chat" tamanho={30} />
            <span>Combine o embarque com {outroNome}. As mensagens ficam só nesta corrida.</span>
          </div>
        )}
        <AnimatePresence initial={false}>
          {mensagens.map((m) => {
            const minha = m.autor_id === euId
            const lida = Boolean(m.lida_em) || m.id <= lidasAte
            return (
              <motion.div key={m.id} className={`balao ${minha ? 'minha' : 'dele'}`}
                          initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
                <span>{m.texto}</span>
                <small>
                  {hora(m.criada_em)}
                  {minha && m.id === minhaUltima?.id && (
                    <span className={`recibo ${lida ? 'lida' : ''}`}>{lida ? 'Visto' : 'Enviada'}</span>
                  )}
                </small>
              </motion.div>
            )
          })}
          {outroDigitando && <BalaoDigitando key="digitando" nome={outroNome} />}
        </AnimatePresence>
        <div ref={fimRef} />
      </div>
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
      <div className="chat-rapidas">
        {RAPIDAS[papel].map((r) => (
          <button key={r} className="chip" onClick={() => enviar(r)} disabled={enviando}>{r}</button>
        ))}
      </div>
      <form className="chat-entrada" onSubmit={(e) => { e.preventDefault(); enviar(texto) }}>
        <input className="campo-texto" value={texto} maxLength={500} placeholder={`Mensagem para ${outroNome}`}
               onChange={(e) => aoDigitar(e.target.value)} aria-label="Mensagem" />
        <motion.button type="submit" className="botao-enviar" disabled={!texto.trim() || enviando}
                       whileTap={{ scale: 0.85 }} aria-label="Enviar">
          <Icone nome="seta" tamanho={20} />
        </motion.button>
      </form>
    </Painel>
  )
}
