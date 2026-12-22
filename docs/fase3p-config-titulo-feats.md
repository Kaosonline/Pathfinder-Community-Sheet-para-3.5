# Fase 3p — Título Feats e layout da aba Configuration

Data: 2026-12-22
Pasta: `D&D 3.5 Community/dev/src/`

## Título "Feats" sumido (aba Abilities)

A lista genérica de abilities tem títulos por aba (`selected-tabtitle`), mas o
`tab1` (Feats) do PC não existia — o título que aparecia antes vinha da lista
legada, removida na fase 3o. Adicionado
`<span class="tab1 nontable-name selected-tabtitle" data-i18n="feats">Feats</span>`
(no NPC já existia).

## Configuration

A tabela de configuração é um grid de 3 colunas (`.sheetconfig .table-row`:
`grid-template-columns: 10em 1fr 1fr`), então cada linha rende melhor com
múltiplos de 3 células. Duas linhas estavam fora do padrão:

- **Spells**: tinha 5 células (nome, Uses Spells, célula vazia, nome `&nbsp;`,
  Has multiple spellcasting classes), quebrando em 2 linhas tortas. Reduzida a 3:
  `[Spells][Uses Spells][Has multiple spellcasting classes]`.
- **Abilities Lists**: tinha 7 células em 3 linhas fora de ordem (o "Use Separate
  Feats List" caía na coluna 1 da linha seguinte, e um `&nbsp;` escuro ocupava a
  coluna 3 inteira). Reordenada para 6 células em 2 linhas limpas:
  `[Abilities Lists][Racial][Feats]` / `[&nbsp;][Class][Spell-like]`.

Layout conferido renderizando a seção no Edge headless com o CSS real e medindo as
posições das células.

## Validação

- `<div>` balanceado (1892/1892).
- `npm run prod` verde; `npm test`: 55 ok, 0 falhas.
- `final-check.py`: TUDO CERTO (`[attr] regressao=[]`, `[i18n] regressao=[]`).
