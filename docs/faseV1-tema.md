# Fase V1 — Tema visual: tomo escuro e ouro

Data: 2026-12-21
Build de produção verde; harness 55/55; `final-check.py` sem inconsistências.

## Direção

Tomo de couro escuro com detalhes dourados sobre papel creme, inspirado no
PHB 3.5. Densidade "confortável" (mais respiro entre campos).

## Mudanças

Regras-fonte editadas em `dev/src/dnd35.css`:

- **Abas:** fundo couro `#3c2a1a` com texto dourado-creme; aba ativa
  (`.tabinput...:checked`) dourada `#c9a227` com texto couro escuro.
- **h1:** serifada, caixa-alta com espaçamento, couro escuro com faixa
  dourada inferior.
- **Nomes de tabela/seção** (`secondary-table-name`, `table-name`,
  `.section-spellclass`): couro com borda dourada e texto creme.
- **Cabeçalhos de coluna** (`.table-header`): couro com texto creme.
- **Campos calculados** (`.calc`, `:disabled`): tom de papel velho
  `#ece0c2` em vez do azul acinzentado.
- **Fundos de pergaminho** (variantes `parchment-1/2`): gradientes de papel
  na paleta nova.

Bloco anexado ao fim do arquivo (`D&D 3.5 THEME`):

- Variáveis `--dnd-*` no `.pf-wrapper` (couro, ouro, papel, tinta, linha).
- Campos editáveis claros com borda sutil; foco com contorno dourado;
  checkboxes com `accent-color` dourado.
- Títulos de seção (`h2.clickheader`) serifados com barra dourada.
- Densidade confortável: padding de células `.15em .2em`, line-height das
  linhas `1.35em`, altura mínima de inputs, linhas de perícia `1.6em`.
- **Perícias:** linha de class skill com faixa dourada à esquerda e fundo
  âmbar (`:has()` no checkbox `-cs`), zebramento suave alternado.
- **Dark mode do Roll20:** mesma paleta em tinta escura (fundo `#1d1712`,
  campos `#2a221a`, calculados `#3a2f22`, textos creme).

## O que NÃO mudou (por design)

- Nenhum nome de atributo, worker, macro ou template de rolagem.
- Sem imagens/fontes externas novas (serifadas do sistema).
- Templates de rolagem do chat: fase V3.
- Cabeçalho/banner: fase V2.

## Validação

- `npm run prod` sem erros de CSS; chaves balanceadas (912/912).
- `npm test`: 55 ok, 0 falhas (nenhuma mudança de lógica esperada).
- `final-check.py`: TUDO CERTO.
- Conferência visual no Roll20 (claro e escuro) pendente: fase 5.
