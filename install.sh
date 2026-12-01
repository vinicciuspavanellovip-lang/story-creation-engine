#!/usr/bin/env bash
# Story Creation Engine installer (macOS / Linux)
set -e
dest="$HOME/.claude/skills/story-creation-engine"
if [ -d "$dest" ]; then git -C "$dest" pull; else git clone https://github.com/vinicciuspavanellovip-lang/story-creation-engine "$dest"; fi
python3 -m pip install --upgrade edge-tts faster-whisper numpy
echo "Installed in $dest. Open Claude Code and say: make a story video about ..."
