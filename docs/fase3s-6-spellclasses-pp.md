# Fase 3s — 6 spell classes e Power Points

Data: 2026-12-22
Pasta: `D&D 3.5 Community/dev/src/`
Método: duplicação das seções existentes, generalização do JS para
`PFConst.spellClassIndexes`, `npm run prod` verde, `npm test` (57 asserts) e
`final-check.py` ao final.

## 1. Mais spell classes (3 → 6)

- HTML: seções das classes 3, 4 e 5 duplicadas no PC (420 linhas cada) e no NPC
  (44 linhas cada), com substituição de `spellclass-2` → `spellclass-N`,
  `Concentration-2` → `Concentration-N`, `section2` → `sectionN`, etc.
- Abas `Spell Class 3/4/5` (PC e NPC), tabcopy `attr_spell_class_r` 3–5 e
  macros `attr_spellclass-N-book(-npc)` para N=3–5.
- Dropdowns de classe nas linhas de magia ganharam 4th/5th/6th Spellcasting Class.
- `PFConst.spellClassIndexes = ['0'..'5']` e generalização de tudo que era fixo
  em 3 classes: `PFSpells` (macros de spellbook, caster types, totais,
  `hide_unprepared`, casamento de nome de classe no import de compêndio, eventos),
  `PFSpellCasterClasses` (multiclasse, menu de spellbooks, level→classe),
  `PFConst` (mapas de equação), `PFCustom`, `PFSheet` (defaults), `PFFeatures`.

## 2. Power Points (psionics 3.5)

Tabela "Power Points" em cada seção de spell class (PC e NPC):

- **Base** manual, **Ability** (INT/WIS/CHA, padrão INT) e **ML** (nível de
  manifestador = nível total da classe).
- **Bônus automático** conforme a tabela do SRD
  ("Ability Modifiers and Bonus Power Points", XPH p. 18):
  `bonus = max(0, floor(mod × ML / 2))`, e `Total = Base + Bônus`.
- Worker `PFSpellCasterClasses.updatePowerPoints`, disparado por mudança da
  habilidade, do base, do nível da classe ou dos mods INT/WIS/CHA.

## Notas técnicas

- O `final-check.py` passou a normalizar referências `@{attr|max}` (que apontam
  para o sufixo `_max`).
- No caminho houve uma duplicação de bloco via PowerShell que quebrou o
  `PFSpells.js`; o problema foi corrigido (linha `if (!(hasHunter…` duplicada),
  o arquivo foi normalizado para LF sem BOM e o parser do Babel confirmou tudo.

## Validação

- `<div>` balanceado (2124/2124).
- `npm run prod` verde; `npm test`: 57 ok, 0 falhas.
- `final-check.py`: TUDO CERTO (`[attr] regressao=[]`, `[i18n] regressao=[]`).
