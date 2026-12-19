# Fase 3i — Correções na aba Skills

Data: 2026-12-19
Pasta: `D&D 3.5 Community/dev/src/`
Método: causa raiz reproduzida no harness (`npm test`), teste de regressão antes do fix.

## Bugs reportados e causas

### 1. "Number of x skills to show" começava em 0
Os contadores novos (`craft_num_show`, `perform_num_show`, `profession_num_show`,
`misc_num_show`, fase 3g) não existiam em fichas antigas: atributo vazio deixava
todos os espelhos desmarcados e o CSS escondia todas as linhas.
- Fix: `PFMigrate.migrateSkillRowCounts` grava 1 quando o atributo está vazio.
  Roda a cada carga mas só escreve se estiver vazio, então a escolha do usuário
  (inclusive 0) é preservada.

### 2. Checkbox Human não funcionava / 3. Ranks Remaining errado
O handler de `updateMaxSkills` só aceitava eventos `sheetworker` e `api`;
mudanças feitas pelo jogador (`INT-base`, `class-N-skill`, `class-N-level`,
`first-class`, `is_human`) eram ignoradas até algum outro evento recalcular.
Com `intMod` defasado, o pool saía `1x(2+0) + 3x(2+0) = 8` em vez de
`(2+2) + 3x(2+2) = 16`.
- Fix: aceitar também `sourceType === "player"`.

## Segunda rodada (feedback do usuário)

### 4. Contadores ainda começavam em 0
A migração da rodada anterior estava em `PFMigrate.migrateConfigFlags`, que só roda
quando `oldversion < 1.0`; fichas v1 (versão atual 1.84) nunca a executavam.
- Fix: o default dos 4 contadores passou para `PFSkills.updateMaxSkills`, que roda a
  cada carga. Continua só escrevendo quando o atributo está vazio (`undefined`/`null`/
  `''`), preservando a escolha do usuário (inclusive 0).
- Redesenho do mecanismo: em vez de 10 checkboxes compartilhando o mesmo nome do
  atributo (que não sincronizavam na carga), agora o worker escreve 1 atributo
  booleano por linha (`craft-row-N-show`, …) e cada um tem um único espelho no HTML,
  padrão já usado no resto da ficha. CSS simplificado (40 regras de 1 seletor).
  Verificado no Edge headless para contagens 0/1/3/10.

### 5. Coluna Max (maximum ranks) só aparecia após editar a linha
O max de ranks de cada perícia depende do nível total, mas nada recalculava as
perícias quando o nível mudava (só o pool era atualizado).
- Fix: novo handler `change:level` chamando `recalculateSkills(null, null, true)`.

### 6. Padrão dos contadores alterado para 0 (a pedido)
- Os 4 contadores agora iniciam em **0** (dropdown e worker), então o valor exibido
  corresponde ao comportamento: nenhuma linha opcional aparece até o usuário escolher.
  Valores escolhidos (inclusive 1) continuam funcionando e são preservados.
- Trade-off: não é um conserto do mecanismo, só alinha exibição e comportamento. Se
  quiser que 1 linha apareça automaticamente em ficha nova, é só mudar o default de
  volta para 1 em `PFSkills.updateMaxSkills` e nos 4 selects.

## Testes de regressão adicionados (`dev/test/tests.js`)

- `pool: mudancas feitas pelo jogador recalculam (INT 14, 1 nivel, 2 skills/lvl)`:
  espera 16 no nível 1 e 20 com Human.
- `max ranks por pericia recalcula quando o nivel muda`: classe = nível+3, cross = metade.
- `contadores de linhas opcionais: default 1 quando vazios, 0 preservado`.
- Confirmado vermelho antes dos fixes (`obtido=undefined`) e verde depois.

## Validação

- `npm test`: **51 ok, 0 falhas**.
- `final-check.py`: TUDO CERTO (`[attr] regressao=[]`, `[i18n] regressao=[]`).
- Build de produção regenerado e copiado para a pasta da ficha.
