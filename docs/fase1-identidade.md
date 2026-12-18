# Fase 1 — Identidade

Data: 2026-12-18
Branch no clone esparso: `dnd35-community-phase1`
Pasta da ficha: `D\&D 3.5 Community/` (criada a partir de
`Pathfinder Community/`; a original permanece intacta como referência).

## Feito

- Cópia de `dev/` (sem `node_modules`, `prod`, `dist`) e `translations/`
  para a nova pasta; `.gitignore` replicado.
- Renomeações de artefato:
  - `dev/src/pathfinder.css` → `dev/src/dnd35.css`
  - build de produção: `pathfinder_community.html/.css` →
    `dnd35_community.html/.css` (`webpack.config.js`,
    `HtmlWorkerScriptPlugin.js:11`, que também tinha o nome fixo)
  - `package.json` name: `pathfinder-character-sheet` → `dnd35-community-sheet`
- `sheet.json` novo (raiz): `html`/`css`/`preview` renomeados,
  **`compendium: pathfinder` removido**, instruções reescritas em inglês
  com créditos MIT, e useroptions PF-only `set_pfs` e
  `use_horror_adventures` removidas (PFS/Horror saem nas fases 2–3).
- Marca removida do HTML/CSS:
  - 42 URLs de imagens do repo Pathfinder removidas de `index.html`
    (logo PF, spinner `busy_icon.gif` ×2, imagens de cabeçalho dos roll
    templates `pf_*.png` em radios/previews/textareas) e 2 de `dnd35.css`
    (fundos de pergaminho → substituídos por gradientes CSS).
  - `PFUtilsAsync.js`: defaults de `header_image-*` agora vazios.
  - Texto "Roll templates included in the Pathfinder sheet" →
    "in this sheet".
  - Console ASCII da ficha (desenhava um "P") → texto simples
    "D&D 3.5 Community sheet".
  - `PFSheet.js`: `character_sheet` de `Pathfinder_Neceros v…` →
    `DnD35_Community v…`.
- Documentação: `README.md` novo na pasta da ficha (créditos MIT + SRD/OGL);
  `dev/README.md` e `dev/src/README.md` adaptados (sem links da org PF).
- `dev/src/sheet.json` removido (duplicata morta, não usada pelo build).
- Scripts npm: agora invocam o webpack via `node` direto
  (`node ./node_modules/webpack/bin/webpack.js`) porque os shims `.cmd`
  do npm quebram em caminhos Windows com `&` (o nome da pasta). O
  `webpack.config.js` calcula o modo (`--watch` → development, senão
  production) e sincroniza `process.env.NODE_ENV` para o `DefinePlugin`,
  garantindo JS compilado em modo correto mesmo sem `cross-env`.

## Validação do build

```
cd "D&D 3.5 Community/dev"
npm install          # 532 pacotes, postinstall baixa TheAaronSheet.cjs
npm run prod
```

Resultado: `dev/prod/dnd35_community.html` (2,35 MiB, worker injetado,
LF-only, determinístico em builds repetidos), `dnd35_community.css`,
`translation.json`; copiados para a raiz da pasta.

Achado durante a validação: com o cache do webpack aquecido e `NODE_ENV`
indefinido, um build gerou HTML sem o `<script type="text/worker">`
(o plugin não reencontrava o asset) e com JS em modo dev. Corrigido
fixando `process.env.NODE_ENV = mode` na config; builds repetidos
conferidos (worker presente, mesmo hash de conteúdo).

## Mantido de propósito (não é marca a remover agora)

- Nomes internos de atributos/templates (`pf_block`, `pf_spell`,
  `header_image-pf_*`, prefixo `PF*` dos módulos): renomeá-los quebraria
  macros e o mapeamento da ficha; a marca visível é o que sai.
- Menções de atribuição/crédito (README, `sheet.json`, comentários).
- Links externos `@import` do Google Fonts no CSS (não é marca PF; remover
  para ficha 100% standalone é item da fase de publicação).

## Pendências para fases seguintes

- Rótulos de subsistemas PF ainda visíveis na config
  (`Pathfinder Unchained` `index.html:15306`, `Mythic Adventures`
  `:15331`, `Psionics` `:15338`) e a seção Hero Lab Pathfinder
  (`:15492-15497`): saem junto com as features (fases 2–3).
- Chaves i18n órfãs após remoções (`pathfinder-logo`, etc.): limpar na
  varredura final da translation.
- Preview atual é um placeholder gerado (`preview.png`); trocar por
  screenshot real na fase de teste.
