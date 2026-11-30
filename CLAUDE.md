# CLAUDE.md

## Important rule: how to make changes

**Never edit `src/data/exercises.ts` directly** for exercise changes (adding/removing/changing exercises, sets, reps).

Always do it in this order:

1. Update `plan.md` first
2. Update `src/data/exercises.ts` to match (with correct exercise images and the exercise `key`, `sets`, `default` weight, and `even` step)

This keeps the two files in sync and avoids mistakes.

## Source of Images

- Images currently use hosted SVGs from https://alexmollard.github.io/Open-Exercise-Art/ for review before local storage.
- See the image mapping and variant review notes in `plan.md`. Preserve attribution to Open Exercise Art / Alex Mollard and the CC BY-SA 4.0 license.
- The SVGs use black ink; thumbnail and lightbox CSS invert them to white for the dark interface.
- Free Exercise DB is a backup option only.
