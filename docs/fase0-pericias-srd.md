# Fase 0 — Especificação de perícias: pontos de perícia do SRD 3.5

Data: 2026-12-18 (rev. após revisão independente)
Fontes primárias (acessadas 2026-12-18 via 35srd.com, espelho do SRD 3.5):
Skills Summary — https://www.35srd.com/players/skills/skillssummary/ ·
Using Skills — https://www.35srd.com/players/skills/usingskills/ ·
Multiclass — https://www.35srd.com/players/classes/multiclass/ ·
The Basics — https://www.35srd.com/players/basicsracesdescription/thebasics/ ·
Human — https://www.35srd.com/players/races/human/ ·
Speak Language — https://www.35srd.com/players/skills/skilldescriptions/speaklanguage/ ·
páginas de classe em https://www.35srd.com/players/classes/base-classes/<classe>/

Legenda: **[SRD]** = literal na fonte · **[SRD-parcial]** = parte literal
na fonte + parte sem citação literal no SRD consultado · **[DECISÃO]** =
inferência/leitura adotada para a ficha onde o SRD consultado não resolve
(revisável).

## 1. Pontos por nível

- **[SRD]** Cada classe core: 1º nível `(base + modINT) × 4`; níveis seguintes
  `base + modINT`. Bases confirmadas em 2026-12-18 nas páginas individuais
  de cada classe do 35srd:

  | Classe | Base | Classe | Base |
  |---|---|---|---|
  | Barbarian | 4 | Paladin | 2 |
  | Bard | 6 | Ranger | 6 |
  | Cleric | 2 | Rogue | 8 |
  | Druid | 4 | Sorcerer | 2 |
  | Fighter | 2 | Wizard | 2 |
  | Monk | 4 | | |

- **[SRD]** Mínimo de 1 ponto por nível, qualquer que seja o modINT.
  **[DECISÃO]** Mínimo aplicado **antes** do ×4: `max(1, base+modINT)` e só
  então multiplica no 1º nível (o SRD afirma as duas regras sem desempatar).
- **[SRD]** Pontos não gastos não podem ser guardados para depois
  (*"You can't save skill points to spend later"*) — sem "banco" de pontos.
- **[SRD]** Teste de perícia: `1d20 + ranks + mod. habilidade + misc`.

## 2. Multiplicador ×4

- **[SRD]** O ×4 consta como "Skill Points at 1st Level" nas classes base;
  prestige classes só têm pontos "at each level", sem ×4.
- **[DECISÃO]** O ×4 vale **uma única vez**, no 1º nível **de personagem**
  (não no 1º nível de cada classe nova de um multiclasse). O SRD consultado
  não traz a frase explícita; é a leitura padrão do PHB. Consequência: o
  pool exato depende da ordem de progressão — ver §8.

## 3. Humano

- **[SRD]** *"4 extra skill points at 1st level and 1 extra at each
  additional level"* — **não** multiplicado pelo ×4. Fórmulas adotadas
  (com o mínimo do §1 aplicado antes do ×4 e do bônus humano):
  - 1º nível: `max(1, base+modINT) × 4 + 4`
  - níveis seguintes: `max(1, base+modINT) + 1`
  - Acumulado até o nível de personagem L (L ≥ 1): bônus humano total
    `4 + (L−1) = L + 3`.

## 4. INT e (não) retroatividade — definição do modINT para pontos

- **[SRD]** *"A character does not retroactively get additional skill
  points for previous levels if she increases her intelligence."*
  (The Basics) — **inverso do PF**, onde o aumento de INT é retroativo.
  Níveis passados ficam com o modINT da época; aumento vale só para
  level-ups futuros. Perda de INT também não reembolsa/penaliza pontos já
  gastos **[DECISÃO por simetria — sem regra literal localizada]**.
- **[SRD-parcial]** Aumentos de atributo por nível são por nível **de
  personagem** em multiclasse (Multiclass, "Ability Increases").
  O intervalo de 4 em 4 níveis é regra do PHB, **sem citação literal** no
  SRD consultado.
- **[DECISÃO] modINT permanente para perícias** (única definição usada
  pelo pool em toda esta especificação — não é `INT-mod` atual):
  a ficha não tem atributo `INT-base-mod`; o worker calcula
  (novo campo derivado, ex. `INT-perm-mod`):

  ```
  INTperm = INT-base + INT-racial + INT-asi + INT-inherent + INT-misc
  modINTperm = floor((INTperm − 10) / 2)
  ```

  Entram só componentes permanentes — subconjunto permanente dos itens
  somados no escore por `PFAbilityScores.js:205-213`. Ficam **fora**:
  `INT-enhance` (item mágico),
  `INT-drain`, `buff_INT-total` e congêneres temporários, e dano/
  penalidade/condição (que no cálculo de `INT-mod` reduzem o modificador
  via `floor(dano+penalidade+condição)/2`, `PFAbilityScores.js:222-233`).
  Bônus temporários de INT nunca geram pontos de perícia.

## 5. Custo, ranks e máximos

- **[SRD]** Class skill: 1 pt = 1 rank. Cross-class: 1 pt = ½ rank;
  *"Half ranks do not improve your skill check, but two ½ ranks make 1 rank"*
  → bônus efetivo no teste = `floor(ranks)`.
- **[SRD]** Máximo (nível **total** do personagem, não nível na classe):
  class skill `nível + 3` ranks; cross-class metade disso, **sem arredondar**
  (pode ser x.5: ex. nível 2 → cross máx. 2.5 ranks = 5 pts).
  Consequência em pontos: o máximo em **pontos** é `nível + 3` nas duas
  flags (cross: `(L+3)/2 ranks × 2 pts`); o que muda é o rank efetivo.
- **[DECISÃO]** Converter na ficha a partir de **pontos investidos** por
  perícia: class → ranks = pontos; cross → ranks = pontos/2 (fracionário
  guardado para o teste do máximo), bônus = `floor(ranks)`.

## 6. Class skill: flag manual na v1 (modelo único)

- **[SRD]** Para **máximo**, perícia na lista de **qualquer** classe/
  prestígio do personagem conta como class (união), máximo = nível
  total + 3. Prestige classes têm lista e pontos próprios e entram na
  união. Clérigo ganha class skills por domínio — **[SRD]** Animal/Plant
  → Knowledge (nature); Knowledge → **todas** as Knowledge; Travel →
  Survival; Trickery → Bluff, Disguise, Hide (Cleric, "Domains and
  Class Skills").
- **[DECISÃO — modelo v1]** A ficha **não deriva** class skill do nome da
  classe: o checkbox por perícia `attr_<Skill>-cs` (já existente) é
  **manual** e é a única fonte da verdade na v1 — vale tanto para o custo
  (§5, conversão atual aplicada a todos os pontos já gastos) quanto para
  o máximo exibido. Responsabilidade do usuário: marcar/desmarcar `-cs`
  ao ganhar classe nova/domínio (a ajuda da seção lista as class skills
  das classes core como referência). Efeito retroativo da conversão é
  simplificação declarada da v1; derivação automática por listas de
  classe só entra se um tracker de level-ups existir (v2, §8).

## 7. Idiomas (Speak Language) — fora do sistema de checks

- **[SRD]** Idiomas iniciais: 1–2 da raça + bônus de INT **inicial**.
  Comprar Speak Language = escolher 1 idioma (sem check, sem ranks).
  Bárbaro começa analfabeto; alfabetizar-se custa 2 pontos; 1 nível em
  outra classe alfabetiza automaticamente.
- **[DECISÃO]** Speak Language **não** é linha de perícia rolável:
  - remover a antiga linha Linguistics do sistema de checks (§11);
  - campos próprios na seção de perícias: nº de idiomas automáticos da
    raça, modINT inicial, idiomas comprados (1 pt cada, debitado do pool
    como pontos gastos) e checkbox "alfabetização comprada (2 pts)";
  - esses pontos **não** entram em `ranks(p)`/`total(p)` (§10) de nenhuma
    perícia; entram apenas no saldo do pool.
  - Idiomas bônus iniciais = `max(0, modINTinicial)`; INT inicial negativa
    não remove idiomas da raça **[DECISÃO — SRD não resolve]**.

## 8. Pool de pontos — fórmula v1 autoritativa (estimativa declarada)

O pool **exato** exigiria snapshot de modINT e classe em cada level-up
(ordem de progressão), que a v1 não registra. **[DECISÃO]** Fórmula única
da v1, usando o modINT permanente **atual** (§4) para todos os níveis:

```
L          = nível total (attr_level)
contrib_i  = nível_i × max(1, base_i + modINTperm)     // base_i = class-i-skill digitado
poolClasses= Σ contrib_i  (linhas de classe com nível > 0)
deltaX4    = 3 × max(1, base_first + modINTperm)       // só a PRIMEIRA linha marcada
             // "classe do 1º nível" (checkbox novo por linha de classe);
             // se várias marcadas, vale só a primeira (ordem 0–5); se nenhuma, 0
bonusHumano= humano ? (L + 3) : 0                      // L ≥ 1; §3
pool       = max(poolClasses + deltaX4 + bonusHumano + Max-Skill-Ranks-mod, L)  // ajuste manual já
             // existente; mínimo total DEPOIS do ajuste, como no PF atual (§11)
```

- Ramo NPC (`npc-skill × npc-hd-num`, com mínimo por HD) mantido como
  hoje, sem ×4/humano (ver §11 para a ordem atual completa).
- Tracker por nível (snapshot real de INT/classe) é **v2/futuro** — não
  faz parte do pseudocódigo-alvo do §10 nem da fase 3.
- O saldo exibido (`Max-Skill-Ranks` − pontos gastos nas perícias −
  pontos de idiomas do §7) pode ficar negativo sem bloqueio, como hoje.

## 9. Sinergias

- **[SRD]** 5+ ranks em uma perícia → +2 nos checks das perícias
  sinergizadas (algumas só em usos específicos). Limiar sobre ranks
  investidos. **[DECISÃO]** Usar `floor(ranks) ≥ 5`; conceder +2 **por
  fonte aplicável**, somando (o SRD não especifica empilhamento/tipo).
- **[DECISÃO]** Sinergias de **uso específico** (†) e genéricas entram no
  total da perícia-alvo via campo readonly `attr_<Skill>-synergy`, com
  a restrição de uso documentada na ajuda da seção (a macro não conhece
  o contexto do teste — cabe ao jogador declarar quando o uso não é o
  específico). **[DECISÃO aceita na v1]** Essa inclusão incondicional das
  sinergias † no total é limitação registrada: a macro de perícia não tem
  contexto de uso; filtrar por uso exigiria query por teste (fora da v1).
  Alvos que **não são perícias** (‡ bardic knowledge,
  turn/rebuke undead) ficam **fora** dos totais de perícia: entram nos
  rolls próprios nas fases de Abilities (bardic: +2 se Knowledge
  (history) ≥ 5 ranks efetivos) e de Turn Undead (Knowledge (religion)
  ≥ 5 → +2 no turning check).
- Tabela (5+ ranks em → +2 em; † = só no uso indicado; ‡ = fora das linhas):
  Bluff→Diplomacy, Disguise†(atuar em personagem), Intimidate,
  Sleight of Hand; Craft→Appraise†(item relacionado); Decipher
  Script→Use Magic Device†(pergaminhos); Escape Artist→Use
  Rope†(amarras); Handle Animal→Ride; Jump→Tumble; Knowledge
  (arcana)→Spellcraft; (architecture &
  engineering)→Search†(portas secretas); (dungeoneering)→Survival†
  (subterrâneo); (geography)→Survival†(não se perder); (history)→
  bardic knowledge‡; (local)→Gather Information; (nature)→
  Survival†(natureza); (nobility)→Diplomacy; (religion)→turn/rebuke
  undead‡; (planes)→Survival†(outros planos); Search→Survival†
  (rastrear); Sense Motive→Diplomacy; Spellcraft→Use Magic
  Device†(pergaminhos); Survival→Knowledge (nature);
  Tumble→Balance, Jump; Use Magic Device→Spellcraft†(decifrar
  pergaminhos); Use Rope→Climb†(cordas), Escape Artist†(cordas).

## 10. Pseudocódigo-alvo da v1 (fase 3)

```
isClass(p)      = flag manual attr_<p>-cs (§6)                  // nunca derivado de classe na v1
ranks(p)        = isClass(p) ? pontos(p) : pontos(p) / 2        // §5
bonusEfetivo(p) = floor(ranks(p))
maxPontos(p)    = L + 3                                         // §5 — igual nas duas flags
maxRanks(p)     = isClass(p) ? L + 3 : (L + 3) / 2              // §5, sem arredondar
sinergia(p)     = 2 × nº de fontes §9 (exceto ‡) com floor(ranks) ≥ 5
acp(p)          = attr_acp se p ∈ listaACP (§11) senão 0        // attr_acp já é ≤0; nunca pela habilidade
sizeBonus(p)    = bônus de tamanho só para Hide (§11); demais 0
total(p)        = bonusEfetivo(p) + modHabilidade(p) + acp(p) + sizeBonus(p)
                + sinergia(p) + racial(p) + feat(p) + item(p) + misc-mod(p)
                + componentes de condição/buff do sistema atual (§11)
```

## 11. Confronto com a PF Community atual (mapeamento do código)

Base: `dev/src/PFSkills.js`, `PFClassRaceGrid.js`, `PFAbilityScores.js`,
`index.html`. Todos os caminhos que **escrevem totais** de perícia:

1. **`setSkillVal` (`PFSkills.js:289-376`)** — caminho principal (unitário
   `:382-409`, lote `recalcSkillTotals :459-484`, total
   `recalculateSkills :504-546`). Fórmula PF hoje:
   `(ranks>0 && cs ? 3 : 0)` (`:329-331`) + ACP automático se a habilidade
   da linha é STR/DEX (`:332-334`) + tamanho (`size_skill` p/ Fly,
   `size_skill_double` p/ Stealth/CS-Stealth, `:342-358`, mapas `:46-50`;
   valores de `PFSize.js:214-222,270-282`) + ranks + `cond`
   (`Phys-skills-cond` STR/DEX `:335` + `Perception-cond` só Perception/
   CS-Perception `:361-363` + globais `checks-cond`/`buff_Check-total`/
   `buff_check_skills-total` `:364-365`) + buffs por habilidade
   (`:337-340`) + mod. da habilidade (`:320,367`) + racial/trait/feat/item
   + misc-mod (`:367`).
   **[DECISÃO]** Na 3.5: remover termo +3 e termo `-trait`; conversão
   pontos→ranks (§5/§10) entra no lugar do `ranks` cru; ACP por lista
   fixa `Balance, Climb, Escape-Artist, Hide, Jump, Move-Silently, Ride,
   Sleight-of-Hand, Swim, Tumble` (Disable Device é **Int** e Open Lock é
   Dex — **nenhum dos dois tem ACP** no 3.5; conferido no SRD em
   2026-12-18: "Disable Device (Int; Trained Only)"); tamanho só p/ Hide (Fly sai
   com a perícia). **[DECISÃO]** `Perception-cond` dedicado é **removido**
   com a Perception (sem remapeamento na v1): restam os componentes
   globais de condição/buff (`checks-cond`, `buff_Check-total`,
   `buff_check_skills-total`), que seguem valendo para todas as perícias.
2. **Shortcut do checkbox `-cs`** (`updateSkillByClassChkAsync`,
   `:428-444`, handler `:1055-1060`): soma/subtrai 3 direto no total.
   **[DECISÃO]** Remover o shortcut: alternar `-cs` dispara recálculo via
   `setSkillVal` (efeito deixa de ser ±3 constante — vira
   `floor(pontos)` vs `floor(pontos/2)`). O `value="3"` do checkbox e a
   migração que grava `3` (`:861-876`) são eliminados com a limpeza de
   migrações legadas em PF (ficha nova, sem conversão — decisão do usuário).
3. **`updateAllSkillsDiff` (`:548-558`)**, usado por `PFChecks.js:80` e
   `PFBuffs.js:328-329,1157`: soma diferenças direto nos totais quando
   buffs/condições globais mudam. Mantido: opera sobre o total já
   calculado por `setSkillVal` (que inclui os componentes globais), então
   conversão/sinergia não são duplicadas — mas depende de o total-base
   estar íntegro antes do diff.

**Recálculo e dependências de sinergia.** `updateSkillAsync` (`:382-409`)
hoje busca só os appends da própria perícia + globais (`:388-389`);
editar os pontos de uma perícia-fonte **não** recalcula os alvos.
**[DECISÃO]** Na fase 3, `setSkillVal` passa a receber também os pontos
das perícias-fonte da tabela §9 (busca ampliada) e a edição de uma fonte
recalcula seus alvos (mapa reverso); `recalculateSkills` total já cobre
abertura/mudança de nível.

**Pool atual** (`updateMaxSkills`, `:152-227`), ordem exata:
por classe com nível>0, `contrib = (class-i-skill + INT-mod) × nível_i`
com mínimo `nível_i` **por classe** (`:185-194`); ramo NPC análogo por HD
(`:195-203`); se consolidated, `floor(total/2)` (`:204-206`); soma o
ajuste `Max-Skill-Ranks-mod`; mínimo total `nível` (`:207-210`); **depois**
soma `total-fcskill` (`:211`). Não há ×4 de 1º nível nem bônus humano —
`class-i-skill` é digitado pelo usuário, não derivado de `class-i-name`.
A fórmula v1 do §8 substitui esta mantendo a estrutura (mínimos, ajuste
manual) e removendo consolidated/fcskill.

**Validação.** Não existe clamp de ranks/pontos nem por perícia nem do
pool (inputs sem `min/max`; só exibição). **[DECISÃO]** v1 exibe por
linha, em campos readonly, `maxPontos` e `maxRanks` (§10) e o saldo do
pool; sem bloqueio nem perda de dados digitados. Os somatórios HTML
(`Total-Skill-Ranks`/`Skill-Ranks-Remaining`, `index.html:4144-4205`)
dependem dos toggles Unchained/BG (`:4145-4147,4198`) — com os modos
removidos, são **reescritos** como soma simples de pontos gastos
(perícias + idiomas §7).

**Trained-only.** Checkbox `attr_<Skill>-ReqTrain` por linha, pré-marcado
só em algumas linhas no HTML (41 ocorrências com `checked` de 114
checkboxes, ex. Disable-Device `index.html:5273` marcado, Acrobatics
`:4384` não). Efeitos atuais: token `{{untrained=1}}` na macro
(`PFSkills.js:322-328`, gated por `attr_enforce_requires_training`),
filtro de botões/macrobooks (`:640-645,713-723`) e handlers (`:1063-1073`).
Lista 3.5 (pré-marcar no HTML na fase 3): Decipher Script, Disable
Device, Handle Animal, Knowledge×10, Open Lock, Profession, Sleight of
Hand, Spellcraft, Tumble, Use Magic Device.

**Estrutura das linhas e da lista JS.**
- Linhas PC: completas, ~34 linhas HTML por perícia
  (`index.html:4356` em diante; exemplo Acrobatics `:4356-4390`).
- Linhas NPC: **compactas** (5 linhas, mesmos `attr_`, `-misc` numérico
  direto, ex. `index.html:13832-13837`) — edição nelas é menor.
- Conjunto completo `CS-*` (consolidated, PC, ex. `:7638-7640`) removido
  junto com os modos Unchained/Background.
- Arrays em `PFSkills.js:13-67` (`regularCoreSkills`, subskills, fill-ins,
  `consolidatedSkills`, `allTheSkills`) alimentam macros, `verifyHasSkill`
  (`:233-282`), recálculos e o registro de handlers (`:1007` em diante) —
  não são só registro. Mapas de habilidade default (`:68-119`) são usados
  por migração/custom (`PFCustom.js:388-394`) e pelo parser NPC
  (`PFNPCParser.js:2493`; parser sai na fase 2); em runtime quem vale é o
  `<select>` do HTML.
- Schema por linha PC (sufixos de `skillNameAppends`, `:125`): `-name`
  (só fill-ins), total readonly, `-ranks`, `-cs`, `-ability` (select,
  inclusive variantes either/or STR|DEX), `-racial`, `-trait`, `-feat`,
  `-item`, `-misc` (texto-macro) + `-misc-mod` (readonly calculado) +
  `-misc-mod_error`, `-ReqTrain`, `-ut` (calculado), `-note`, `-macro`,
  e referências `@{<Skill>-cond-notes}` nas macros. **[DECISÃO]** Novos
  campos readonly por linha: `-synergy`, `-maxpts`/`-maxranks` (§10).
  Remover `-trait` exige limpar HTML + `skillNameAppends` + lista de
  eventos (`:130`) + termo em `setSkillVal` (`:367`) + somatórios que o
  incluam — nunca só o input.
- Fill-ins mantidos: Craft/Perform/Profession ×instâncias e Misc-Skill
  customizadas; Artistry/Lore (só background) saem com os modos.

**Entrada de pontos.** **[DECISÃO]** O campo `attr_<Skill>-ranks` passa a
guardar **pontos investidos** (rótulo na UI: "Pts"; nome do atributo
mantido para não reescrever todas as referências). É ficha **nova** —
personagens PF/Diana em `-ranks`/`-cs=3` legados não são convertidos
(decisão do usuário); os blocos de migração legados PF que tratam esses
valores saem na limpeza das fases 2–3.

## Pendências registradas

- Listas de class skills das 11 classes core + prestige comuns: extrair
  do SRD na fase 3 como texto de ajuda da seção (a flag continua manual,
  §6) — não é dado de cálculo na v1.
- Decisão de formato do HTML publicado (minimizado vs. formatado) — ver
  `fase0-baseline.md`.
