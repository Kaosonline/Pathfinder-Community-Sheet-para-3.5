# Fase 3e — Harness local de testes

Data: 2026-12-18

Como o teste em jogo no Roll20 depende da conta/mesa do usuário, foi feito um
harness que roda os **sheet workers reais** em Node, com as APIs do Roll20
simuladas.

## Estrutura (`D\&D 3.5 Community/dev/test/`)

| Arquivo | Papel |
|---|---|
| `mock-roll20.js` | Mock síncrono de `getAttrs`, `setAttrs`, `on`, `getSectionIDs`, `removeRepeatingRow`, `sendChat`, `getTranslationByKey`; expõe `state.attrs/writes/handlers` e `fire(evento, sourceType)` para disparar handlers registrados. Define o `_` global (underscore), que o Roll20 fornece em produção. |
| `tests.js` | Casos de teste das regras 3.5. |
| `run.js` | Entry: instala o mock e roda os testes. |
| `webpack.test.config.js` | Empacota o harness (`target: node`) para `test/out/harness.js`. |

Comando: `npm test` (no `dev/`).

## Casos cobertos (45 asserts)

- Perícias: class skill 4 pts = 4 ranks e **sem** +3; cross-class 5 pts =
  2 ranks (meio rank não conta); máximo exibido (nível+3 / metade,
  fracionário no nível par).
- ACP só na lista 3.5 (Swim sim; Open Lock não); tamanho só em Hide.
- Sinergia: 5+ ranks em Tumble dá +2 em Balance; 4 ranks não; fontes
  empilham (+6 em Diplomacy com 3 fontes); fonte cross-class exige 10 pts
  (5 ranks efetivos); cadeia reversa (Survival → Knowledge (Nature)).
- Untrained: flag na macro sem zerar o total; coluna Trait não entra mais.
- Buffs por habilidade e condições globais somam no total.
- Pool: rogue 1 = 32 pts; humano 36; nível 2 = 40; wizard 1 = 8 (mínimo
  por nível); INT permanente (inherent conta, enhance não); multiclasse com
  ×4 só na 1ª classe; ×4 segue a classe marcada; INT negativa com mínimo
  1/nível; mínimo total = nível; ajuste manual; ramo NPC por HD.
- Pontos gastos/restantes (Spent/Remaining).
- Grapple: tamanho 3.5 = 4× CA (Large +4, Small −4, Medium 0).
- Conjuração defensiva: DC 17 para magia de nível 2.
- Penalidade de XP 3.5: penaliza não-favorecida 2+ atrás, não penaliza a
  favorecida, exige campo preenchido, dispara por nível de classe, ignora
  caixa no nome.

## Achado real corrigido pelo harness

A primeira versão de `updateXPPenalty` (`PFClassRaceGrid.js`) não aplicava a
penalidade quando a classe favorecida era a de maior nível e outra classe
ficava 2+ níveis atrás. O harness falhou nesse caso; a função foi reescrita
como: `-20%` se existir classe **não-favorecida** com nível > 0 e
nível < maiorNível − 1. Os testes passaram a 25/25 após a correção.

## Limites

- O mock é síncrono e não simula a ordem assíncrona dos callbacks do Roll20,
  nem CSS/roll templates (isso é a fase 5, em jogo).
- Cobre cálculos dos workers, não a renderização.
