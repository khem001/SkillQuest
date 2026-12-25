# SkillQuest — Office Quest / Build 003 (engine migration)

Build 003 preserves the six rooms, exploration XP, NPCs and interactive AI Lab door. Three.js uses instanced geometry, lighting and shadows. Rapier resolves planar player movement using a kinematic character controller. A live minimap and local progress save are included. A legacy renderer is available when WebGL2 is absent, and the explicit ?legacy parameter selects the old renderer and collision system for diagnosis.

## Build
Node 22: npm install, npm run check, then open dist/index.html. The build bundles assets and WASM into a standalone HTML file. The CI workflow pins Ubuntu 24.04 and uses Playwright-managed Chromium. It checks both actual Three.js and Rapier backends, movement, door interaction and saved progress. CI artifacts contain HTML and game screenshots. No company catalog or player personal data is included.

## Limitations
Progress is local to the browser and saves visited stations, not character position. No online account or full puzzle system yet. Visual quality, memory, thermal behavior and touch controls on physical devices require device testing. GitHub Pages requires repository setup and successful release validation.
