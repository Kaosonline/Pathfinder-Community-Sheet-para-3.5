# Fase V3 — Templates de rolagem do chat

Data: 2026-12-21
Build de produção verde; harness 55/55; `final-check.py` sem inconsistências.
Só CSS (`dev/src/dnd35.css`), nenhuma macro ou nome de parâmetro alterado.

## Como funciona

Cada macro de rolagem passa parâmetros ao template do Roll20
(`&{template:pf_...}`). O parâmetro `{{color=@{rolltemplate_color}}}` vira a
classe `sheet-color-<valor>` e o CSS mapeia cada valor para as variáveis
`--sheet-pf-bg` / `--sheet-pf-text` etc. O corpo do template consome:

- `--sheet-pf-bg` / `--sheet-pf-text` na barra de título, links e bordas;
- `--sheet-pf-oddbg` nas linhas alternadas;
- `--sheet-pf-header-specfont` na fonte do título.

## Mudanças

Defaults do tema (bloco das variáveis dos templates):

| Variável | Antes | Depois |
|---|---|---|
| `--sheet-pf-bg` | Black | couro `#2a1d11` |
| `--sheet-pf-text` | White | dourado-creme `#e8cf7a` |
| `--sheet-pf-oddbg` | WhiteSmoke | pergaminho `#f0e6cb` |
| `--sheet-pf-sec` | SteelBlue | ouro `#c9a227` |
| `--sheet-pf-ter` | LightGray | bronze claro `#ddc99d` |
| `--sheet-pf-header-specfont` | Ubuntu | serifada (Georgia, Times, Book Antiqua) |

Acabamento (bloco novo ao fim do CSS):

- Moldura dos templates: fundo de papel `#f5eedb`, borda dourada 1px,
  sombra em tom de couro, texto tinta.
- Título serifado com espaçamento.
- **Acento por tipo** como faixa inferior do título: magia roxo profundo
  (`#5b3a8c`), ataque vermelho-tijolo (`#8b2e1f`), defesa azul-ardósia
  (`#33506b`) e bloco/genérico/ability bronze (`#b08a3e`).
- Linhas de magia/ataque por grupo em papel claro `#fbf6e9` (antes branco).
- **Dark mode do chat** (`sheet-rolltemplate-darkmode`): fundo tinta
  `#1d1712`, borda dourada, texto creme; grupos em `#2a221a`.

## Preservado

- O dropdown "Heading background and border Color" e todas as classes
  `sheet-color-*` (o usuário continua escolhendo a cor do título; o padrão é
  que mudou para o couro do tema).
- Fontes opcionais do usuário, templates acessíveis e estrutura das macros.

## Validação

- Chaves CSS balanceadas (928/928); build sem erros.
- `npm test`: 55 ok, 0 falhas.
- `final-check.py`: TUDO CERTO.
- Conferência visual no chat do Roll20 pendente (fase 5).
