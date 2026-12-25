# SkillQuest — Office Quest / Build 006

Retains Build 005 graphics presets, wall cutaways, Three.js/Rapier, minimap, saves and complete AI Lab mission. Adds two mobile staff NPCs, Kai and Lin, with scheduled patrols, A* static obstacle navigation, proximity greeting, walking animations, player/NPC separation, dynamic player collision and two dialogue choices. Six original quest NPCs stay at their stations so missions remain discoverable. Roaming staff yield to nearby players and one another; they do not dynamically plan around moving actors or use AI APIs. Dialogue choices give guidance without awarding duplicate exploration XP.

Node 22: npm install, npm run check, open dist/index.html. CI covers route validity, patrol lifecycle, dynamic colliders and existing browser regression. Physical device testing and Pages publishing remain outstanding. No company or personal data included.
