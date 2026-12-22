# Fase 3o — Feats duplicado na aba Abilities (PC)

Data: 2026-12-22
Pasta: `D&D 3.5 Community/dev/src/`

## Sintoma

Na aba Abilities > Feats apareciam duas listas para inserir talentos: a lista
genérica `repeating_ability` (sempre visível) e a legada "Orig Feats"
(`repeating_feat`, `.section1.section-featlist`).

## Fix

- Removida a lista legada do PC (`featlist-show` + `.section1.section-featlist`,
  ~50 linhas) e o botão de comando "Orig Feats" do PC.
- Mantida a `repeating_feat` na seção de NPC ("NPC Feats"), que continua sendo a
  lista de talentos do statblock.
- A lista genérica `repeating_ability` segue como única entrada de feats no PC.

Nota: a primeira tentativa de remoção automática casou o bloco errado (botões de
comando do PC); o trecho foi restaurado do HEAD e a remoção refeita casando o par
`featlist-show` + `section-featlist`.

## Validação

- `<div>` balanceado (1892/1892) e `spans` com o mesmo saldo de antes do trabalho
  (pré-existente no HEAD).
- `npm run prod` verde; `npm test`: 55 ok, 0 falhas.
- `final-check.py`: TUDO CERTO (`[attr] regressao=[]`, `[i18n] regressao=[]`).
