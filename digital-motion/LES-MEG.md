# Digital Motion

Statisk side, ingen byggesteg. Ligger på `/digital-motion/`, med `noindex` og uten lenke fra menyen. Inngangen er modemet i fiskespillet på 404-siden. Den må serveres over http(s), ikke åpnes som `file://`.

Test lokalt: `python3 -m http.server 8000` i rotmappa, og åpne `/digital-motion/`

| Hva | Hvor |
|---|---|
| Bulletinene i BBS-en | `js/bbs.js`, `BULLETINS` og `BULLETINS_EN` |
| Tekstene til tingene i rommet | `js/main.js`, `THINGS` (engelsk i `en:`) |
| DOS-kommandoene og filene på C: | `js/dos.js` |
| Språkvalget | `js/lang.js`. Deler `localStorage.lang` med resten av nettsiden, ellers følger det nettleseren; `<html data-lang="en">` setter et fast utgangspunkt |
| Låtene | `js/audio.js`, `SONGS` (XM/MOD/S3M/IT som base64 i `music/`) |
| Ansiene | `js/art.js`, og som ekte filer i `assets-src/digital-motion/ansi/` (legges ikke ut) |
| Plakatene | `js/posters.js`. Dine bilder ligger i `posters/egne/`; mangler et bilde, brukes reserven i `posters/` |
| TV-en | `js/tv.js` (apparatet), `js/shows.js` (de to hjemmelagde seriene) og `tv()` i `js/audio.js` (lyden) |
| Rubiks-kuben | `js/cube.js` |
| T-banekart, graffiti, flyere, skjerf, basketkurv | `js/oslo.js` |
| Platespillere og mikser | `js/dj.js` |
| Telefonnummeret | `NUMBER` i `js/bbs.js`, og `dial(...)` i `js/main.js` (står også i selve ansiene og i «eternal») |

Lisenser: Three.js (MIT), libopenmpt (BSD) via chiptune3 (MIT), VT323 (OFL), VGA-font fra AnsiLove.js (BSD-2).
