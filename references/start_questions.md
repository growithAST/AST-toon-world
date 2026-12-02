# The one start message (copy it; fill in anything the user already said)

> Namaste! Let's make a toon-world story reel: flat ball-head characters in a 3D cartoon world, one bold caption word at a time, always in bright colours. Eight quick answers, skip any and I'll use the default.
>
> 1. **Story**: one of:
>    - a topic or strange fact (e.g. "why astronauts can't flush in space"), and I'll write the script;
>    - your script (paste it);
>    - your recorded voice-over (give me the file path).
> 2. **Voice-over language**: Hindi / Hinglish / English. *(default: Hindi)*
> 3. **Caption language**: Roman Hinglish / English / same as the voice. *(default: Roman Hinglish for a Hindi voice, English for an English voice)*
> 4. **Length**: 30 / 45 / 60 s. *(default: 60 s; the style works best at 45–65 s)*
> 5. **World**: where does the story happen? Any place works (a village, a factory, a school, a jungle, a palace…). *(already built: a 1930s street, a grocery store, a space-station gym and a modern office; anything else I build new in the same style before the storyboard)*
> 6. **Light**: Lite (soft and clean) / Full (stronger: face shading that follows the sun, brush outlines) / both, to compare on the storyboard. *(default: Lite)*
> 7. **Music**: a track from your library (file path), or none. *(default: a low bed from your library if you give one)*
> 8. **Reference video** (optional): a video whose look you like (file path or link you have downloaded). I study its colours, light, shadows and camera rhythm and build our own world with the same feel. I never copy its characters, sets, text or story. *(default: none, I use our bright house look)*
>
> You always record the voice yourself; I never make a voice. If it isn't ready yet, I'll write the script first and you record it.

## Defaults
Hindi VO, Roman Hinglish captions, 60 s, Lite light, kit world if it fits the story (else a new one), no music unless a file is given, no reference (house look: bright, a different bold colour per location).

## Words per length (~150 words/min in this style, it is fast)
30 s ≈ 75, 45 s ≈ 110, 60 s ≈ 150 words (CTA included).

## Reference video given?
Run `treel.py reference PROJECT VIDEO` right after `init` (contact sheets every 1 s + its colours and brightness numbers), read every sheet, fill in `work/reference/reference.md` (one row per location: colours, light, shadows, camera). Tell the user in 2–3 lines what you will take from it (look only). If their script follows the reference's story beat for beat, say so once and let them decide.

## What to say after the answers
Restate the plan in 3 lines: story, world, length (plus the reference, if any). Then say which step is next:
- **Topic only:** "Step 2: I'll write the script. You read it, say OK, then record it and send me the file."
- **Script:** "Step 2: I'll check the script (hook, twist, ending) and suggest fixes. Then you record it."
- **Voice file:** "Step 3: I'll transcribe your voice, plan the beats and the world, and show you a storyboard of real frames before any render."

Every time you stop for the user, end with exactly what you need:
- "Reply OK, or tell me what to change."
- "Send me the voice file path."
- "Reply OK to render."
