# Fase 0 — Baseline da Pathfinder Community

Data: 2026-12-18
Objetivo: confirmar que a fonte em `dev/` reproduz os arquivos de produção
publicados na raiz da pasta `Pathfinder Community/`, antes de qualquer alteração.

## Ambiente

- Windows, Git 2.51.1, Node v24.11.1, npm 11.12.1, curl 8.21.0
- Clone esparso (somente `Pathfinder Community/`) do
  `Roll20/roll20-character-sheets` em `dnd35-community/repo/`
  - `--depth 1 --filter=blob:none --no-checkout` + `sparse-checkout`
  - `core.autocrlf=false` (line endings LF, como exige o repo do Roll20)
  - HEAD: `babcacd` (2026-12-17, merge PR #15823)

## Build

Em `Pathfinder Community/dev/`:

```
npm install --no-audit --no-fund   # 532 pacotes; postinstall baixa TheAaronSheet.cjs via curl
npm run prod                      # webpack 5.112.2, compilou com 2 warnings (tamanho do asset)
```

Saída em `dev/prod/` (pasta ignorada pelo git, junto com `node_modules/`):
`pathfinder_community.html`, `pathfinder_community.css`, `translation.json`.
Nenhum arquivo versionado foi alterado pela instalação/build (`git status` limpo).

## Comparação produção (raiz) vs. saída do build

Tamanhos:

| Arquivo | Raiz (publicado) | `dev/prod/` (build) | Delta |
|---|---|---|---|
| `pathfinder_community.html` | 2.587.487 B | 2.475.159 B | −112.328 B |
| `pathfinder_community.css` | 234.511 B | 234.510 B | −1 B |
| `translation.json` | 122.754 B | 122.754 B | 0 B (hash SHA-256 idêntico) |

Hashes SHA-256 dos arquivos publicados (antes do build):

- `pathfinder_community.html`: `9B20764A65EABFF711F5E058699D038EAA9D183132556B63E25F1B2E75352FAE`
- `pathfinder_community.css`: `68BC367AC1A80C84EABE8311917F984C0A1C0E87E4E92561262C5CD434AC01B1`
- `translation.json`: `493B2F2BEA80FE5B3D1B7F4B63AF89A3F090E937453F33BD204640060D1EBFE1`

Comparação de conteúdo ignorando whitespace e normalizando as datas
injetadas no build — script `docs/compare-baseline.py`. Saída literal
(contagens em caracteres do texto decodificado, não bytes; hashes sobre o
texto normalizado):

```
pathfinder_community.html: raiz=2587329 prod=2475001 | sem-whitespace iguais=True (sha16 b3038a5a74125caa vs b3038a5a74125caa)
pathfinder_community.css: raiz=234483 prod=234482 | sem-whitespace iguais=True (sha16 a9326929ac45b6db vs a9326929ac45b6db)
translation.json: raiz=122656 prod=122656 | sem-whitespace iguais=True (sha16 b284b35445bf62e0 vs b284b35445bf62e0)
```

Limitação conhecida do teste: apagar **todo** whitespace também apaga
espaços significativos dentro de strings (JS/macros) e normalizar qualquer
data `d/m/aaaa` mascara trocas só-de-data fora do changelog. Logo, o que
está provado é "iguais módulo whitespace e datas normalizadas" — não
identidade byte a byte de conteúdo.

### Divergências explicadas

1. **HTML minimizado vs. formatado:** a config atual do webpack minimiza o
   HTML inteiro (`HtmlMinimizerPlugin` com `collapseWhitespace`): a saída
   do build tem 2 linhas (1 quebra de linha, antes do script do worker),
   contra 6.697 linhas (6.696 quebras) no arquivo publicado na raiz —
   expandido/formatado depois do build, conteúdo igual módulo whitespace
   e datas (teste acima). Decisão pendente para a fase de publicação:
   reproduzir a formatação da raiz ou publicar a saída minimizada como está.
2. **Data no changelog:** `HtmlWorkerScriptPlugin.js` (linha 28) injeta
   `new Date().toLocaleDateString()` no build — publicado: `11/17/2026`
   (build do autor, locale en-US); nosso build: `18/12/2026` (locale pt-BR).
   Esperado e irrelevante.
3. **CSS:** 2 linhas diferem só em whitespace (`:has(> textarea...)` e indent
   de `box-shadow`). O build copia `dev/src/pathfinder.css` sem tocar; a raiz
   diverge da fonte nesses 2 espaços. Irrelevante.

**Conclusão (qualificada):** a fonte em `dev/src/` (44 arquivos `.js` +
`TheAaronSheet.cjs` baixado no postinstall) reproduz a produção publicada
módulo whitespace e datas normalizadas (`translation.json` é inclusive
byte-idêntica). O baseline está confiável para começar as alterações.

## Módulos relevantes ao plano (`dev/src/`, seleção ordenada por tamanho)

| Módulo | Bytes | Destino no plano |
|---|---|---|
| `PFNPCParser.js` | 133.324 | Remover (fase 2) |
| `PFBuffs.js` | 103.259 | Adaptar (fase 3) |
| `PFSpells.js` | 91.879 | Adaptar — concentração |
| `PFAttacks.js` | 87.252 | Adaptar — grapple |
| `PFInventory.js` | 83.553 | Manter (revisar encumbrance) |
| `HLImport.js` | 77.279 | Remover (fase 2) |
| `PFAbility.js` | 48.904 | Adaptar |
| `PFSkills.js` | 45.150 | Adaptar — perícias 3.5 |
| `PFSpellCasterClasses.js` | 33.762 | Adaptar |
| `PFDefense.js` | 32.321 | Adaptar — CMD → grapple |
| `PFEncumbrance.js` | 25.953 | Adaptar — tabela 3.5 |
| `PFFeatures.js` | 20.667 | Adaptar — sem traits |
| `PFClassRaceGrid.js` | 15.549 | Adaptar — favored class |
| `PFConst.js` | 6.141 | Adaptar — constantes |
| `PFOccult.js` / `PFHorror.js` / `PFMythic.js` / `PFPsionic.js` | 3–10 mil | Remover (fase 2) |
| `PFNPC.js` | 2.071 | Manter — entrada manual de NPC |

Fora da seleção (infraestrutura mantida sem detalhamento): `SWUtils.js`,
`PFUtils.js`, `PFSheet.js`, `PFMigrate.js`, `PFUtilsAsync.js`, `PFTemplate.js` etc.

Entrada do bundle: `src/index.js` importa `PFSheet` (que importa os demais
módulos da ficha) e, explicitamente, `HLImport` + `PFNPCParser` +
`PFTemplate` (`index.js:18-20`) — remover parser/HL exige mexer só nesse
arquivo quanto aos imports; `PFSheet.js` não os importa.

## Pendências da fase 0

- [x] Especificação das regras de pontos de perícia do SRD 3.5
      (`docs/fase0-pericias-srd.md`, com confronto com o código atual)
- [ ] Decisão: publicar HTML minimizado (2 linhas) ou formatado como a raiz atual (6.697 linhas)
