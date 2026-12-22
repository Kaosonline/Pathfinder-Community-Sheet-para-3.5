# D&D 3.5 Community (Roll20) — Estado do projeto

Atualizado: 2026-12-18

Ficha D&D 3.5 derivada da Pathfinder Community (MIT), em
`D&D 3.5 Community/`. Projeto: `dnd35-community/` (o clone de referência
do Roll20 fica em `repo/`, fora do versionamento).

## Fases

| Fase | Estado | Documento |
|---|---|---|
| 0 — Baseline e especificação de perícias | ✅ concluída | `fase0-baseline.md`, `fase0-pericias-srd.md` |
| 1 — Identidade (nome, marca, sheet.json) | ✅ concluída | `fase1-identidade.md` |
| 2 — Remoção de subsistemas PF | ✅ concluída | `fase2-subsistemas.md` |
| 3a — Perícias 3.5 | ✅ concluída | `fase3a-pericias.md` |
| 3b — Grapple | ✅ concluída | `fase3b-grapple.md` |
| 3c — Concentração | ✅ concluída | `fase3c-concentracao.md` |
| 3d — Favored class / undead / buffs | ✅ concluída | `fase3d-classes-undead-buffs.md` |
| 3e — Harness local de testes (`npm test`) | ✅ concluída (25/25) | `fase3e-harness.md` |
| 3f — Rule Options do Pathfinder (PFS, hero points, unchained, spell points) | ✅ concluída | `fase3f-rule-options.md` |
| 3g — Limpeza 3.5 (Traits, CMB/CMD, buffs PF, Concentration, contadores) | ✅ concluída | `fase3g-limpeza-3.5.md` |
| 3h — Resíduos finais (datalist, changelog, CSS morto) | ✅ concluída | `fase3h-residuos.md` |
| 3i — Correções na aba Skills (pool, Human, contadores, max ranks) | ✅ concluída (56 asserts) | `fase3i-correcoes-skills.md` |
| 3j — Ajustes 3.5 (death threshold, feats, cabeçalho, opções de magia) | ✅ concluída (55 asserts) | `fase3j-ajustes-3.5.md` |
| 3k — Menus de perícias quebrados no chat | ✅ concluída (55 asserts) | `fase3k-menus-quebrados.md` |
| 3l — Avisos do console em inputs numéricos | ✅ concluída (55 asserts) | `fase3l-console-inputs.md` |
| 3m — Checkup de legado PF + Concentration ability | ✅ concluída (55 asserts) | `fase3m-checkup-pf.md` |
| 3n — Remoção das colunas "User Defined" em Spells/Day | ✅ concluída (55 asserts) | `fase3n-spells-user-defined.md` |
| 3o — Feats duplicado na aba Abilities (PC) | ✅ concluída (55 asserts) | `fase3o-feats-duplicado.md` |
| 3p — Título Feats e layout da aba Configuration | ✅ concluída (55 asserts) | `fase3p-config-titulo-feats.md` |
| 3q — Spellcasting Ability x Bonus Spells + Compact mode ao abrir | ✅ concluída (55 asserts) | `fase3q-spell-ability-compact.md` |
| 3r — Ícones de fonte quebrados (escudo em Defenses, coração em Core) | ✅ concluída (55 asserts) | `fase3r-escudo-defenses.md` |
| 3s — 6 spell classes e Power Points | ✅ concluída (57 asserts) | `fase3s-6-spellclasses-pp.md` |
| P0–P3 — Limpeza, 3 spell classes, aba Psionic | ✅ concluída | `faseP3-aba-psionic.md` |
| V1 — Tema visual (tomo escuro e ouro) | ✅ concluída | `faseV1-tema.md` |
| V2 — Cabeçalho/banner | ✅ concluída | `faseV2-cabecalho.md` |
| V3 — Templates de rolagem | ✅ concluída | `faseV3-templates.md` |
| V4 — Cores residuais (azul/preto) | ✅ concluída | `faseV4-cores-residuais.md` |
| V5 — Pergaminhos e cores do cabeçalho | ✅ concluída | `faseV5-pergaminhos-cores.md` |
| 4 — Tradução PT-BR | ⏳ pendente | — |
| 5 — Teste em jogo no Roll20 | ⏳ pendente (precisa da sua mesa) | — |
| 6 — Publicação / PR | ⏳ pendente (precisa da sua conta) | — |

## Validação final (`docs/final-check.py`)

```
[div] index.html: 1957 abertos / 1957 fechados -> saldo 0
[div] prod html: 1954 abertos / 1954 fechados -> saldo 0
[lf] arquivos com CRLF: []
[json] ok: translation.json
[json] ok: sheet.json
[attr] nao definidos: novo=63 original=80 | regressao=[]
[i18n] chaves faltando: novo=26 original=28 | regressao=[]
[grep js] mythic/psionic/sanity/kineticist/use_burn/horror: 0
[sheet.json] html/css/preview existem
TUDO CERTO: nenhuma inconsistencia encontrada.
```

## Artefatos (pasta da ficha)

| Arquivo | Tamanho | SHA-256 (16) |
|---|---|---|
| `dnd35_community.html` | 2.028.913 B | 59CB3325A6B3FF4A |
| `dnd35_community.css` | 233.358 B | D2B3CD9200E5CBED |
| `translation.json` | 111.299 B | B668A09064ABE7E4 |
| `sheet.json` | 9.828 B | 598D613AD8A2DBC6 |

Build reproduzível: `cd "dev"; npm install; npm run prod` (saída em `dev/prod/`).

## O que falta e por quê

- **Fase 4 (PT-BR):** chaves i18n em inglês; tradução é trabalho em camadas
  sobre ~2.100 chaves (`translations/pt.json` já existe para o deploy
  oficial; para uso pessoal, cole a versão traduzida no campo Translation).
- **Fase 5 (teste em jogo):** exige a sua campanha no Roll20 com
  ficha customizada (Pro). Checklist por fase nos documentos acima.
- **Fase 6 (publicação):** exige a sua conta no Roll20/GitHub e a decisão
  sobre a ficha `D&D_3-5` já existente no repositório.

## Resíduos conhecidos (limpeza de publicação)

- CSS morto de seções removidas (`.mythic-show`, `.horror-sect`, …).
- Changelog interno da ficha ainda cita recursos antigos.
- `@import` do Google Fonts no CSS (para ficha 100% standalone).
- `preview.png` é um placeholder até a fase 5.
