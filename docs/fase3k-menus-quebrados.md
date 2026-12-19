# Fase 3k — Menus de perícias quebrados no chat

Data: 2026-12-19
Pasta: `D&D 3.5 Community/dev/src/`
Método: causa raiz identificada no fonte, `npm run prod` verde, `npm test` (55 asserts) e
`final-check.py` ao final.

## Combat Skills (botões mostrando `^balance`, `^bluff`, …)

Os macros padrão gravados no HTML usavam o formato inválido `[^balance]` (sem as chaves
`{}` da sintaxe de tradução `^{chave}`). O `skills-macro` é regenerado pelo worker na
carga, mas o `combat_skills-macro` **não** é, então o defeito ficava permanente.

- 124 ocorrências (47 labels distintos) corrigidas para `[^{...}]` em `index.html`.

## Knowledge Skills (botões crus `[[architecture-engineering]+ 0](~…)`)

O gerador monta `[^{<subskill>}+ @{<total>}](~…|Knowledge-<subskill>-check)` a partir de
`knowledgeSubSkills`. Duas chaves não existiam no `translation.json`:
`architecture-engineering` e `nobility-royalty` (as demais, como `arcana` e
`dungeoneering`, existiam). Chaves ausentes não são substituídas e o botão é exibido
como texto cru.

- Chaves adicionadas ("Architecture and Engineering", "Nobility and Royalty").
- Auditoria de todas as 150 referências `^{...}` usadas em HTML/JS contra o
  `translation.json`: nenhuma outra chave real ausente (restantes são placeholders de
  template, ex. `REPLACENAME`, `@{rule_category`).

## Validação

- `npm run prod` verde; `npm test`: 55 ok, 0 falhas.
- `final-check.py`: TUDO CERTO (`[attr] regressao=[]`, `[i18n] regressao=[]`).
