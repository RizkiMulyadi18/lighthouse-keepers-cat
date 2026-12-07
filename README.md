# The Lighthouse Keeper's Cat

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/RizkiMulyadi18/lighthouse-keepers-cat/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/RizkiMulyadi18/lighthouse-keepers-cat/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A tiny point and click game, drawn and coded by hand in plain JavaScript and
Canvas 2D — no libraries, no build step, no network. One cozy night scene at a
small lighthouse harbour.

The great lamp has gone dark and a ship is due by midnight — but Marigold, the
keeper's cat, is fast asleep on the only key. You are the keeper's helper. Find
the cat a sardine, win the brass key, open the lamp-room door, fetch the spare
lens, and relight the lamp before the ship passes.

## Play it

Open `game/index.html` in a desktop browser — double-click it, or serve the
folder any way you like:

```bash
node serve.ts        # then http://localhost:8080
```

Everything runs offline from the static files under `game/`. Click things:
a fish crate, a sleepy cat, a locked door, a great lamp. The strip at the
bottom holds what you carry — never more than two things — and says what to
do next. Old Bram, the keeper, has a warm word for you at the start and at
the end.

## Layout

- `main.ts` — the hand-in program (Node 22, standard library only). It copies
  `game/` and `screenshots/` to `$MAKEFUN_OUTPUT_DIR` (default `/output`) and
  writes `dossier.json` with the vendored library. Run it: `node main.ts`.
- `vendor/makefun-game.ts` — the make.fun dossier library, vendored unmodified.
- `game/` — the game itself: `index.html` plus ES modules under `game/src/`
  (state and puzzle logic, the canvas painter, pointer input, staged scenes).
- `screenshots/` — four staged frames of the game (`?shot=start|mid|lamp|end`),
  the first by name is the cover.

- `screenshots-b64/` — the same four frames base64-encoded, for hosts that store
  text only; when `screenshots/` itself holds no image, `main.ts` decodes these
  into the output, byte for byte.
- `serve.ts` — a tiny local server for trying the game in a browser.
- `shots.json` — the screenshot scenes, in order.

Deterministic hooks for testing: `window.render_game_to_text()` describes the
current state as JSON, `window.advanceTime(ms)` steps the world without the
animation clock, and `?shot=<name>&seed=N` stages a scene and sets
`window.__shotReady` when it is painted.

## License

MIT — see `LICENSE`.
