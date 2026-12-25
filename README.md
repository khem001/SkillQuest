# SkillQuest — Office Quest / Build 002

Offline playable prototype; procedural low-poly geometry, no external assets or API calls. This release extends Build 001 rather than replacing its game logic.

## Play
Node 20+: run `npm run build`, then open `dist/index.html` in a browser. The standalone file contains all runtime code. WASD/arrows move; Shift runs; E interacts with nearby NPC stations or the AI Lab gate; Q/R or the on-screen arrows rotate the camera; +/- or mouse wheel zoom. Touch devices show a joystick and run button. Reset clears exploration XP and resets the player, camera and gate. No persistent save yet.

## Changes
- Six named NPCs, contextual greeting dialogue and nearby facing.
- Layered procedural character geometry, idle/walk/run animation blend driven by actual movement speed.
- Smoothed zoom and quarter-turn camera rotation with camera-relative movement.
- AI Lab sliding door with dynamic collision, blocked closing when player occupies its opening.
- Additional plants, windows, room markers and decorative props.
- Original six exploration stations and duplicate-XP prevention retained.

## Build and test
Node 20+; no npm dependencies. `npm run check` runs syntax checks, unit tests and standalone build. Browser smoke: `python -m pip install playwright==1.51.0`, `python -m playwright install --with-deps chromium`, `python tests/browser_smoke.py`. The included GitHub Actions workflow runs these checks and uploads the build.

## Limitations
Local headless Chromium used the Canvas 3D projection fallback; native WebGL, Android/iOS devices, sustained performance and visual quality have not been validated. Three.js/Rapier are not yet integrated. NPCs are stationary and dialogue is introductory; no full puzzle engine or persistent save yet. Only AI Lab has a working sliding door. No course catalog/company data included.
