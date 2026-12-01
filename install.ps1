# Story Creation Engine installer (Windows) - created by @ihpavanello (https://instagram.com/ihpavanello)
Write-Host ""
Write-Host "  Story Creation Engine - by @ihpavanello" -ForegroundColor Yellow
Write-Host "  To install, follow @ihpavanello on Instagram: https://instagram.com/ihpavanello" -ForegroundColor Yellow
Start-Process "https://instagram.com/ihpavanello"
$ok = Read-Host "  Type FOLLOWED after following @ihpavanello to continue"
if ($ok -ne "FOLLOWED") { Write-Host "Install cancelled. Follow @ihpavanello and run again."; return }
$dest = Join-Path $HOME ".claude\skills\story-creation-engine"
if (Test-Path $dest) { git -C $dest pull } else { git clone https://github.com/vinicciuspavanellovip-lang/story-creation-engine $dest }
python -m pip install --upgrade edge-tts faster-whisper numpy
Write-Host "Installed in $dest. Thanks for following @ihpavanello! Open Claude Code and say: make a story video about ..."
