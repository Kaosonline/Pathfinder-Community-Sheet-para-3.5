# Fase V4 — Cores residuais do tema Pathfinder

Data: 2026-12-21
Build verde; harness 55/55; `final-check.py` sem inconsistências; chaves CSS
928/928. Só CSS.

Após as fases V1–V3 ainda restavam azuis/pre­tos herdados da ficha PF.
Mapeados e substituídos pela paleta couro/ouro/papel:

| Elemento | Antes | Depois |
|---|---|---|
| `.table-row-name` (rótulos AC, Touch, FF, Grapple) | `#4a6486` + branco | couro `#3c2a1a` + creme `#ead9ab` |
| `.cssbutton:checked` (PC, Buff/Cond Mods) | `#4a6486` | couro + ouro |
| `.cssbutton.readonly-show:checked` | `#4a6486` | couro + ouro |
| `.boldlabel-check:checked` (opções de magia, notas de ataque, condições) | `#4a6486` + branco | ouro `#c9a227` + couro escuro |
| `.emphasize-field` (coluna "Base" dos atributos) | `#556677` | ouro suave `#e0cd96` |
| `.skills .table-cell:nth-child(4)` (coluna Ranks) | `#556677` | ouro suave |
| `.text-button` (STR, DEX, …) | preto + branco | couro + ouro-claro |
| `.table-name` / `.nontable-name` (barra "Skills", "Spell Roll Options", …) | preto + branco | couro + creme |
| `.npc-header` (e inputs) | preto | couro / papel |
| `button[type=roll]:not(.command-button)` | preto | couro |
| `.repcontrol_del/move` (controles de linhas repetíveis) | preto | couro |
| `.section-state:checked ~ .background-color1` (cabeçalhos de seções repetíveis) | AliceBlue `#f0f8ff` | papel `#efe4c8` |
| `.skills .table-row:hover` | AliceBlue | papel quente `#f3e8c9` |
| `.announcements` | AliceBlue | papel `#f5eedb` |
| dark mode dos pergaminhos (`#2f4f4f`) | ardósia | couro escuro `#2a1d11` |
| `.inlinerollresult` nos templates | preto/branco | couro + ouro |
| linhas `:first-child` em dark mode dos templates | `#000` | `#2a221a` |

Mantidos de propósito: as classes de cor do usuário nos templates
(`sheet-color-blue`, `-darkblue`, `-pink` etc.), que só existem para a
opção "Heading background and border Color".
