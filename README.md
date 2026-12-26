# SkillQuest — Office Quest / Build 015 Alpha

Playable browser prototype: six rooms, AI robot, data quality, report delivery, design layout/contrast, meeting decisions, level/skill tree, virtual cosmetic shop and optional local course recommendations. Start menu supports continuing local saves and explicit reset confirmation. Desktop keyboard and mobile touch; graphics presets and optional adaptive resolution.

## Run
Node 22: npm install --no-audit --no-fund; npm run check; open dist/index.html. For local HTTP use python -m http.server 8000 --directory dist. The build fails if the self-contained HTML exceeds 15 MiB. CI runs all unit and browser tests before packaging.

## Publish (repository owner)
Pages is opt-in: Settings > Pages > Build and deployment > Source: GitHub Actions. Settings > Secrets and variables > Actions > Variables: create PUBLISH_ALPHA=true. The next push to build/015-alpha runs full regression first, uploads only dist, and deploys through github-pages environment on success. No private catalog, CSV, or user save is published. Do not use a failed build artifact as the public release. The default branch remains unchanged until reviewed.

Local saves are per browser/origin; new hosting origin does not automatically transfer old saves. No account sync. Alpha has procedural low-poly visuals and simulated browser tests; physical tablet FPS and user acceptance remain unverified.

The public package is checked to contain only dist/index.html before uploading. Deployment jobs are serialized. A variable change alone does not trigger a new workflow; push to the alpha branch after configuration. If the github-pages environment restricts deployment branches, allow build/015-alpha rather than removing all protection. Manual workflow dispatch is supported once the workflow exists on the default branch.
