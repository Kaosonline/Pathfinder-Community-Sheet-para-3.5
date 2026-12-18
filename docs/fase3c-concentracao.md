# Fase 3c — Concentração

Data: 2026-12-18
Build de produção verde (`npm run prod`, 2 warnings de tamanho).

## Regra 3.5 (SRD)

- Concentration (Con) é **perícia**: `1d20 + ranks + mod CON + misc`.
- Conjurar defensivamente: **DC 15 + nível da magia**.
- Dano durante a conjuração: DC 10 + dano + nível da magia; agarrado:
  DC 20 + nível; etc.

No Pathfinder a perícia não existe: conjurar defensivamente usava
**Spellcraft, DC 15 + 2× nível**, e a "concentração" da ficha era
nível de conjurador + mod. de habilidade.

## Implementação

- `PFSpellOptions.js`: `defDC = 15 + nível da magia` (era `15 + 2×`).
- `index.html`: os campos `attr_Concentration-{0,1,2}-def` (antes manuais)
  passam a ser readonly com `value="@{Concentration}"` — ou seja, o total
  da perícia Concentration que criamos na fase 3a.
- `PFSpells.js`: a concentração por magia passa a ser
  `@{Concentration} + misc de classe + misc da magia` (antes:
  nível de conjurador + mod. de habilidade + misc).
- Botões de rolagem de Concentration (3 classes): `1d20 + @{Concentration}`.

## Resíduos conhecidos

- `Concentration-<idx>-mod` (dropdown de habilidade por classe) ainda
  existe e é exibido, mas não entra mais na concentração (a perícia já
  inclui CON). Limpeza de UI na fase de publicação.
- Modos de falha de magia, penalidade de armadura arcana e demais checks
  de magia não foram alterados.

## Pendente

- Teste em jogo (fase 5): conjurar defensivamente com magia de 1º e 5º
  nível, com e sem ranks em Concentration, verificando a DC no template.
