#!/bin/zsh
# Double-click, then type the address it prints into Safari on the iPad (same Wi-Fi).
cd "${0:A:h}" || exit 1
exec python3 tools/serve.py --ipad
