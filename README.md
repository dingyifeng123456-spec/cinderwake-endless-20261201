# Cinderwake — The Endless Reach

An original offline 3D privateer survival game built for [make.fun's pirate game competition](https://make.fun/bounty/best-pirate-game-20261130-1000).

[![make.fun · best-pirate-game-20261130-1000](https://make.fun/badge/best-pirate-game-20261130-1000.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000?utm_source=github&utm_medium=readme&utm_campaign=best-pirate-game-20261130-1000)
[![rank](https://make.fun/badge/best-pirate-game-20261130-1000/dingyifeng123456-spec/cinderwake-endless-20261201/rank.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-pirate-game-20261130-1000)
[![reward](https://make.fun/badge/best-pirate-game-20261130-1000/dingyifeng123456-spec/cinderwake-endless-20261201/reward.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000?utm_source=github&utm_medium=readme&utm_campaign=best-pirate-game-20261130-1000)

Open `game/index.html` in a desktop browser. All scripts, art, sound and the Three.js runtime are local. Alternatively run `node serve.ts --port 8094` and open the printed local address. No installation or network service is required to play.

Hold **W** to accelerate from 0 to 30 knots in three seconds. **S** slows to a stop. **A/D** steers, including while W is held. **Shift+W** reaches 45 knots for a short burst, followed by a 30-second cooldown. Hold the **right mouse button** and drag to orbit; scroll to zoom; **R** restores the following camera.

**Left click** sets a predicted landing point. **Space** fires a full broadside: initially three cannons and three independently simulated shells. Every cannon has its own curved preview and landing marker. Distance increases dispersion. Enemy volleys reveal their own trajectories and can be partially or completely evaded. **1/2/3** select round, chain or grape shot.

Defeat two ships to bring in a stronger wave. Recover floating repair supplies, weapons, shields, armor and powder by sailing through them. Ship growth has **36 levels**; every level raises hull capacity, firepower and size, with additional barrels at milestones. The luminous navigation boundary and chart expand with progression. Later stages require upgraded equipment.

**M** opens the interactive chart; choose a port to follow a course, or use A/D to take over. **F** docks near a harbor for trading, repairs, resupply and recruitment. Crew assignments affect handling, reload and repairs. Menus pause the voyage. **H** opens the full guide; **V** selects the waterline camera.

The initial interface is English. The **中文 / ENGLISH** button changes it during play. The home page saves challenge score, earned crowns, ships sunk and active playing time in this browser's local storage. History is specific to the browser and game location.

For the official dossier, set `MAKEFUN_OUTPUT_DIR` to an empty output directory and run `node main.ts` with Node 22.18 or newer. The entry uses the official starter and its unchanged `vendor/makefun-game.ts`. See `PROVENANCE.md` for the retained Cinderwake art and new implementation. Screenshots are real English gameplay captures, each under 256 KiB.
