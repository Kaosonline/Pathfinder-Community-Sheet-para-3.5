# Fase 3m — Checkup de legado Pathfinder e Concentration ability

Data: 2026-12-21
Pasta: `D&D 3.5 Community/dev/src/`
Método: varredura por termos PF (HTML + JS), correções pontuais, `npm run prod`
verde, `npm test` (55 asserts) e `final-check.py`.

## Concentration ability (aba Magias)

- `Concentration-N-ability` / `Concentration-N-mod` renomeados para
  `spellclass-N-ability` / `spellclass-N-ability-mod` em HTML (9 selects), JS
  (`PFSpellCasterClasses`, `PFSpells`), mapas de dropdown (`PFConst`) e migração
  (`PFCustom`).
- O seletor foi mantido porque é a **habilidade-chave da classe conjuradora**,
  necessária no 3.5 para a DC das magias (10 + nível + mod) e magias bônus por dia.
  O que saiu foi o conceito PF de "concentration ability".

## Save DC errado (print)

- Os defaults do HTML da coluna Save DC eram 22, 33, … 99 (typo) em vez de
  12, 13, … 19. Corrigidos nas 3 classes (24 valores).

## Outros legados PF removidos

| Item | Onde |
|---|---|
| Tipo de bônus "Trait" | `PFBuffs.js` (lista de tipos e mapa para `init-trait`/`Fort-trait`/…) |
| Colunas "Trait" | tabelas de iniciativa e saves (`init-trait`, `Fort-trait`, `Ref-trait`, `Will-trait`) |
| Classes PF na habilidade de conjuração | `PFDB.casterDefaultAbility` (oracle, witch, alchemist, summoner, inquisitor, magus) |
| Alias de lista de magias PF | `PFSpells.classesUsingOtherSpellLists` (esvaziado) |
| Dados mortos com perícias PF | `PFDB.creatureTypeClassSkills`/`creatureSubtypeClassSkills` |
| Rótulo "Attack and Combat Maneuver Bonuses" | agora "Attack and Grapple Bonuses" |
| Comentários citando investigator/summoner/magus | `PFSkills.js`, `PFSpells.js` |

## O que a varredura considerou limpo

- Buffs PF (hexes, rage unchained, judgment, panache, grit, channeling): 0.
- Condições: lista compatível com o 3.5 (só `bleed` é PF, mantido por ser inofensivo).
- "alchemist" em `PFInventory` é item alquímico 3.5 (legítimo).
- Menções em changelog ("removidos subsistemas…") são históricas.

## Validação

- `npm run prod` verde; `npm test`: 55 ok, 0 falhas.
- `final-check.py`: TUDO CERTO.
