# ast-toon-world

**By Grow With AST.** Makes 9:16 animated story reels (YouTube Shorts / Instagram Reels): white ball-head characters in a lit 3D toon world, a camera that travels and pushes in on key words, one bold caption at a time. You record the voice-over; the AI writes the script (if you want), plans the shots, checks them with code, shows a storyboard and renders only after your OK. Free and local: three.js + Remotion, whisper, ffmpeg.

Works with **Claude Code**, **Gemini CLI** and **Antigravity** on macOS or Windows. It can't render on a phone.

**👉 Full step-by-step guide (every tool + every terminal command): [HOW_TO_USE.md](HOW_TO_USE.md)**

## Install (new computer)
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
Open your AI tool and say: **"make an ast-toon-world reel"** (Claude Code: `/ast-toon-world`). It asks 7 questions (story, voice language, caption language, length, world, light, music), then walks you through script → your voice → plan → storyboard → render.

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
