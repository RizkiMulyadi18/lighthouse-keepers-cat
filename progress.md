Original prompt: Build a make.fun "Make the best point and click game" bounty entry — "The Lighthouse Keeper's Cat", a cozy one-scene point-and-click (fish crate → sardine → feed cat → brass key → lamp-room door → lens → relight the lighthouse, ship answers). Kit contract: main.ts (Node 22) copies game/ + screenshots/ to /output and writes dossier.json via vendor/makefun-game.ts; game/ is static files, offline, desktop browser; 3–4 screenshots ≤ 256 KiB each, first by name is the cover; screenshots staged via ?shot=<name>&seed=N which sets window.__shotReady.

## Decisions
- Vanilla JS ES modules + Canvas 2D in game/ (the kit starter's proven pattern), NOT Phaser/Vite: the grader runs `node /bot/main.ts` only — no build step exists, so game/ must be static as committed. Canvas vector art gives painterly control + determinism + tiny size. main.ts stays TypeScript per the contract.
- State lives outside the renderer (state.js owns the puzzle; render.js only paints; input.js maps pointer → actions).
- Deterministic: seeded RNG (mulberry32), fixed 1/60 steps, window.advanceTime(ms) + window.render_game_to_text() hooks per develop-web-game skill.

## TODO — all done (7 Des 2026); built, playtested, committed, NOT submitted
- [x] Read skills + requirements + kit starter
- [x] Scaffold repo (vendor lib copied unchanged, main.ts/serve.ts from kit starter)
- [x] Write game source (config, random, state, render, input, shots, main)
- [x] Playwright playtest: full click-through passes, wrong-order clicks give refusal lines, zero console errors; visual fixes applied (ship repositioned twice, lensTaken flag, sparkle markers, title moved into the strip)
- [x] Capture 4 screenshots into screenshots/ (JPEG q88: 71,933 / 62,793 / 65,062 / 77,515 bytes — all ≤ 262,144 cap)
- [x] Run main.ts locally from a foreign CWD: exit 0, dossier.json (schema makefun/dossier/v1, cover 0, 4 images); two runs byte-identical
- [x] README.md with make.fun badge template (owner/repo placeholders flagged inside), LICENSE (MIT), git init + one commit

Left for submission time (parent agent): create the GitHub repo, set About
website + `makefun` topic, and replace the placeholder owner/repo
(RizkiMulyadi18/lighthouse-keepers-cat) in README.md's badges if it differs.
