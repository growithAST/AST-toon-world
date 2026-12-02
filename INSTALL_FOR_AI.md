# Install guide for the AI assistant (Claude Code, Gemini CLI, Antigravity, Codex …)

The user pasted this repo's link and asked you to install the skill. They are **not a developer**:
- do every step yourself and explain each one in one plain sentence;
- **ask before installing any program** (say what it is, why, and roughly how big);
- never ask them to open a terminal unless a step needs their password.

## 1. Find out the computer
Run `uname -s` (macOS / Linux) or check for Windows (`ver` / `$env:OS`). Use the matching commands below.
Check free disk space (`df -h ~` on macOS, `Get-PSDrive C` on Windows): it needs **about 3 GB free**. If there's less, tell the user and stop.

## 2. Check the required programs
| Program | Check | Needed for |
|---|---|---|
| git | `git --version` | downloading the skill |
| Python 3.9+ | `python3 --version` (Windows: `python --version`) | the skill's commands |
| Node.js 18+ (22 best) | `node --version` | the 3D engine (three.js + Remotion) |
| ffmpeg | `ffmpeg -version` | sound and video |
| whisper | `whisper-cli --help` (macOS) or `python -c "import faster_whisper"` | turning the voice into word timings |

For anything missing, ask: *"You don't have ___ yet. It's free and needed for ___ (about ___ MB). Can I install it?"* Only after a yes:
- **macOS:** Homebrew first if `brew` is missing. It asks for the Mac password, so ask the user to paste this into the **Terminal** app themselves:
  `/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"`
  Then install only the missing ones: `brew install git python node@22 ffmpeg whisper-cpp`.
  If `node` is still missing or older than 18, use `/opt/homebrew/opt/node@22/bin` (Apple Silicon) or `/usr/local/opt/node@22/bin` (Intel). The skill's `treel.py` finds those folders by itself.
  Whisper model (~550 MB, ask first):
  `mkdir -p ~/.whisper-models && curl -L -o ~/.whisper-models/ggml-large-v3-turbo-q5_0.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin`
- **Windows:** install only the missing ones: `winget install --id Git.Git -e`, `winget install --id Python.Python.3.12 -e`, `winget install --id OpenJS.NodeJS.LTS -e`, `winget install --id Gyan.FFmpeg -e`, then `python -m pip install faster-whisper` (its speech model, ~1.6 GB, downloads the first time a voice is transcribed; say so). Tell the user new programs may need the app restarted to be found.
- **Linux:** `sudo apt install git python3 ffmpeg` + Node 22 from nodesource + `pip install faster-whisper` (needs their password).

## 3. Download the skill
Clone into a stable folder (not Downloads, not a temp folder):
```bash
git clone https://github.com/growithAST/-AST-toon-world.git ~/AI-Skills/ast-toon-world
```
Windows: `git clone https://github.com/growithAST/-AST-toon-world.git "$HOME\AI-Skills\ast-toon-world"`.
If the folder already exists, run `git -C <that folder> pull` instead.
If cloning fails because the repo is private or they're not signed in:
- tell the user to sign in to GitHub (git opens a browser login), **or**
- have them download the ZIP from the repo page (green **Code** button → **Download ZIP**), unzip it into `AI-Skills`, rename the folder to `ast-toon-world`, and give you the path.

## 4. Add it to the AI tools
```bash
cd ~/AI-Skills/ast-toon-world
python3 install.py
```
(Windows: `python install.py`.) This installs the skill for Claude Code (`~/.claude/skills`), Gemini CLI (`~/.gemini/skills`) and Antigravity (`~/.gemini/config/skills`).

## 5. Install the skill's own engine
Ask first: *"Now I'll download the free 3D engine the skill uses, about 300 MB, one time. OK?"* Then:
```bash
python3 scripts/treel.py setup --install
python3 scripts/treel.py setup
```
All four lines must say **READY**. If something says MISSING, fix that item (step 2) and run it again.
Say that the first storyboard also downloads a Chrome for rendering (~150 MB, automatic).

## 6. Tell the user how to start
Say exactly this (adapt the tool name):

> Done! The **ast-toon-world** skill is installed.
> Start a **new chat** (or restart the app), then type **`/ast-toon-world`** and press Enter.
> I'll ask you 8 quick questions (your story or voice-over, voice language, caption language, length, world, light, music, and an optional reference video whose look you like). Then I write the script if you want, you record your own voice, and I always show you a storyboard before making the video.

If the tool has no slash commands (Gemini CLI, Antigravity), they can type: *"Use the ast-toon-world skill and start."*
For Gemini CLI / Antigravity it is most reliable to open or start the tool inside `~/AI-Skills/ast-toon-world`, where `GEMINI.md` / `AGENTS.md` are read automatically.
The full guide for humans is `HOW_TO_USE.md`.
