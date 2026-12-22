# Fase 3r — Ícones de fonte quebrados (escudo em Defenses, coração em Core)

Data: 2026-12-22
Pasta: `D&D 3.5 Community/dev/src/`

## Sintomas

- Aba Defenses: um "escudo" quebrado na linha do AC.
- Aba Core: um "coração" gigante/estranho ao lado de Curr HP.

## Causas

Ambos eram glifos de fontes de ícones do Roll20:

- Escudo: `<span>e</span>` com `font-family: pictos custom` e `font-size: 6.4rem`
  absoluto (só vira escudo se a fonte carregar).
- Coração: `<span class="icon pictos">k</span>` (4em no `.icon`), dependendo da
  fonte "Pictos" e do mapeamento do glifo `k`.

## Fix

- Escudo decorativo removido.
- Coração trocado por um caractere Unicode (`&#9829;`), com a mesma classe
  `.icon`, cor escura e `aria-hidden` — sempre renderiza, sem depender de fonte
  de ícone. Tamanho fixado em 2rem com `vertical-align: middle` (a classe `.icon`
  aplica 4em, que transbordava a linha de HP).

## Validação

- `<div>` balanceado (1893/1893).
- `npm run prod` verde; `npm test`: 55 ok, 0 falhas.
- `final-check.py`: TUDO CERTO.
