# Fase 3b — Grapple

Data: 2026-12-18
Build de produção verde (`npm run prod`, 2 warnings de tamanho).

## Regra 3.5 (SRD)

Grapple check = `1d20 + BAB + mod FOR + modificador de tamanho + misc`,
**oposto** (os dois lados rolam). Escala de tamanho: Fine −16, Diminutive
−12, Tiny −8, Small −4, Medium 0, Large +4, Huge +8, Gargantuan +12,
Colossal +16 — ou seja, **4× o modificador de AC** (no Pathfinder era
±1/±2 por categoria via CMB/CMD com ataque contra defesa estática).

## Implementação (reaproveitando os campos internos CMB/CMD)

Decisão: manter os nomes internos `CMB`/`CMD` (usados por centenas de
macros/roll templates) e mudar apenas **fórmula e rótulo visível**:

- `PFSize.js`: `CMD-size` (modificador de tamanho usado pelo CMB e pela linha CMD)
  agora é `size × −4` (3 ocorrências).
- `PFDefense.js`: `cmd = 10 + BAB + FOR + tamanho3.5 + misc + penalidade + buffs`
  (sem DEX); `cmdFF` espelha `cmd` (flat-footed não altera grapple no 3.5).
- `index.html`: linha "FF CMD" oculta (`display:none`, campos mantidos para
  não quebrar macros); select e exibição de DEX ocultos.
- `translation.json`: rótulos visíveis "CMD"/"CMB"/"CMB Only"/"CMD Notes"
  → "Grapple" / "Grapple Notes" (chaves i18n mantidas).

## O que fica como resíduo conhecido

- `CMB2` (segunda linha de combat maneuver) e dropdowns de habilidade de
  grapple continuam no HTML/JS — inertes para o cálculo (só a FOR do
  primeiro select entra), remoção completa fica para a limpeza de
  publicação.
- Buffs internamente chamados `buff_CMD`/`buff_CMB` agora rotulados Grapple.
- Penalidade de condição "grappled" continua entrando no ataque CMB pelo
  mecanismo geral de penalidades de ataque (no 3.5, estar agarrado dá −4
  nos ataques, mas não no grapple check) — nuance a revisar se incomodar.

## Pendente

- Teste em jogo (fase 5): criatura Large (tamanho +4 no grapple), FOR alta,
  buffs de CMB/CMD, condições.
