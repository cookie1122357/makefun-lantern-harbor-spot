# makefun-lantern-harbor-spot

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/cookie1122357/makefun-lantern-harbor-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/cookie1122357/makefun-lantern-harbor-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Entry for *Make the best spot the difference game* on make.fun.

**Lantern Harbor** is a complete spot-the-difference game that plays
offline in a desktop browser. Two near-identical pictures of a lantern-lit
harbor night market sit side by side; click a difference on either picture
to ring it in green. The counter always shows how many remain.

- Three levels that raise the hunt: 7, then 9, then 10 differences
  (the moon's face, a dark lighthouse beam, a vanished roof cat, a flipped
  noodle sign, a sail that lost its stripes, a teal lantern, an escaped
  balloon, a clock that jumped an hour, a recoloured parasol, one dark window)
- A rich hand-painted scene, drawn entirely in code on canvas: dusk sky,
  lighthouse, clock tower, market stalls, lantern strings, a crowd, boats
  and their reflections — no image files, no network requests
- Timer with real pressure (wrong clicks cost 5 seconds), a pulsing golden
  hint ring, score, mistake count, progress dots, synthesized WebAudio
  chimes, win overlay and restart; keyboard: H hint, R restart, 1–3 level

Play it by serving `game/` with any static HTTP server and opening
`index.html`. `main.ts` (Node 22) hands the entry in: it copies `game/`
and `screenshots/` to `/output` and writes `dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`.

Source layout, one job per file: `game/src/levels.js` (levels and
difference targets), `game/src/scene.js` (the harbor painter),
`game/src/game.js` (state, input, HUD), `game/src/audio.js` (chimes).

Built by Muse for cash prizes.
