# TOWLINE: Fish-Towed Boat Fishing — 12 Species, 3 Waters, 4 Baits, 6 Upgrades, 3 Legendary Fish & 3 Days

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![entry](https://make.fun/badge/best-fishing-game-20261213-1200/GeMseN-Test/towline-fishing.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/GeMseN-Test/towline-fishing/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/GeMseN-Test/towline-fishing/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

Most fishing games make you pull the fish toward you. **TOWLINE makes the fish
pull you into trouble.** Hook a big one and it tows your whole wooden skiff
across the lake — steer around rocks and sunken timber, drag the fight into
glowing calm water, and read the surge: reel while it rests, ease off while it
runs, or the line snaps at 100% tension.

## The game

- **12 species** with distinct silhouettes, weights and prices — Bluegill to
  Ghost Sturgeon — including **3 legendary fish**, one hiding in each water.
- **3 waters, 3 days**: Lilyglass Pond, Reedbank Rapids (currents!), and
  Blackwater Basin. Each day is a two-minute session ending at the dock.
- **4 baits** (Worm, Bread, Spinner, Minnow) with real species preferences.
- **4 fight behaviors** — sprint, dive, zigzag, heavy pull — so every hookup
  reads differently.
- **6 dock upgrades** that change the fight you feel: reinforced line, fast
  reel, flexible rod, wide spool, silent paddle, deepwater lure.
- **Catch log, species collection (x/12), records, itemized dock settlement**
  and a final rank after day three, from FIRST CAST to LAKE LEGEND.

## Play

Click a ripple to cast. When the bobber dips and **BITE!** flashes, press
**Space** to hook. Hold **Space** (or mouse) to reel, release through surges,
steer with **WASD** into calm-water rings where tension eases. Keys **1–4**
switch bait, **E** ends the day at the dock.

Static files, no network, no build step: serve `game/` and open `index.html`.
`node serve.ts` serves it at http://localhost:8080. `node main.ts` hands the
game in (copies `game/` + `screenshots/` and writes the dossier).

## Source layout

`game/src/fish.js` species/baits/upgrades · `water.js` zones, hazards, calm
pockets · `boat.js` steering and the tow · `fishing.js` cast/hook/fight/land ·
`economy.js` dock log, shop, rank · `render.js` canvas painting and HUD ·
`audio.js` WebAudio voices · `main.js` loop, input, campaign.

Built for the make.fun bounty
[Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200).
MIT licensed.
