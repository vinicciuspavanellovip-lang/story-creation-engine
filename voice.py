# Story Creation Engine - narration + timings. | by @ihpavanello (instagram.com/ihpavanello)
# Usage: python voice.py <story-folder> [voice]   (default voice: en-US-GuyNeural; e.g. pt-BR-AntonioNeural)
# Reads  <story>/script.json  {"scenes":[{"id":"c01","text":"..."}], "highlights":[...]}
# Writes <story>/video/assets/audio/narracao.wav, palavras.json (word timings), cenas.json (scene timings),
#        roteiro.json (format used by build.mjs). Needs: pip install edge-tts faster-whisper numpy ; ffmpeg in PATH.
import asyncio, json, os, subprocess, sys
import edge_tts
from faster_whisper import WhisperModel

story = os.path.abspath(sys.argv[1]); voice = sys.argv[2] if len(sys.argv) > 2 else "en-US-GuyNeural"
J = lambda *p: os.path.join(story, *p)
script = json.load(open(J("script.json"), encoding="utf-8"))
tmp = J("_tts"); os.makedirs(tmp, exist_ok=True); os.makedirs(J("video", "assets", "audio"), exist_ok=True)

async def speak(i, text):
    await edge_tts.Communicate(text, voice, rate="+5%").save(os.path.join(tmp, f"{i:02d}.mp3"))

async def main():
    for i, s in enumerate(script["scenes"]): await speak(i, s["text"])
asyncio.run(main())

# one wav per scene (+0.25 s breath) -> scene boundaries are exact
starts, t, parts = [], 0.0, []
for i, _ in enumerate(script["scenes"]):
    w = os.path.join(tmp, f"{i:02d}.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(tmp, f"{i:02d}.mp3"), "-af", "apad=pad_dur=0.25",
                    "-ar", "48000", "-ac", "2", w], check=True)
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", w],
                             capture_output=True, text=True).stdout)
    starts.append(t); t += d; parts.append(w)
lst = os.path.join(tmp, "list.txt")
open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
out = J("video", "assets", "audio", "narracao.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst,
                "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", out], check=True)

model = WhisperModel("small", device="cpu", compute_type="int8")
segs, _ = model.transcribe(out, word_timestamps=True)
words = [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in s.words if w.word.strip()]
json.dump(words, open(J("palavras.json"), "w", encoding="utf-8"), ensure_ascii=False)
scenes = [{"id": s["id"], "inicio": round(starts[i], 2), "fim": round(starts[i + 1] if i + 1 < len(starts) else t, 2)}
          for i, s in enumerate(script["scenes"])]
json.dump({"duracaoNarracao": round(t, 2), "duracaoVideo": round(t + 0.6, 2), "cenas": scenes},
          open(J("cenas.json"), "w", encoding="utf-8"), indent=1)
json.dump({"cenas": [{"id": s["id"], "fala": s["text"]} for s in script["scenes"]], "destaques": script.get("highlights", [])},
          open(J("roteiro.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"ok: {t:.1f}s narration, {len(words)} words, {len(scenes)} scenes")
