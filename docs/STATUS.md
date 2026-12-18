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
| 4 — Tradução PT-BR | ⏳ pendente | — |
| 5 — Teste em jogo no Roll20 | ⏳ pendente (precisa da sua mesa) | — |
| 6 — Publicação / PR | ⏳ pendente (precisa da sua conta) | — |

## Validação final (`docs/final-check.py`)

```
[div] index.html: 2091 abertos / 2091 fechados -> saldo 0
[div] prod html: 2088 abertos / 2088 fechados -> saldo 0
[lf] arquivos com CRLF: []
[json] ok: translation.json
[json] ok: sheet.json
[attr] nao definidos: novo=747 original=783 | regressao=[]
[i18n] chaves faltando: novo=27 original=28 | regressao=[]
[grep js] mythic/psionic/sanity/kineticist/use_burn/horror: 0
[sheet.json] html/css/preview existem
TUDO CERTO: nenhuma inconsistencia encontrada.
```

## Artefatos (pasta da ficha)

| Arquivo | Tamanho | SHA-256 (16) |
|---|---|---|
| `dnd35_community.html` | 2.178.022 B | 8BCF0AB0A633EF36 |
| `dnd35_community.css` | 234.310 B | EB2CDE2925B16D16 |
| `translation.json` | 118.007 B | E9283C6686A6B063 |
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
- `set_pfs`/`use_prestige_fame`/`use_hero_points` (PFS), `CMB2`,
  `Concentration-<idx>-mod` e dropdowns inertes.
- Changelog interno da ficha ainda cita recursos antigos.
- `@import` do Google Fonts no CSS (para ficha 100% standalone).
- `preview.png` é um placeholder até a fase 5.
