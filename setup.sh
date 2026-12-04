#!/usr/bin/env bash
# One-command setup for a fresh session. Idempotent; prints one line per tool, full log in out/setup.log.
#   ./setup.sh          core engine + Remotion + Manim (~2 min)
#   ./setup.sh --core   core engine only (~15 s) — all a normal episode needs
set -uo pipefail
cd "$(dirname "$0")"; mkdir -p out; LOG=out/setup.log; : > "$LOG"
ok() { printf '%-9s %s\n' "$1" "$2"; }

command -v ffmpeg >/dev/null || apt-get install -y -q ffmpeg >>"$LOG" 2>&1
if [ "${1:-}" = "--core" ]; then npm install --omit=optional --no-audit --no-fund >>"$LOG" 2>&1; else npm install --no-audit --no-fund >>"$LOG" 2>&1; fi
node -e "require('playwright')" >>"$LOG" 2>&1 || npm install --no-save --no-audit --no-fund playwright >>"$LOG" 2>&1
if node -e "require('playwright')" 2>>"$LOG" && [ -f node_modules/@fontsource/inter-tight/package.json ] && command -v ffmpeg >/dev/null; then ok core ready; else ok core "FAILED (see out/setup.log)"; exit 1; fi
[ "${1:-}" = "--core" ] && exit 0

node -e "require('@remotion/renderer')" 2>>"$LOG" && ok remotion ready || ok remotion "FAILED (see out/setup.log)"

if ! python3 -c "import manim" 2>/dev/null; then
  { apt-get install -y -q libpango1.0-dev pkg-config || { apt-get update -q && apt-get install -y -q libpango1.0-dev pkg-config; }; } >>"$LOG" 2>&1
  pip install --break-system-packages -q manim >>"$LOG" 2>&1
fi
python3 -W ignore -c "import manim" 2>>"$LOG" && ok manim ready || ok manim "FAILED (see out/setup.log)"
