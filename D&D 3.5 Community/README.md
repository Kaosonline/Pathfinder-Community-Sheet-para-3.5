# D&D 3.5 Community Character Sheet for Roll20.net

Character sheet for **D&D 3.5** (built from the System Reference Document),
adapted from the [Pathfinder Community sheet](https://github.com/Roll20/roll20-character-sheets/tree/master/Pathfinder%20Community).

## Source

- Source code: [`dev/`](dev) in this folder (`dev/src/` holds the HTML, CSS and the sheet worker modules).
- Built artifacts: `dnd35_community.html`, `dnd35_community.css`, `translation.json` in this folder.

## Building

The sheet is assembled with npm and webpack (see [`dev/README.md`](dev/README.md) for details):

```
cd dev
npm install
npm run prod      # production build into dev/prod/
npm run build     # development build with watch into dev/dist/
```

Copy the files from `dev/prod/` to this folder when publishing.

## Credits and license

- Sheet code: MIT license. Original Pathfinder Community sheet authors:
  Samuel Marino, Nibrodooh, Vince, Samuel Terrazas, chris-b, Magik, James W.
  (Copyright © Roll20 and the listed authors.)
- D&D 3.5 rules referenced by the sheet come from the System Reference
  Document, released under the Open Game License (OGL) 1.0a.

## Translations

`translation.json` keeps the sheet's i18n keys; language files live in
[`translations/`](translations). Contributions to the official Roll20 sheet
would go through Crowdin.
