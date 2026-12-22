# Fase 3q — Spellcasting Ability x Bonus Spells, e Compact mode ao abrir

Data: 2026-12-22
Pasta: `D&D 3.5 Community/dev/src/`

## 1. Separar Spellcasting Ability de Bonus Spells

No 3.5 há classes que conjuram com uma habilidade e recebem magias bônus por outra
(ex.: conjurar com CHA, bônus por WIS).

- O seletor da tabela **Spells/Day** (coluna Bonus Spells) passou a ser
  `spellclass-N-bonus-ability`; `updateBonusSpells` lê esse valor com fallback
  para `spellclass-N-ability` (o NPC tem só um seletor).
- Novo evento `change:spellclass-REPLACE-bonus-ability` → `updateBonusSpells`.

## 2. Mover Spellcasting Ability para a tabela "Spellcasting Ability"

- O seletor de habilidade saiu da tabela "Roll adjustments" e foi para a tabela
  **Spellcasting Ability**, ao lado de Concentration + Misc (PC, classes 0–2).
- Em "Roll adjustments" voltou o valor **Cast Def. Bonus** (`Concentration-N-def`
  = total da perícia Concentration), útil para o teste de conjurar defensivamente.
- Cabeçalhos atualizados ("Ability" na tabela de concentração; "Cast Def. Bonus"
  na de ajustes).

## 3. Compact mode sempre ligado ao abrir

- Nova opção na configuração: **"Always open in Compact mode"** (`always_compact`,
  marcada por padrão).
- Em `PFCustom`, um handler dedicado de `sheet:opened` (`forceCompactOnOpen`) grava
  `readonly_show = 0`, que aplica o modo Compact (`is-readonly`), e aplica a classe
  na hora. O jogador ainda pode alternar para Edit normalmente; a opção pode ser
  desmarcada na configuração.
- Primeira versão tentava detectar `eventInfo.sourceAttribute === 'sheet:opened'`
  dentro do handler compartilhado; o evento não garante esse campo, por isso não
  funcionava.

## Validação

- `<div>` balanceado (1893/1893).
- `npm run prod` verde; `npm test`: 55 ok, 0 falhas.
- `final-check.py`: TUDO CERTO (`[attr] regressao=[]`, `[i18n] regressao=[]`).
