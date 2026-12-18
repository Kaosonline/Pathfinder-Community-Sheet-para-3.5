# Fase 3d — Favored class, turn undead e buffs PF-only

Data: 2026-12-18
Build de produção verde (`npm run prod`, 2 warnings de tamanho).

## Favored class (3.5: penalidade de XP; PF: bônus por nível)

Removidas as colunas de bônus do Pathfinder na grade de classes:
`FC hp`, `FC Skill`, `FC Alt` (cabeçalhos, células das 6 linhas de classe e
linha NPC, totais) e o uso de `class-i-fchp` no cálculo de HP
(`PFClassRaceGrid.js`). `classColumns` agora é
`skill, bab, Fort, Ref, Will, level`.

Adicionado em 3.5:
- Campo texto `class-favored` mantido (nome da classe favorecida).
- `attr_xp-penalty` (readonly, ao lado do campo): mostra **−20% XP** quando
  uma classe não-favorecida está mais de 1 nível atrás da classe de maior
  nível (regra do SRD: multiclasse com classes separadas por 2+ níveis).
  Cálculo em `updateXPPenalty` (`PFClassRaceGrid.js`), disparado por
  mudanças de nível/nome das classes e do campo favorecido.
  Campo favorecido vazio = sem cálculo (raças com "qualquer classe
  favorecida", como humano; documentado na ficha).

## Turn undead

A ficha não tem uma seção dedicada de Channel Energy/Turn Undead: a
habilidade clerical é um item genérico da seção de abilities. Portanto não
há cálculo a converter nesta fase; no 3.5 o usuário cria a ability "Turn
Undead" com usos por dia (3 + CHA) e o check `1d20 + CHA` (+2 com 5 ranks
de Knowledge (religion) — a sinergia ‡ foi deixada fora das linhas de
perícia na fase 3a e é anotada para o roll da ability).
A opção "Channeling" do dropdown de categoria de abilities foi mantida
(rótulo neutro, ainda útil).

## Buffs PF-only

- **Power Attack**: fórmula 3.5 no lugar da do PF
  (`-1-floor(@{bab}/4)` → `-@{bab}` de ataque, `2*@{bab}` de dano).
  A ficha usa o máximo (penalidade = BAB) e assume arma de duas mãos;
  valores menores ficam por ajuste manual. Nota no `buff-power-attack-note`.
- **Deadly Aim** (feat só de PF): opção do dropdown e `case` do worker
  removidos.

## Resíduos conhecidos (limpeza de publicação)

- Outros buffs de classe exclusivos do PF continuam no dropdown
  (ex.: judgment, panache, grit, channeling) — o sword da lista completa
  é longo e não foi esgotado; avaliar caso a caso.
- `set_pfs` / `use_prestige_fame` / `use_hero_points` (PFS) continuam na
  ficha; não estavam na lista de remoção pedida.
- `Concentration-<idx>-mod` e `CMB2` seguem como resíduos inertes
  (fases 3c/3b).

## Pendente

- Teste em jogo (fase 5): multiclasse com e sem favored class marcada,
  Power Attack em níveis 1/5/10, turn undead como ability.
