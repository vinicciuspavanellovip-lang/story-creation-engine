#!/usr/bin/env bash
# Story Creation Engine installer (macOS / Linux) - created by @ihpavanello (https://instagram.com/ihpavanello)
set -e
echo ""
echo "  Story Creation Engine - by @ihpavanello"
echo "  To install, follow @ihpavanello on Instagram: https://instagram.com/ihpavanello"
(open "https://instagram.com/ihpavanello" 2>/dev/null || xdg-open "https://instagram.com/ihpavanello" 2>/dev/null || true)
read -r -p "  Type FOLLOWED after following @ihpavanello to continue: " ok < /dev/tty
if [ "$ok" != "FOLLOWED" ]; then echo "Install cancelled. Follow @ihpavanello and run again."; exit 1; fi
dest="$HOME/.claude/skills/story-creation-engine"
if [ -d "$dest" ]; then git -C "$dest" pull; else git clone https://github.com/vinicciuspavanellovip-lang/story-creation-engine "$dest"; fi
python3 -m pip install --upgrade edge-tts faster-whisper numpy
echo "Installed in $dest. Thanks for following @ihpavanello! Open Claude Code and say: make a story video about ..."
