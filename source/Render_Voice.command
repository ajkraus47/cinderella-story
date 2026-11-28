#!/bin/zsh
# Double-click to record any missing narrator lines with the local voice model, then rebuild the game.
cd "${0:A:h}" || exit 1
python3 tools/narration.py "$@"
echo
echo "Done. You can close this window."
