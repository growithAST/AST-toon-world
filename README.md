# ast-toon-world

**By Grow With AST.** Makes 9:16 animated story reels (YouTube Shorts / Instagram Reels): white ball-head characters in a lit 3D toon world, a camera that travels and pushes in on key words, one bold caption at a time. You record the voice-over; the AI writes the script (if you want), plans the shots, checks them with code, shows a storyboard and renders only after your OK. Free and local: three.js + Remotion, whisper, ffmpeg.

Works with **Claude Code**, **Gemini CLI** and **Antigravity** on macOS or Windows. It can't render on a phone.

**👉 Full step-by-step guide (every tool + every terminal command): [HOW_TO_USE.md](HOW_TO_USE.md)**

## Example reels (made with this skill)
Both were made end to end with `/ast-toon-world` from a Hindi voice-over, with Roman Hinglish captions, Lite light and a new world built for each story. Click a picture to watch the full reel.

| How do astronauts exercise in space? (47 s) | The office room where nobody works (72 s) |
|---|---|
| [![Astronaut space gym reel](examples/astronaut_space_gym.jpg)](examples/astronaut_space_gym.mp4) | [![Japan office room reel](examples/japan_office_room.jpg)](examples/japan_office_room.mp4) |
| ![Astronaut preview](examples/astronaut_space_gym_preview.gif) | ![Office preview](examples/japan_office_room_preview.gif) |
| World: space-station gym (treadmill with bungee cords, seatless bike, squat machine with pistons). 3 new astronaut characters. | World: modern office in 3 rooms (open office, tiny side room, boss office), bold colours and golden light. 5 new office characters. |

The worlds and characters from these reels now ship with the skill (`engine/src/engine/kits/station`, `kits/office`), so your next reel in a gym or an office starts from them.

## Easiest install (no coding needed)
1. Install **one** AI app on your Mac or Windows PC:
   - **Claude** desktop app (claude.ai/download), then open the **Code** tab; or
   - **Antigravity** (antigravity.google).
2. Open a new chat (Claude Code: pick any folder, e.g. Documents; Antigravity: open any folder) and paste this message:
   ```text
   Install this skill for me: https://github.com/growithAST/-AST-toon-world
   Read its INSTALL_FOR_AI.md and follow it. I'm not technical, so explain each step simply and ask me before installing anything.
   ```
3. Say **yes** when it asks to install a program. On a Mac it may ask you to paste **one** command into the Terminal app and type your Mac password (the AI isn't allowed to type it for you).
4. When it says **Done**, open a **new chat** and type **`/ast-toon-world`** (Antigravity: *"Use the ast-toon-world skill and start"*).

You need: about **3 GB free** disk space, internet for the first install (~1 GB of free downloads), and a GitHub sign-in if the repo is private.

## Install by hand (terminal)
1. Install the system tools:
   - macOS: `brew install node@22 ffmpeg whisper-cpp`
   - Windows: `winget install OpenJS.NodeJS.LTS Gyan.FFmpeg` (then `pip install faster-whisper`)
   - Whisper model (macOS / whisper.cpp): put `ggml-large-v3-turbo-q5_0.bin` in `~/.whisper-models/`
2. Clone and register the skill with your AI tools:
   ```bash
   git clone https://github.com/growithAST/-AST-toon-world.git ast-toon-world
   cd ast-toon-world
   python3 install.py
   ```
3. Check, then install the engine packages (~300 MB, one time):
   ```bash
   python3 scripts/treel.py setup
   python3 scripts/treel.py setup --install
   ```
   The first storyboard also downloads a Chrome for rendering (~150 MB). Keep ~3 GB free on the disk.

## Use
Open your AI tool and say: **"make an ast-toon-world reel"** (Claude Code: `/ast-toon-world`). It asks 8 questions (story, voice language, caption language, length, world, light, music, optional reference video), then walks you through script → your voice → plan → storyboard → render.

## What's inside
| Folder | What |
|---|---|
| `SKILL.md` | the full workflow the AI follows (also `AGENTS.md`, `GEMINI.md`) |
| `scripts/treel.py` | one command for every step: setup, init, transcribe, timeline, check, storyboard, approve, render, sheets |
| `engine/` | the three.js + Remotion studio: 20 characters + rig, 1930s street and grocery worlds, camera solver, logic/framing checks, two light tiers |
| `library/` | character and world descriptions |
| `references/` | start questions, story formula, camera grammar, shape guide, checks, light guides |

## Limits
- Ships with two worlds (1930s street, grocery store). Other worlds are built in code the first time and kept for later reels.
- 9:16 only. Captions use Archivo Black (Latin script): Hindi voices get Roman Hinglish captions.
