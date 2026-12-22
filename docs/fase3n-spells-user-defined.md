# Fase 3n — Remoção das colunas "User Defined" em Spells/Day

Data: 2026-12-22
Pasta: `D&D 3.5 Community/dev/src/`

## Contexto

A tabela Spells/Day tinha duas colunas configuráveis (`spellclass-N-user_defined_column[2]`):
um campo livre por nível (`spellclass-N-level-K-user`) e a contagem calculada de magias
listadas (`spellclass-N-level-K-total-listed`). Chegou-se a incluir o campo livre no
máximo de Spells/Day, mas o usuário preferiu removê-las: a ficha já permite calcular
slots manualmente.

## Removido

- HTML: 69 linhas (6 cabeçalhos editáveis, 30 células `-user`, 30 células
  `-total-listed`, 3 títulos "Total spells in list").
- `PFSpells.js`: cálculo e escrita de `total-listed` (`totalListed`, campos e setter).
- `PFSpellCasterClasses.js`: o `-user` do máximo de Spells/Day e o evento
  `change:spellclass-CLASSIDX-level-SPELLLEVEL-user`.
- Traduções: `extra-slots`, `spells-listed` (e `total-listed` ficou órfã).

## Validação

- `npm run prod` verde; `npm test`: 55 ok, 0 falhas.
- `final-check.py`: TUDO CERTO.
