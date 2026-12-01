# Story Creation Engine installer (Windows)
$dest = Join-Path $HOME ".claude\skills\story-creation-engine"
if (Test-Path $dest) { git -C $dest pull } else { git clone https://github.com/vinicciuspavanellovip-lang/story-creation-engine $dest }
python -m pip install --upgrade edge-tts faster-whisper numpy
Write-Host "Installed in $dest. Open Claude Code and say: make a story video about ..."
