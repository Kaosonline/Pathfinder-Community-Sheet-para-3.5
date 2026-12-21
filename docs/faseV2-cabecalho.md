# Fase V2 — Cabeçalho/banner

Data: 2026-12-21
Build de produção verde; harness 55/55; `final-check.py` sem inconsistências.

## Mudanças

`dev/src/index.html`:

- O bloco `.pf-logo` (que exibia só o texto "D&D 3.5 Community") foi
  substituído por um **banner próprio**:
  - título serifado "Dungeons & Dragons **3.5** *Community Sheet*";
  - faixa de **estatísticas rápidas** com cartões: HP (atual/máx), AC,
    Touch, FF, Fort, Ref, Will, Init e Grapple.
- Os cartões usam **spans de exibição** (`<span name="attr_X">`) dos
  atributos já calculados pelos workers (HP, HP_max, AC, Touch,
  Flat-Footed, Fort, Ref, Will, init, Grapple) — **nenhum input editável
  novo** e nenhum nome de atributo alterado.
- Rótulos via `data-i18n` com chaves já existentes
  (`hit-points-abbrv`, `armor-class-abbrv`, `touch`, `flat-footed`,
  `fortitude-abbrv`, `reflex-abbrv`, `willpower-abbrv`,
  `initiative-abbrv`, `combat-maneuver-bonus-abbrv` = "Grapple") e
  `quick-stats` (já presente na tradução).

`dev/src/dnd35.css`:

- Regra antiga do `.pf-logo` removida.
- Novas regras `.dnd-banner` (gradiente de couro, moldura dourada dupla,
  sombra interna), `.dnd-banner-title` (serifada, "3.5" em destaque),
  `.dnd-quickstats` e `.dnd-stat` (pílulas de papel com borda bronze,
  rótulo em caixa-alta e separador "/").

## Validação

- `<div>` balanceado no fonte e no build (1959/1959).
- Sem regressões de atributos `@{}` nem de chaves i18n.
- `npm test`: 55 ok, 0 falhas.
- Conferência visual no Roll20 pendente (fase 5).
