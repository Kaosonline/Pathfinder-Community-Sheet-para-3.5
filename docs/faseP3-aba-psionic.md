# Fase P3 — Aba Psionic

Data: 2026-12-22
Build de produção verde; harness 62/62; `final-check.py` sem inconsistências.

## Contexto

A aba substitui a abordagem anterior (Power Points dentro das abas de
conjuração, revertida em P1/P2). Conjuração 3.5 é Vanciana; PP e powers
pertencem ao psionismo, agora numa aba própria e opcional.

## Implementação

### Toggle
- Checkbox `attr_use_psionics` (padrão desligado):
  - oculto `show-psionic-tab` no topo (regras de exibição);
  - opção visível "Uses Psionics" na página de configuração, ao lado de
    "Uses Spells".
- CSS: `.show-psionic-tab:not(:checked) ~ .main .psionictab/.section-psionic
  { display: none; }` (mesmo mecanismo da aba Spells).

### Aba
- Tab `attr_tab` value `11` ("Psionic"), logo após Spells.
- Seção `section11 section-psionic` incluída na lógica de troca de abas
  (`tabs:not(.custbordernav) ~ .tabinput.tab11:not(:checked) ~ ...`).

### Conteúdo
- **Manifesting:** nome da classe psiónica, ML (manifester level) e
  habilidade-chave (INT/WIS/CHA).
- **Power Points:** `Total = Base + Bônus`, `Restantes = Total − Gastos`.
  Bônus automático = `max(0, floor(mod da habilidade × ML / 2))`
  (mesma fórmula da implementação anterior, mantida).
- **Powers:** seção repetível `repeating_powers` com nome, nível (0–9),
  custo em PP, usados, DC calculada (`10 + nível + mod`), augment,
  descrição e macro de rolagem gerada pelo worker.

### Código
- Novo módulo `PFPsionics.js`: `updatePP`, `updatePowerDC`,
  `updateAllPowers`, `recalculate` e handlers (mudanças de PP/ML/habilidade,
  campos das powers e remoção de linhas).
- Registrado em `PFSheet.js` (import + lista de recálculo paralelo).
- 12 chaves i18n novas em `translation.json`.
- Harness: 3 testes novos (PP total/restantes, bônus nunca negativo e usando
  a habilidade escolhida, DC + macro da power) → 62 asserts.
- `final-check.py`: "psionic" deixou de ser tratado como subsistema removido
  (é feature agora).

## Pendente

- Teste em jogo (fase 5): toggle ligado/desligado, PP, DC e macro das powers.
- Dark mode e ajustes visuais da tabela de powers no jogo.
