# Banner do TrueCompass

Banner apresentado na **Mostra de Trabalhos A3 — Expo São Judas 2026/2**.

| | |
|---|---|
| Arquivo para impressão | [`banner_truecompass.pdf`](banner_truecompass.pdf) — **90 × 120 cm**, retrato, vetorial |
| Prévia | [`previa_banner.png`](previa_banner.png) |
| Como foi feito | [`v2/`](v2/) — gerador em HTML, capturas, logotipo e a medição dos algoritmos |
| Acabamento | lona ou papel fosco, canaleta plástica e cordão |

## O PDF está à frente do gerador

O PDF é a **versão apresentada** (a 6ª), exportada pelo squad. O `v2/gerar.py`
deste repositório ainda produz a versão anterior: rodá-lo hoje sobrescreve o
banner com um desatualizado.

O que mudou da versão do gerador para a apresentada:

- `9,9×` no lugar de `10×` (o gerador arredonda 66.015 / 6.687 para inteiro);
- indicador `89,9% menos cruzamentos visitados frente ao Dijkstra` no lugar de
  `137 mil cruzamentos reais no grafo`;
- cabeçalho com o responsável pela parte teórica (Prof. Ricardo Cassissa
  Abdala) e o coordenador (Edgard Luiz Bernardes Valderramas), e os nomes
  completos dos integrantes;
- legendas em ABNT nas quatro figuras e no gráfico («Fonte: Elaborado pelos
  autores, 2026»), e referências por extenso no rodapé.

Antes de gerar de novo, traga essas mudanças para o `gerar.py` — senão elas se
perdem.

## O que saiu daqui

Houve antes um banner gerado por um script em ReportLab (`gerar_banner.py`),
com as fontes Montserrat e capturas próprias. Foi substituído por este; o
script, as fontes e as capturas ficam no histórico, no commit `2e3ae9f`.
