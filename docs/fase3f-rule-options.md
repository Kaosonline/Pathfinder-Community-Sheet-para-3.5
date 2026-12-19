# Fase 3f — Rule Options restantes do Pathfinder

Data: 2026-12-18
Pasta: `D&D 3.5 Community/dev/src/`
Método: cada grupo removido seguido de `npm run prod` verde e `npm test` (45 asserts) ao final.

## Escopo

Auditoria da seção "Rule Options" da aba de configurações em busca de
mecânicas que não existem no D&D 3.5.

| Opção | Atributo | Por que saiu |
|---|---|---|
| Enable PFS config settings | `set_pfs` | Pathfinder Society |
| Use Prestige and Fame Points | `use_prestige_fame` | PFS (pontos de prestígio/fama) |
| Use Hero Points | `use_hero_points` | sistema opcional do Pathfinder (APG) |
| Pathfinder Unchained (skills/background/consolidated) | `unchained_skills-show`, `BG-Skill-Use` | livro Pathfinder Unchained |
| Show arcane reservoir (spell points) | `use_spell_points` | Arcanist (Advanced Class Guide) |

## HTML (`index.html`)

- Seção inteira "Rule Options" (incluindo o arrow `core_pfs_show`).
- Seção XP reduzida a XP/Next Level; removidas as colunas Prestige Points,
  Fame e Hero Points e o bloco Faction Notes.
- Checkbox `prestige-show` do cabeçalho.
- Tabelas de spell points das 3 classes de conjuração, o checkbox
  "Uses Spell Points" e o toggle oculto `spellpoints-show`.
- Seção morta de import do HeroLab (o parser já fora removido na fase 2).

## JS

- `PFSheet.js`: ramo `set_pfs` do migrate, defaults
  `spellclass-N-spellpoints-show` e chamada de `migrateSpellPointFlag`.
- `PFHealth.js`: `setToPFS` e handler `change:set_pfs` (o import de
  `PFClassRaceGrid` ficou órfão e foi removido).
- `PFClassRaceGrid.js`/`PFUtils.js`: arredondamento PFS de HP e parâmetro
  `ispfs` de `getAvgHP`.
- `PFSkills.js`/`PFMenus.js`: ramos unchained/background/consolidated.
- `PFMigrate.js`: `migrateSpellPointFlag`.

## CSS (`dnd35.css`)

Regras mortas de `.unchained-show`, `.bg-show`, `.consolidated-show` e
`.spellpoints-sect`.

## Traduções

29 chaves órfãs removidas do `translation.json` (2.135 → 2.106).
As cópias em `translations/<idioma>.json` não foram podadas.

## Validação

- `npm run prod` verde; `npm test` 45/45;
- `final-check.py` TUDO CERTO (`[attr] regressao=[]`, `[i18n] regressao=[]`);
- grep em `index.html`/`*.js`: `set_pfs`, `use_prestige_fame`,
  `use_hero_points`, `unchained_skills-show`, `BG-Skill-Use`,
  `use_spell_points`, `spellpoints`, `herolab_import` = **0**.

## Resíduos Pathfinder ainda presentes (próximos candidatos)

- "Traits" (aba e listas repetíveis; no 3.5 existe só como variante do
  Unearthed Arcana).
- Buffs do dropdown exclusivos do PF (hexes de witch, rage unchained,
  judgment/panache/grit/channeling, …).
- Nomes internos `CMB`/`CMD` mantidos de propósito (fase 3b).
- Changelog interno da ficha citando recursos PF antigos.
