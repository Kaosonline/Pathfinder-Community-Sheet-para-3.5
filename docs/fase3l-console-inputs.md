# Fase 3l — Avisos do console em inputs numéricos

Data: 2026-12-19
Pasta: `D&D 3.5 Community/dev/src/`

## Sintoma

Console do Roll20:

```
jquery-1.9.1.js: The specified value "(@{buff_Fort-total}+@{buff_saves-total})" cannot be parsed, or is out of range.
jquery-1.9.1.js: The specified value "@{customc1}" cannot be parsed, or is out of range.
```

## Causa

`<input type="number">` com `value` contendo fórmula `@{}` (autocalc): o navegador
rejeita o texto não numérico, descarta o valor e o campo nunca exibe o cálculo.

## Fix

9 campos de exibição calculados passaram de `type="number"` para `type="text"`:

- `fort_buffs`, `ref_buffs`, `will_buffs` (`(@{buff_Fort-total}+@{buff_saves-total})`, …)
- `customc1-mod` … `customc3-mod`, `customc4-mod_max` … `customc6-mod_max`

Os demais avisos do console (CSP de handlers inline do jQuery/GTM, Firebase,
WebGL, mixed content) são do próprio Roll20, não da ficha.

## Validação

- `npm run prod` verde; `npm test`: 55 ok, 0 falhas.
- `final-check.py`: TUDO CERTO.
