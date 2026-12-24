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

## Ajustes pós-teste do usuário (2026-12-22)

- **Linha de powers quebrada:** o layout de tabela (`.table-row`/`.table-cell`
  com contagens de células diferentes entre as linhas) foi trocado pelo
  molde inline das magias (`custrepeating-border nontable-repeating
  background-color1` + `label.small-label2`), com botão de rolagem,
  nome, nível, custo PP, usados, DC, augment, descrição e macro.
- **Template da power:** a macro gerada agora usa `pf_spell` (o mesmo das
  magias), com `spellclass=Power`, `level`, `dc` e `description`
  agregando PP/augment/descrição (textos escapados com
  `SWUtils.escapeForRollTemplate`). Antes usava `pf_generic`.
- **Manifesting e Power Points lado a lado** (Compact e Expanded): os dois
  blocos foram envolvidos em `.psionic-top` (flex) com `.psionic-col`
  flexíveis; a classe `wide-readonly` saiu do bloco de Manifesting e regras
  específicas anulam o empilhamento do modo compacto.
- Chave i18n `power-augment` adicionada; harness com 63 asserts.

## Segunda rodada de ajustes (2026-12-22)

- **Manifesting** virou tabela de 3 colunas no padrão da ficha (cabeçalho
  Class Name / ML / Ability + linha de dados), sem o rótulo duplicado; PP
  ao lado, também como tabela (Total / Base / Bonus / Spent / Remaining
  sem divisores apertados).
- **Powers**: linha única inline no molde das magias (botão, nome, nível,
  PP, usados, DC) e augment/descrição/macro recolhidos em
  `details.extra-sect` (summary "..."), que some de vez no modo Compacto
  (regra CSS específica da seção).
- Layout lado a lado de Manifesting/PP mantido via `.psionic-top` (flex).

## Terceira rodada de ajustes (2026-12-22)

- **Larguras das tabelas**: colunas do Manifesting (55/15/30%) e do Power
  Points (20% cada) agora tem largura fixa tanto no cabecalho quanto na
  linha de dados, entao os campos esticam ate o fim da celula nos dois modos.
- **Extras das powers**: augment/descricao/macro dentro do details passaram
  a usar layout em bloco (labels e textareas com 100% de largura), sem
  sobreposicao dos campos.

## Quarta rodada: Ranges, Power Level Check e Roll adjustments (2026-12-22)

Espelhados da aba de magias:
- **Power Level Check**: botao de rolagem (d20 + ML\) + exibicao do ML.
- **Power Ranges**: Close =  + 5/2 niveis\, Medium = @ + 10/nivel\,
  Long = Ā + 40/nivel\, calculados a partir do ML em \PFPsionics.updateRanges\.
- **Roll adjustments**: Save DC Misc, Buff, Power Pen Bonus e Cast Def
  Bonus (este ultimo le a pericia Concentration).
- A DC das powers agora soma Save DC Misc + Buff.
- 4 chaves i18n novas; harness com 66 asserts (inclui ML 10 -> 50/200/800).

## Redesenho completo (2026-12-22)

- Layout em tres blocos: Manifesting | Power Points
  (Total/Base/Bonus/**Spent automatico**/Misc manual/Remaining); Power Level
  Check | Power Ranges | Roll adjustments; Powers; Psi-like abilities.
- **PP gastos automaticos**: `Spent = Misc + soma(powers: usados x custo base + Aug PP gasto)`,
  recalculado ao editar/adicionar/remover powers.
- **Augment numerico** por power (`power-augment-cost`): custo extra de referencia
  para o `PP Cost` da macro (base + Aug). O total de extras pagos na linha vai no
  campo **Aug PP** (`power-aug-pp-spent`), que soma augments de valores diferentes
  manifestados no mesmo poder. Linhas antigas sem o campo sao migradas uma vez
  com o total legado (`usados x augment`) para preservar o `Spent` anterior.
- **Resumo de powers por nivel** (1-9): contadores readonly (`psionic-powers-known-N`).
- **Psi-like abilities**: secao repetivel com nome, usados, maximo, notas e macro
  gerada pelo worker.
- Removido o bloco global "Macro Field Info".
- 5 chaves i18n novas; harness com 73 asserts (PP automatico, augment,
  resumo por nivel, ranges).

## Paridade com a aba Spells (2026-12-23)

- **Filtro de nivel 1-9/All** na lista de powers (nav `.powersnav`, so CSS via
  `:has`, sem worker) e **contraste dourado** do ativo no padrao das abas de Spells.
- **Resumo por nivel** (1-9) ampliado com DC base (`psionic-power-dc-N`) via
  helper unico `powerSaveDC`, recalculado tambem ao mudar a habilidade, seus mods
  ou `savedc-misc/buff`.
- **Penetracao de poder** (`psionic-sp-misc` -> `psionic-sp-total` com fallback
  numerico) somada ao Power Level Check.
- **Notas da manifestacao** (`psionic-notes`, `psionic-ml-note`, `psionic-pp-note`).
- **Catalogo expandido de `repeating_powers`** em tres gavetas recolhiveis
  (`Power Details`, `Modifiers`, `Attack/Damage`, ocultas no compacto):
  Discipline, PR, Saving Throw, Range (tipo/texto + `power-range-numeric` via
  `PFUtils.calculateSpellRanges` com `use_metrics`), Target/Area, Duration,
  Manifesting Time, Display, ML Mod, DC Mod, Pen Mod, Attack/Damage e tipo de
  dano; campos opcionais nao emitem linhas vazias na macro `pf_spell`.
- **Sem logica vanciana**: nenhum `#Prep`, slots/dia, preparacao ou Spell Failure
  arcano. Cards em 6px e inputs em 4px. Harness com 109 asserts; `final-check.py`
  limpo.

## Pendente

- Teste em jogo (fase 5): toggle ligado/desligado, PP, DC e macro das powers.
- Dark mode e conferência visual dos ajustes no jogo.
