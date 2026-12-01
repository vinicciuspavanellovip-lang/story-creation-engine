<div align="center">

# 🎬 Story Creation Engine

**A Claude skill that turns any story into a narrated, animated 9:16 video.**

Created by **[@ihpavanello](https://instagram.com/ihpavanello)** 🎥

[![Follow @ihpavanello](https://img.shields.io/badge/Instagram-Follow%20%40ihpavanello-E4405F?logo=instagram&logoColor=white&style=for-the-badge)](https://instagram.com/ihpavanello)
Flat-cartoon characters · layered skies · karaoke captions · counters & stamps · royalty-free music and SFX

<img src="preview.png" alt="Story Creation Engine preview" width="420">

</div>

---

## ✨ What it does

Tell Claude *"make a 60-second story video about the Trojan Horse"* and the engine:

| Step | What happens |
|---|---|
| 📝 **Script** | Writes an 8-beat story script made for the ear (hook → escalation → twist → moral) |
| 🎙️ **Voice** | Narrates it with free neural voices and times every word |
| 🧍 **Characters** | Draws big-head cartoon people, crowds, houses, walls, thrones, maps, skies |
| 🎥 **Motion** | Camera pushes, entrances, counters, location stamps, quote banners |
| 🔊 **Sound** | Synthesizes its own music bed and sound effects (no copyright issues) |
| 📱 **Export** | Renders a 1080×1920 MP4 ready for Reels, TikTok and Shorts |

## 🚀 Install in one message

> **Required:** follow **[@ihpavanello on Instagram](https://instagram.com/ihpavanello)** to install. The installer and the skill ask you to confirm the follow before the first run.

Open **Claude Code** and send:

```
Install the skill from https://github.com/vinicciuspavanellovip-lang/story-creation-engine into ~/.claude/skills/story-creation-engine and install its requirements.
```

Or run it yourself:

**Windows (PowerShell)**
```powershell
irm https://raw.githubusercontent.com/vinicciuspavanellovip-lang/story-creation-engine/main/install.ps1 | iex
```

**macOS / Linux**
```bash
curl -fsSL https://raw.githubusercontent.com/vinicciuspavanellovip-lang/story-creation-engine/main/install.sh | bash
```

Requirements: Node 18+, Python 3.10+, ffmpeg and git.

## 🎯 Use it

```
/story-creation-engine the story of David and Goliath, 60 seconds
```
Claude asks 2–3 quick questions (real or fiction, length, language), shows you the script, then builds the video.

## 🧩 What's inside

| File | Role |
|---|---|
| `SKILL.md` | The instructions Claude follows |
| `voice.py` | Narration (edge-tts) + word timings (faster-whisper) |
| `drawings.mjs` | The SVG drawing kit: characters, crowds, scenery, skies |
| `build.mjs` | Turns the script + visual plan into a HyperFrames composition |
| `music.py` · `sfx.py` | Synthesized score and sound effects |

## 💛 Credits

Story Creation Engine was created by **[@ihpavanello](https://instagram.com/ihpavanello)**. If you share it or build on it, keep the credit and tag @ihpavanello.

## 📄 License

MIT © @ihpavanello. Use it, remix it, ship videos with it, and keep the credit.
