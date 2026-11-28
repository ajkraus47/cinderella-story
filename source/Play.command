#!/bin/zsh
# Double-click to play Grace's Cinderella Story on this Mac.
cd "${0:A:h}" || exit 1
exec python3 tools/serve.py --open
