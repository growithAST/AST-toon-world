# Agent instructions (Antigravity, Codex, OpenCode and any agent that reads AGENTS.md)
This folder is the **ast-toon-world** skill: 9:16 animated story reels with white ball-head characters in a 3D toon world, made from the user's OWN voice-over (three.js + Remotion, free and local).

When the user asks for a toon-world reel, a ball-head cartoon story short, or gives a topic / script / voice-over for this look, read `SKILL.md` and follow it step by step:
1. setup check (`python scripts/treel.py setup`; ask before `--install`, it downloads ~600 MB)
2. start questions (`references/start_questions.md`, one message)
3. script (only if they gave a topic), wait for OK
4. the user's own voice: never generate or clone a voice
5. plan: beats + captions in `plan.json`, then `treel.py timeline`
6. build `story/`, `treel.py check` until GATES PASS
7. **storyboard, then STOP and wait for the user's OK**
8. `treel.py approve` → `treel.py render` → `treel.py sheets` (look at every sheet)

Run every script with `python scripts/treel.py …` (`python3` on macOS). It needs Node 18+, ffmpeg and whisper on this computer, so it cannot render on a phone.
Rules: free and local only, never delete a version, never name or copy the reference channel.
