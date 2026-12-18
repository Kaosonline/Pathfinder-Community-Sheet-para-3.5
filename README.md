# D&D 3.5 Community Sheet for Roll20

Character sheet for **D&D 3.5** (System Reference Document) for Roll20,
adapted from the [Pathfinder Community sheet](https://github.com/Roll20/roll20-character-sheets/tree/master/Pathfinder%20Community)
(MIT license).

## Structure

| Caminho | Conteúdo |
|---|---|
| `D&D 3.5 Community/` | A ficha: `sheet.json`, artefatos de produção (`dnd35_community.html/.css`, `translation.json`), `dev/` (fonte HTML/CSS/JS + build webpack + testes) e `translations/`. |
| `docs/` | Documentação das fases (baseline, identidade, remoção de subsistemas, regras 3.5, harness, status). |
| `repo/` | Clone de referência do repositório `Roll20/roll20-character-sheets` (não versionado). |

## Build

```
cd "D&D 3.5 Community/dev"
npm install
npm run prod     # gera dev/prod/dnd35_community.html/.css + translation.json
npm test         # harness local de testes dos sheet workers (45 asserts)
```

Copie os arquivos de `dev/prod/` para a raiz de `D&D 3.5 Community/` ao publicar.

## Uso no Roll20

Num jogo com "Custom" character sheet (conta Pro), cole:

- **HTML Layout** ← `dnd35_community.html`
- **CSS Styling** ← `dnd35_community.css`
- **Translation** ← `translation.json`

## Licença e créditos

- Código da ficha sob **MIT** (Copyright © Roll20 e autores originais da
  Pathfinder Community sheet: Samuel Marino, Nibrodooh, Vince,
  Samuel Terrazas, chris-b, Magik, James W.).
- Regras de D&D 3.5 do **SRD**, sob a Open Game License (OGL) 1.0a.
- D&D e os logos relacionados são marcas da Wizards of the Coast; este
  projeto não é afiliado à Wizards nem ao Roll20.
