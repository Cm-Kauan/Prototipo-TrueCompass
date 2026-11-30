# Banner do TrueCompass

O banner é o da **Mostra de Trabalhos A3 — Expo São Judas 2026/2**, e está em
[`v2/`](v2/):

| | |
|---|---|
| Arquivo para impressão | [`v2/banner_truecompass_v2.pdf`](v2/banner_truecompass_v2.pdf) — **90 × 120 cm**, retrato |
| Prévia | [`v2/previa.png`](v2/previa.png) |
| Como foi feito | [`v2/README.md`](v2/README.md) |

## O PDF está à frente do gerador

O PDF aqui é a **versão apresentada** (a 6ª), exportada pelo squad. O
`v2/gerar.py` deste repositório ainda produz a versão anterior: rodá-lo hoje
sobrescreve o PDF com um banner desatualizado.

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

A versão anterior do banner era gerada por um script em ReportLab
(`gerar_banner.py`), com as fontes Montserrat e capturas próprias. Foi
substituída pelo banner do squad; o script, as fontes e as capturas saíram do
repositório e ficam no histórico, no commit anterior a este.
