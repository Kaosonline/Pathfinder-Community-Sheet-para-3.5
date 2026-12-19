# Fase 3h — Resíduos finais (datalist, changelog, CSS morto)

Data: 2026-12-19
Pasta: `D&D 3.5 Community/dev/src/`
Método: remoções verificadas, `npm run prod` verde, `npm test` (45 asserts) e
`final-check.py` ao final.

## Escopo

Retirar os resíduos listados no fim da fase 3g.

## O que foi feito

### Datalist de feats
- 20 categorias Pathfinder removidas (Blood Hex, Channeling, Grit, Panache,
  Damnation, Conduit, Stare, Style, Teamwork, …); mantidas as 3.5:
  General, Combat, Metamagic, Item Creation, Monster e Racial Feat.

### Changelog interno ("Announcements")
- O histórico herdado do Pathfinder (75 linhas) foi substituído por um resumo
  da adaptação ao 3.5. O link para os anúncios antigos do PF saiu junto.

### CSS morto
- Removidos 67 regras / 179 seletores que referenciam classes inexistentes no
  HTML (subsistemas das fases 2–3g, classes antigas e nomes concatenados por
  engano, ex.: `.table-cellnotes-cell`).
- Classes de runtime preservadas via whitelist: `charsheet`, `is-readonly`,
  `is-editmode`, `editmode`, `tab-content`, `inlinerollresult`, `ui-dialog`,
  `repitem`, `repcontainer`, `repcontrol*`, `itemcontrol`, `repitembroken`,
  `fullcrit`, `fullfail`, `importantroll`, `active-drop-target` e todas as
  `sheet-*` (roll templates recebem o prefixo em tempo de execução).
- CSS: 239.750 → 225.155 B; chaves balanceadas.

### Traduções
- 21 chaves órfãs podadas (datalist + changelog): `translation.json`
  2.076 → 2.055. Chaves resolvidas dinamicamente (tamanhos, templates de NPC,
  `rule_category`) foram preservadas de propósito.

## Validação

- `npm run prod` verde; `npm test`: 45 ok, 0 falhas.
- `final-check.py`: TUDO CERTO (`[attr] regressao=[]`, `[i18n] regressao=[]`,
  `<div>` balanceado, sem CRLF).
