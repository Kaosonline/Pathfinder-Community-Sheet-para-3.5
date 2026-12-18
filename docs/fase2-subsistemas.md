# Fase 2 — Remoção dos subsistemas Pathfinder

Data: 2026-12-18
Pasta: `D\&D 3.5 Community/dev/src/`
Método: cada remoção seguida de `npm run prod` (build verde todas as vezes).
Escopo do usuário: remover da fonte (não só desligar) Mythic, Psionics,
Occult, Horror/Sanity, Wound Thresholds, parser de NPC e import Hero Lab.

## 2a. Módulos JS removidos (build após cada um)

| Módulo | Referência removida | Arquivo apagado |
|---|---|---|
| `PFHorror.js` | import + `recalculate` na lista paralela (`PFSheet.js`) | sim |
| `PFOccult.js` | import + `recalculate` na lista paralela | sim |
| `PFPsionic.js` | import + `recalculate` na lista paralela | sim |
| `PFMythic.js` | import + `mythicOnce` na cadeia de recálculo core | sim |
| `PFNPCParser.js` | import em `index.js` | sim |
| `HLImport.js` | import em `index.js` | sim |

Também removido `dev/src/Roll20PathfinderExporter_v1_1.hl` (plug-in do
Hero Lab). A seção NPC continua com entrada manual de atributos (`PFNPC.js`).

## 2b. HTML (`index.html`: 18.796 → 18.188 linhas, 2.539.156 → 2.475.899 B)

Removidos, com balanceamento de `<div>` conferido (saldo 0 antes e depois):

- Config: toggles de Wound Threshold/Endurance/Gritty, Mythic Adventures,
  Psionics, Occult Adventures (Kineticist burn, Phrenic Pool), Horror Adventures.
- Seções completas: Sanity (Defenses), Mythic (Core: informação/poder; Abilities:
  abas e listas repetíveis de habilidades e talentos míticos; NPC),
  Psionics (nível de manifestador/power points), Kineticist burn.
- Elementos avulsos: botões de comando míticos + macros ocultas, abas e opções
  de dropdown `mythic`, checkbox "Mythic" de magias (PC e NPC), MR do NPC,
  checkbox de controle `mythic-show`/`psionic-show`/`horror-show`,
  condição de ferimentos (Gritty/Grazed/Wounded/Critical), entrada "Mythic"
  do dropdown de Rule, entrada "Elemental Overflow" do dropdown de buffs.
- Resultado: `mythic`, `psionic`, `horror`, `sanity`, `kineticist`,
  `wound_threshold`, `use_burn` = **0 ocorrências** em `index.html`.

## 2c. Código compartilhado limpo

Cadeia de Wound Thresholds (penalidades):
`PFChecks.js`, `PFSaves.js`, `PFDefense.js`, `PFAttackGrid.js`
(`getWoundsTotal` removido), `PFConditions.js` (`conditionEventsEither`
removido) e `PFUtils.js` (`getWoundPenalty` removido, sem chamadores).
`PFHealth.js`: removidas as funções de wound level/threshold
(`setWoundLevel`, `setWoundLevelLookup`, `setWoundThreshholds`,
`setWoundThreshholdsLookup`) e o HP mítico; `updateCurrHP` perdeu o
parâmetro `usesWounds`.

Outras limpezas:
- `PFFeatures.js`: mythic fora de listas, macros de comando, mapas de tab e
  eventos; `featureLists` sem as seções míticas.
- `PFSpells.js`: mythic removido de atributos repetíveis, do menu de magias
  (`usesMythic`, `isMythic`, ícone) e do array de eventos.
- `PFAbility.js`: mythic fora do mapa de tabs, do `switch` de categoria e do
  handler `showinmenu_all_abilities` (callbacks aninhados simplificados).
- `PFMenus.js`: entradas míticas do `menuMap` removidas.
- `PFSheet.js`: defaults de seções (`sanity-show`, `mythic-info-show`,
  `psionic-info-show`, `burn-show`, `npc-mythic-feats-show`, `mythic-*min/
  expand/column-show`), `case` de descrição e evento de listas de deleção.
- `PFCustom.js`: cases `sanity-ability`/`selected-ability-psionic-power` e
  handler do `kineticist_level`.
- `PFBuffs.js`: buff `elementaloverflow` (usava atributos do Kineticist).
- `PFConst.js`: seções repetíveis míticas, `sanity-ability`, campos psionics/
  kineticist nos dropdowns, macros de burn/blast.

Grep final em `dev/src/*.js`: **0 ocorrências** de mythic/psionic/sanity/
kineticist/use_burn/horror.

## 2d. Traduções

`translation.json`: 84 chaves dos subsistemas removidos apagadas (de 2.198
para 2.114 chaves), mantendo só as sem referência em HTML/JS; JSON validado e
`data-i18n` cruzado contra a lista de chaves (0 regressões vs. a ficha
original). As cópias em `translations/<idioma>.json` não foram podadas
(usadas só na distribuição oficial por idioma do Roll20).

## Validação

- Build de produção verde após cada etapa; HTML final 2.299.295 B, worker
  injetado, `<div>` balanceado.
- Sem teste em jogo ainda (campanha de teste é a fase 5).

## Pendências / resíduos conhecidos

- CSS (`dnd35.css`) ainda tem regras para classes das seções removidas
  (`.mythic-show`, `.horror-sect`, etc.) — inofensivas; limpar na fase de
  publicação.
- `set_pfs`/`use_prestige_fame`/`use_hero_points` e "Advanced Class Guide"
  continuam (não estão na lista de subsistemas do usuário) — avaliar depois.
- Changelog interno da ficha (popup "Info") ainda lista versões antigas com
  recursos PF; reescrever ao final.
- Nomes internos `pf_*`/`PF*` mantidos de propósito (fase 1).
