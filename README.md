# SkillQuest — Office Quest / Build 008

Retains Build 007 and adds a cross-room handoff quest. Complete and claim Data Room, accept Nori's follow-up, collect one verified fictional sales report, walk to Alex in Meeting Room, deliver and claim 80 XP / 35 Coins / 20 Communication XP. The quest inventory is a derived view of the persisted quest stage, so repeated pickup, reload and repeated claims cannot duplicate the report or rewards. Highlights the current destination, shows item count and clears quest progress on reset. This is a quest-item inventory, not a general equipment/shop/crafting inventory. No real sales data or AI APIs. Existing AI/Data saves remain unchanged.

Node 22: npm install, npm run check, open dist/index.html. CI checks unlock, stage order, persistence, rewards, navigation and earlier browser flows. Physical-device testing and Pages publishing remain outstanding.
