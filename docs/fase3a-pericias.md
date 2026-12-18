# Fase 3a — Perícias 3.5 (em andamento: HTML + cálculo concluídos)

Data: 2026-12-18
Especificação de regras: `fase0-pericias-srd.md` (seção 11 atualizada).
Build de produção verde a cada etapa (`npm run prod`, só os 2 warnings de
tamanho de asset).

## Tabela autoritativa (SRD 3.5, conferida nas páginas em 2026-12-18)

36 linhas: 32 core + 10 Knowledge. Habilidade / trained-only / ACP por
perícia:

| Perícia | Hab. | TO | ACP | | Perícia | Hab. | TO | ACP |
|---|---|---|---|---|---|---|---|---|
| Appraise | Int | | | | Open Lock | Dex | ✓ | |
| Balance | Dex | | ✓ | | Ride | Dex | | ✓¹ |
| Bluff | Cha | | | | Search | Int | | |
| Climb | Str | | ✓ | | Sense Motive | Wis | | |
| Concentration | Con | | | | Sleight of Hand | Dex | ✓ | ✓ |
| Craft | Int | | | | Speak Language | Int | ✓ | |
| Decipher Script | Int | ✓ | | | Spellcraft | Int | ✓ | |
| Diplomacy | Cha | | | | Spot | Wis | | |
| Disable Device | **Int** | ✓ | | | Survival | Wis | | |
| Disguise | Cha | | | | Swim | Str | | ✓ |
| Escape Artist | Dex | | ✓ | | Tumble | Dex | ✓ | ✓ |
| Forgery | Int | | | | Use Magic Device | Cha | ✓ | |
| Gather Information | Cha | | | | Use Rope | Dex | | |
| Handle Animal | Cha | ✓ | | | Knowledge ×10 | Int | ✓ | |
| Heal | Wis | | | | Hide | Dex | | ✓ |
| Hide | Dex | | ✓ | | Jump | Str | | ✓ |
| Intimidate | Cha | | | | Listen | Wis | | |
| Move Silently | Dex | | ✓ | | | | | |

¹ O título do SRD de Ride é só "(Dex)", mas a tabela de checks da perícia
aplica a armadura (a PF também marcava Ride); incluída na lista ACP.

Disable Device = **Int** (corrigido: uma revisão interna anterior dizia Dex).

## HTML (`index.html`)

- Removidas as 22 linhas de perícia PF, Artistry ×10, Lore ×10 e CS-* ×22
  (consolidated + misc); Knowledge regenerado com
  `Knowledge-Architecture-Engineering` e `Knowledge-Nobility-Royalty`.
- 32 perícias core + 10 Knowledge geradas do template uniforme; fill-ins
  Craft/Perform/Profession ×10 + Misc-Skill ×10 mantidos.
- Por linha: coluna Trait removida; `-cs` agora flag `value="1"`;
  checkboxes either-or removidos; novas colunas readonly **Max** (ranks) e
  **Syn** (sinergia).
- NPC: linhas compactas regeneradas nas 3 colunas.
- Macros de menu de perícias (PC/NPC) regeradas; botão Perception do NPC
  virou Listen + Spot.
- Toggles Unchained/Background/Consolidated removidos (checkboxes, abas,
  botões, macros ocultas, atributos `-ut`/`-cond-notes` de Artistry/Lore).
- Bloco "Skill Rank Totals" reescrito: Max | Extra ranks/Mod | Spent |
  Remaining + "Humano", "1st level class" (dropdown 1-6) e "INT mod (perm.)".
- `@{}` cruzados: 0 regressões de atributo (os 36 a menos que o original
  são justamente dos subsistemas removidos; saldo de `<div>` zero).

## JS (`PFSkills.js` e afins)

- Reescrito o bloco de listas/constantes: 32 core, Knowledge ×10, fill-ins
  sem Artistry/Lore/CS; `acpSkills`, `skillSynergySources` (tabela SRD) e
  `skillSynergyTargets` (mapa reverso); `sizeSkills = {Hide: 1}`;
  `skillNameAppends` ganhou `-maxranks`/`-synergy` e perdeu `-trait`;
  evento de `-cs` incluído nos updates do jogador.
- `setSkillVal`: `-ranks` = **pontos investidos** → ranks =
  `floor(cs ? pts : pts/2)`; máximo exibido (`nível+3` / metade); sinergia
  `+2` por fonte com 5+ ranks efetivos; ACP pela lista fixa (nunca pela
  habilidade da linha); tamanho só Hide; termo `+3` e `-trait` removidos.
- `updateMaxSkills`: pool 3.5 por `modINT` **permanente**
  (base+racial+asi+inherent+misc, sem buffs) com mínimo por classe, ×4 do
  1º nível (classe marcada), humano `nível+3`, ramo NPC por HD, ajuste
  manual e mínimo total depois do ajuste.
- `updateSkillPointsSpent`: soma os pontos por linha e atualiza
  `Total-Skill-Ranks`/`Skill-Ranks-Remaining`.
- Removidos: atalho ±3 do checkbox `-cs`, `verifyHasSkill` por modos,
  `recalculateSkills` por modos, migração de `-cs` legado, migração
  `migrateMaxSkills`, handlers Unchained/BG, caso `Perception-cond`.
- `translation.json`: +21 chaves novas (nomes das perícias, `spent`,
  `first-level-class`, `int-mod-permanent`, `synergy-abbrv`, `human`).

## Pendências de 3a

- Tradução PT-BR das chaves novas (fase de tradução).
- Regras de CSS mortas das seções removidas (limpeza de publicação).
- `PFDB.js` mantém listas de class skills de monstros com nomes PF (dados
  do antigo parser NPC, hoje sem consumidor) — avaliar na limpeza final.
- Teste em jogo (fase 5): pontos→ranks, máximo, sinergia, pool, ACP.

## Próximas sub-fases da fase 3

- **3b Grapple:** CMB/CMD → grapple modifier (escala de tamanho 3.5).
- **3c Concentração:** perícia Concentration no lugar de Spellcraft/CL.
- **3d Classes/Undead:** favored class 3.5 + Turn Undead; buffs PF-only.
