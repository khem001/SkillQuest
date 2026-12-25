# AI Lab — Robot Delivery Quest (Build 004 preparation)

The first playable quest is a command-order puzzle, not a multiple-choice quiz. The player accepts a task from Byte, arranges five commands, validates the sequence and watches a robot delivery. Wrong orders provide a contextual hint and can be retried. Rewards are granted only after the delivery finishes: 100 player XP, 30 AI skill XP and 50 coins. This is a game score rather than a qualification or proof of professional skill.

This commit contains the pure quest state machine and unit tests only. The UI, robot animation/path, progress migration and reward HUD must be integrated after Build 003 browser validation. No course catalog is included.