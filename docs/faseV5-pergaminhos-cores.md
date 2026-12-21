# Fase V5 — Pergaminhos e cores do cabeçalho das rolagens

Data: 2026-12-21
Build verde; harness 55/55; `final-check.py` sem inconsistências; chaves CSS
943/943. Só CSS.

## 1) Parchment 1 e 2: abas/botões invisíveis quando selecionados

Causa: os blocos dos pergaminhos sobrescreviam o fundo de `.tab`,
`.table-name`, `.table-row-name`, `.emphasize-field`, `.boldlabel-check:checked
+ b` e `.condition-exists:checked + label` para couro escuro **sem** ajustar a
cor do texto (que o tema novo define como couro escuro) → texto escuro sobre
fundo escuro. Em dark mode também forçavam `color: initial` em `label`,
afetando rótulos de abas.

Correção: os blocos de pergaminho agora mudam **apenas** o fundo do wrapper
(gradiente de papel) e a cor de textos de papel (dark mode: `.small-label2
span`, `.calc`, `input.calc`, `input:disabled`). Todos os overrides de fundo
de elementos e o `color: initial` em `label` foram removidos. As setas de
seção e o divisor de subnav na variante pergaminho passaram de
`darkslategray`/`darkkhaki` para couro/ouro.

## 2) "Heading background and border Color": cores estranhas

Causa: o tema novo definiu o texto padrão do título como dourado
(`--sheet-pf-text: #e8cf7a`). As classes de cor que não definiam texto
próprio herdavam o dourado mesmo sobre fundos escuros (ex.: Dark Grey,
Dark Pink) ou claros (ex.: Cyan), gerando combinações ilegíveis.

Correção: regras ao fim do CSS definindo texto legível por fundo, para os 6
templates:
- **texto branco** em: darkgrey, red, darkred, darkorange, darkyellow,
  green, darkgreen, blue, darkblue, darkpink, teal, darkteal, darkcyan,
  purple, darkpurple, darkviolet, saddlebrown, olive, darkolivegreen;
- **texto preto** em: darkazure, cyan;
- os demais já definiam texto (white, grey, orange, yellow, gold, azure,
  pink, violet, chocolate, peru, tan, sandybrown).

O dropdown e todas as opções continuam funcionando; o padrão (sem cor)
segue couro + dourado.

## 3) Aba selecionada invisível com Parchment 1/2

Sintoma: com Parchment 1 ou 2 em "Choose Background", a aba **selecionada**
(ex.: "Enabled" entre All e Disabled; "Attacks" entre Defenses e Abilities)
desaparecia, enquanto as demais apareciam normais.

Causa: a regra de aba ativa aplica `z-index: -1` (para a aba parecer
"conectada" ao conteúdo abaixo) e o wrapper do pergaminho ganha um
`background-image` que passa a cobrir a aba com z-index negativo. O
`color` do wrapper do pergaminho também cascateava para os rótulos das abas.

Correção (regras ao fim do CSS, específicas para `parchment-1/2:checked`):
abas não selecionadas de volta a couro + creme; aba selecionada (tab0–tab11
e tab99) em dourado + texto couro, negrito e **`z-index: 0`**.

## 4) Abas ativas de todas as categorias em dourado

Na navegação de buffs (e demais navs), só a aba "All" (tab99) tinha sido
retematizada; as outras abas selecionadas (ex.: "Disabled", tab11)
continuavam **pretas** pela regra original. A regra de aba ativa foi
unificada: todas as tab0–tab11 e tab99 selecionadas usam agora fundo
dourado `#c9a227`, texto couro escuro e negrito, com sombra/contorno da
paleta.
