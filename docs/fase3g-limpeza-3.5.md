# Fase 3g — Limpeza de mecânicas Pathfinder remanescentes

Data: 2026-12-19
Pasta: `D&D 3.5 Community/dev/src/`
Método: remoções em grupos, `npm run prod` verde a cada grupo, `npm test` (45 asserts) e
`final-check.py` ao final.

## Escopo (pedido do usuário)

1. Corrigir a linha "Spells" da configuração (quebrada na fase 3f).
2. Fazer a lista de Feats aparecer na aba Abilities.
3. Remover a aba Traits completamente.
4. Remover os nomes internos CMB/CMD.
5. Remover buffs exclusivos do Pathfinder.
6. Refazer a Concentration da aba Spells para as regras 3.5.
7. Contadores separados de Craft, Perform, Profession e Misc (0–10).
8. Remover as seções de Migration da configuração.

## O que foi feito

### Configuração
- Linha "Spells": célula vazia restaurada (a remoção do spell points na fase 3f
  desalinhou o grid).
- Seções "migrations" e "Spell Migration" (772 linhas) removidas da configuração.

### Feats
- Removida a trava CSS que escondia `.section-featlist` enquanto
  "Use Separate Feats List" estivesse desmarcado (feats são núcleo no 3.5).

### Traits (mantendo Racial Traits, que é conceito do 3.5)
- Removidos: aba Traits (PC e NPC), lista repetível `repeating_trait`, botões de
  comando e merge, campo "Trait Type", opção `<option value="trait">` dos
  dropdowns, datalist `traits`, opção "Use Separate Traits List" e o merge.
- JS: `PFFeatures` (featureLists, migrateMap, migrateButtonMap, command macros,
  eventos), `PFMenus.menuMap`, `PFConst.repeatingMaxUseSections`,
  `PFSheet` defaults, `PFMigrate` (flags `use_traits`), `PFNPC`.

### CMB/CMD → nomes 3.5
- `CMB` → `Grapple` e `CMD` → `Grapple-DC` em atributos, macros, roll templates,
  chaves de objeto, botões e variáveis locais (`CMB2` → `Grapple2`).
- 9 chaves i18n específicas renomeadas (`buff-cmd-title` → `buff-grapple-dc-title`,
  etc.). Chaves genéricas de UI (`showsect-cmd` = "expandir", `minimize-cmd`,
  `recalculate-cmd`…) mantidas de propósito.
- Executado em passadas: tokens com fronteira de palavra, tokens colados a `_`
  (`attr_CMD`, `buff-CMB_macro-text`, `cmd_notes`…), chaves de objeto e
  identificadores locais. Strings de JS renomeadas via AST do Babel
  (`@babel/parser`/`traverse`) para não corromper código.
- Corrigido de passagem um HTML malformado pré-existente:
  `title="@{repeating_buff2_$X_bufftype">` → `title="@{repeating_buff2_$X_bufftype}">`.

### Buffs PF removidos
- Presets: Air Barrier, Archon's Aura, Battle Ward, Blessing of Fervor,
  Bone Ward, Hampering Hex, Inspired Rage, Stardust, Ward (+ casos JS de
  `unchainedrage` e `battlespirit`).
- Aba "hex" dos buffs e as opções de frequência `/24/target` (`hexfreq`).
- Mantidos os buffs que existem no 3.5 (Aid, Bless, Haste, Rage, bard songs,
  Power Attack, Combat Expertise, etc.).

### Concentration 3.5
- `Concentration-N` agora = perícia Concentration + misc da classe
  (`PFSpellCasterClasses.updateConcentration`), sem nível de conjurador nem
  atributo; novo evento `change:concentration`.
- Linha visual refeita (PC e NPC): `Check | Total = Concentração + Misc`, com
  cabeçalhos atualizados.
- O seletor de atributo (que alimenta a DC das magias) foi movido para a tabela
  de ajustes (PC) ou para o fim da linha (NPC); `Concentration-N-def` ficou como
  input oculto para não quebrar macros existentes.

### Contadores de perícias
- Trocado o seletor único (quebrado: os espelhos ficavam fora do DOM das linhas)
  por 4 seletores independentes: `craft_num_show`, `perform_num_show`,
  `profession_num_show`, `misc_num_show`, com opções 0–10.
- Espelhos movidos para junto das linhas e classes `*-num-N` nas linhas
  opcionais; regras CSS geradas por grupo.

## Validação

- `npm run prod` verde; `npm test`: **45 ok, 0 falhas**.
- `final-check.py`: **TUDO CERTO** (`[attr] regressao=[]`, `[i18n] regressao=[]`,
  divs balanceados, sem CRLF).
- O `final-check.py` foi ajustado para normalizar nomes de atributo sem
  diferenciar caixa (Roll20 é case-insensitive) e campos de seções repetíveis
  (`repeating_<seção>_$X_<campo>`), eliminando falsos positivos.
- `translation.json`: 32 chaves órfãs podadas (2.108 → 2.076).

## Resíduos conhecidos

- Datalist de feats ainda lista categorias PF (Blood Hex, Grit, Panache,
  Channeling, …) — é só sugestão de texto, sem mecânica.
- Changelog interno da ficha cita recursos antigos.
- CSS morto de seções de fases anteriores.
- Nomes `pf_*`/`PF*` de módulos e templates mantidos de propósito.
