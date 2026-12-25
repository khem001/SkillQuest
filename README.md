# SkillQuest — Office Quest / Build 005

Retains the complete AI Lab quest, Three.js + Rapier, six rooms, local saves and minimap. Adds persistent Low/Medium/High presets, rounded instanced character/furniture geometry, adjusted lighting, and camera-based wall cutaways that preserve physics. Low disables shadows and rounded geometry; Medium caps pixel ratio at 1.25 and uses 512 shadow maps; High allows 1.75 and 1024. These are presets, not measured FPS guarantees. NPCs remain stationary; dynamic navigation and real-device verification are not included.

Node 22: npm install, npm run check, open dist/index.html. CI tests real engine backends, graphics preference persistence and the existing AI Lab mission. GitHub Pages deployment is separate. No company catalog or personal data included.
