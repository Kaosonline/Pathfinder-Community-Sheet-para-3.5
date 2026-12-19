# Fase 3j — Ajustes 3.5 reportados no uso

Data: 2026-12-19
Pasta: `D&D 3.5 Community/dev/src/`
Método: cada item corrigido no fonte, `npm run prod` verde, `npm test` (55 asserts) e
`final-check.py` ao final.

## Itens

1. **Death Threshold**: era `-@{CON}` (regra do Pathfinder); no 3.5 a morte ocorre em
   -10. Mudaram o valor padrão do HTML, os textos/título e a chave
   `death-threshold-title`. Migração (`PFHealth.migrateDeathThreshold`) troca para -10
   somente quando o campo ainda contém o padrão antigo, sem sobrescrever ajuste do
   usuário.
2. **Aba Feats invisível**: o `<label>` da aba estava vazio; ganhou `data-i18n="feats"`.
3. **Feats by Level**: `floor((level+1)/2)` (PF) → `1 + floor(level/3)` (3.5: 1 no 1º
   nível e +1 a cada 3 níveis; nível 5 = 2).
4. **Cabeçalho**: novo atributo `class-display` com nome e nível de todas as classes
   ativas ("Fighter 5 / Wizard 2"), calculado por `PFClassRaceGrid.updateClassDisplay`
   e exibido no lugar do campo único da classe 0.
5. **Cast Def Bonus**: o seletor movido na fase 3g é a **habilidade de conjuração**
   usada no cálculo da DC das magias (não tem a ver com o bônus de conjurar
   defensivamente, que continua sendo a perícia Concentration). O cabeçalho passou a
   se chamar "Casting Ability".
6. **"Compendium drag-n-drop compatible"**: 6 blocos removidos; o 3.5 não tem
   compêndio no Roll20.
7. **SubDomains / Bloodlines / Patrons**: menções removidas dos textos de domínio
   ("Domains / Schools", "Domain/School").
8. **Opções de magia**: passam a iniciar desmarcadas SR, Spell Penetration Check,
   Spell Failure Check, Caster Level, Caster Level Check, Spell Damage e Spells Notes
   (as demais seguem como na imagem enviada).

## Validação

- `npm run prod` verde; `npm test`: **55 ok, 0 falhas** (novo teste do `class-display`).
- `final-check.py`: TUDO CERTO (`[attr] regressao=[]`, `[i18n] regressao=[]`).
- `translation.json`: 4 chaves órfãs podadas nesta rodada (2.051 no total).
