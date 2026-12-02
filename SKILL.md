---
name: ast-toon-world
description: >-
  Makes 9:16 animated story Shorts / Reels in the "toon world" look: flat white ball-head characters with
  stick limbs and dark ink outlines, living in a lit low-poly 3D cartoon world, a camera that travels and
  pushes in on key words, one bold white caption of 1-3 words at a time. Any topic (strange facts, history,
  science, inventions), any world (the kit has a 1930s street + grocery store; new worlds are built in the
  same style and kept for later reels). The user always brings their own voice-over; the skill asks the start
  questions, writes the script if asked, transcribes the voice, plans beats + camera, checks logic and
  framing with code, shows a storyboard of real frames, and renders only after the user's OK. Free and local
  (three.js + Remotion, whisper, ffmpeg). Use for "/ast-toon-world", "toon world reel", "ball-head cartoon
  short", "animated story short like the astronaut / prison / samurai reference videos", or when the user gives
  a topic, script or voice-over and wants this look.
---

# Toon-world story reels

`SKILL_DIR` = the folder this file is in. Every step is one command (Python 3.9+, stdlib only):
`python3 "SKILL_DIR/scripts/treel.py" <command> …` (`python` on Windows). Run it with no command to see the list.

Assume the user is a beginner: say in one or two plain sentences what each step does and what comes next, always give full paths, and end every stop with exactly what you need from them.

## Hard rules
1. **The voice is always the user's own recording.** Never generate or clone a voice. `transcribe` only loudness-matches it (−14 LUFS). Without a recording, stop after the script.
2. **Storyboard first, render last.** After every change: `check` → `storyboard` → show the image + table → **stop**. Only after the user's OK: `approve` → `render`. `render` refuses if the story changed since the approved storyboard.
3. **Free and local only.** No paid APIs, no cloud render, no generated images/video/voice. Render on this computer.
4. **Genre only.** The look is a genre. Never name, copy or imitate the reference channel anywhere public (captions, titles, end card, description), never reuse its characters, sets or scripts. The CTA is the user's own channel.
5. **Never delete a version.** Renders are `renders/<slug>_<light>_vN.mp4`; N only goes up.
6. **Watch the whole video** (`sheets`, every 0.5 s) before calling a render done.

## Step 0: setup (first time on a computer)
`treel.py setup` prints READY / MISSING for Node 18+ (22 best), ffmpeg, transcription (whisper.cpp + model, or faster-whisper) and the engine packages.
- All READY: say so in one line.
- Engine packages missing: tell the user it is a one-time ~600 MB download and ask "Can I install it now?". Only after a yes: `treel.py setup --install`.
- Node / ffmpeg / whisper missing: show the command the table prints and ask them to run it.

## Step 1: start questions (one message)
Copy `references/start_questions.md` (story, voice language, caption language, length, world, light, music). Use the defaults for anything skipped and say which.

## Step 2: walkthrough (tell the user where they are: "Step 3 of 7: plan")
| # | You do | The user does |
|---|---|---|
| 1 | `treel.py init PROJECT` (in the AST_BTS project: `09_Videos/<ID_Name>/`; elsewhere a folder they choose). Creates `story/` (from the template), `assets/`, `work/`, `renders/`, `plan.json`. | — |
| 2 | **Script** (topic only): follow `references/kit/02_STORY_FORMULA.md` (one-sentence hook, no "once upon a time", twist, short ending). If the project has a house script rule (AST_BTS: `08_Styles/00_SCRIPT_RULES.md`, Pain → Poke → Fix → Payoff → Recap → CTA), that rule wins. Word count from `start_questions.md`. Fact-check with a web search. Wait for OK. | OK the script, record it, send the file path |
| 3 | **Voice:** `treel.py transcribe PROJECT VOICE --lang hi` → read `work/lines.txt` (each line shows its word-index range) and `work/words_index.txt`. | — |
| 4 | **Plan:** write `plan.json` → `beats` (one per shot, `w` = word range, `what` = who/where/what) and `captions` (1–3 words each, `w` = word range, `text` in the caption language: for a Hindi voice write Roman Hinglish, lowercase, as said). Then `treel.py timeline PROJECT`. Show the beat list (name, time, what we see) and the cast in one short table. | OK the plan |
| 5 | **Build** `story/` (see "Writing the story code"), new world kit if needed. `treel.py check PROJECT` until GATES PASS. | — |
| 6 | **Storyboard:** `treel.py storyboard PROJECT` (add `--look full` to compare) → show `work/storyboard/storyboard.png` and paste `storyboard.md`. Ask "OK to render, or what should change?" **Stop.** | OK or notes |
| 7 | Notes → edit → check → storyboard again. On OK: `treel.py approve PROJECT` → `treel.py render PROJECT` → `treel.py sheets PROJECT <mp4>` (look at every sheet) → give the MP4 path. | watch it |

Optional live editing at any time: `treel.py preview PROJECT` (Remotion Studio in the browser; edit `PROJECT/story`, not the engine copy).

**VideoHub** (if MCP `videohub` exists, e.g. AST_BTS): after a render, `hub_project({project:"<PROJECT>/renders"})` + `hub_register_version`, then stop and ask the user to leave notes on the frames and press "Send to Claude". Fix notes in `story/`, storyboard again, render the next version only when they ask. It never replaces the storyboard OK.
**Music** (AST_BTS rule: always a low bed from his Epidemic Sound library): set `plan.json` → `music.file` (+ `bed_db`, default −26); `render` loops it under the voice and ducks it while he speaks.

## Writing the story code (`PROJECT/story/`)
Read `engine/CODE_README.md` once. The story is 5 small files; the engine does the rest.
- `timeline.ts`: **generated** by `treel.py timeline`. Never edit by hand.
- `stage.ts`: `stage(f)`: per beat (`switch (s.name)`), who stands where, what they do (`seq(lf, [[frame, act, expr], …])`), gaze. Time things to words with `WF('beat', i)` (local frame of word index i, works for Hindi) or `W('beat', 'word')` (English words only). Import `WF` from `../../engine/core/clock`.
- `takes.ts`: one continuous camera take per beat: `K(time, subject, size, az, el, fov, {push, move})`. Use `WT(i)` (real seconds of word i) to push in on a key word. Rules: `references/kit/03_CAMERA_GRAMMAR.md` (travel instead of cutting, push-ins on the key word, new framing every ~2–3 s).
- `set.tsx`: which world kits and props render (`SetBefore` / `SetAfter`). Leave the `AUDIO` line alone; `treel.py` fills it.
- `look.ts`: time of day per second (`day` / `golden` / `workshop`), interior lamp, night mood.
- `solids.ts`: boxes of the set for the logic/framing checkers; any gate waiver needs a reason the user accepted.

Cast: the 20 characters in `library/characters/CHARACTERS.md` (ids in `engine/src/engine/chars/charparts.ts` → LOOKS/SHAPES). A new character = copy an entry, change hat/hair/outfit/colours, add the id to `Who`, in **both** `chars/` and `chars_full/charparts.ts`. Rules: `references/kit/04_SHAPE_GUIDE.md`.

## New worlds (most topics need one)
The engine ships only the 1930s downtown street (`kits/downtown`) and the corner grocery (`kits/grocery`). When the story goes elsewhere (space station, village, factory, school…):
1. Build it as a **shared kit** in `engine/src/engine/kits/<world>/` (copy the pattern of `grocery/store.tsx`: `toon()` flat materials, procedural textures from `look/draw.ts`, dark ink outlines from the post chain, warm vs teal palette from `library/environments/ENVIRONMENTS.md`). Export a `<World>Set` component and a `<world>Solids()` list for the checkers.
2. Add a line for it to `library/environments/ENVIRONMENTS.md`, so the next reel reuses it.
3. Tell the user up front that a new world adds build time, and show it on the storyboard before any render.

## Light
Two tiers (`references/kit/08_PREMIUM_LIGHT.md`): **lite** (premium light + colour) and **full** (lite + sun-following face shading + brush line weight). Default from `plan.json` → `light`; override per command with `--look`.

## Improving a version (after v1)
`references/kit/01_WORKFLOW.md` + `05_AGENT_TEAM.md` + `08_PREMIUM_LIGHT.md`: measure your frames and the user's reference frames with code (brightness, shadow area, saturation, contrast, line thickness, shot length), fix only the biggest difference, render the next version, compare from the same moment. Put every improvement into the shared engine, so the next reel starts better.

## Known limits (say them, don't hide them)
- Only two worlds ship with the kit; new worlds are code you build (hours, not minutes).
- 9:16 only (the camera solver and captions are measured for 1080×1920).
- The caption font (Archivo Black) has no Devanagari: captions are Roman or English.
- The renderer is three.js + Remotion, not HyperFrames (an agreed exception for this style in AST_BTS, 2026-12-02).
- Rendering needs a GPU-capable Chrome (Remotion downloads one); a 60 s reel takes minutes on a Mac, much longer on a cloud machine.
