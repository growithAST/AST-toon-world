# Reference code — a working mini studio (Three.js + @react-three/fiber + Remotion, TypeScript)
Tested: installs, type-checks, passes the checkers and renders the example video.

## Run it
Use the skill's CLI, not this folder directly: `python3 ../scripts/treel.py setup --install`, then `init / transcribe / timeline / check / storyboard / approve / render` (see ../SKILL.md).
A reel's story lives in its own project folder (`PROJECT/story/`); the CLI copies it to `src/videos/<slug>/` before every engine step.

## Story files
Template: `src/videos/_template` (copied by `treel.py init`). Working example: `src/videos/01_example`.
timeline.ts (GENERATED from the voice + plan.json), stage.ts (who stands where), takes.ts (camera), set.tsx (which sets/props), look.ts (story mood), solids.ts (checker boxes).
Word helpers in `engine/core/clock.ts`: `WT(i)` real seconds of word i, `WF(shot, i)` local frame (any language); `T(shot, word)` / `W(shot, word)` match English words.

| path | what |
|---|---|
| src/engine/chars/charparts.ts | 20 characters (LOOKS, SHAPES), body parts, faces, 16 expressions |
| src/engine/chars/rig.tsx | character rig: poses, walk, grips (cart handle), carrying, gaze, mouth |
| src/engine/kits/grocery/store.tsx | grocery interior + shop front + shopping cart + extras |
| src/engine/kits/downtown/* | 1930s street block (28 shops), cars, parking meters, street clock |
| src/engine/look/draw.ts | procedural textures (brick, tiles, wallpaper, signs, labels, coins, clock…) |
| src/engine/look/look.ts, premium.ts, ink.ts | Premium light + colour (Lite): sun shadows over the whole frame, grade, sunsets, AO (off on faces), outlines |
| src/engine/chars_full/* | Full light: sun-following ball face shading, brush line weight, wedge brows, black glasses (swapped in when REMOTION_LOOK=full) |
| src/engine/render/Video.tsx | Render: lights, post chain (AO > bloom > ink > lens > tone > colour > grade > grain), captions |
| src/engine/core/* | clock (shots/words → frames), staging (paths, cars, seats, auto-gaze) |
| src/engine/camera/* | framing solver + continuous camera "takes" |
| src/engine/check/* | logic checker, framing checker, hard gates |
| src/engine/tools/* | old kit tools (timeline.py, sheet.py, align.py, sbs.py); treel.py replaces timeline.py |
| stills.mjs | storyboard stills (used by treel.py storyboard) |

Light tiers: see `../references/08_PREMIUM_LIGHT.md`.
