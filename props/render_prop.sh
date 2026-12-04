#!/bin/bash
# Usage: props/render_prop.sh <slug> <catalog #>   Renders still + loop, updates the catalog row, commits and pushes to main.
set -e
cd "$(dirname "$0")/.."
SLUG=$1; N=$2
python3 props/scripts/$SLUG.py --all 2>&1 | grep -E "done in|Error" || true
test -f props/stills/$SLUG.png && test -f props/loops/$SLUG.webm
python3 - "$SLUG" "$N" <<'PY'
import sys,re
slug,n=sys.argv[1],sys.argv[2]
p='props/catalog.md'; L=open(p).read().split('\n')
for i,l in enumerate(L):
    c=[x.strip() for x in l.split('|')]
    if len(c)>6 and c[1]==n:
        c[3]=f'scripts/{slug}.py'; c[4]=f'stills/{slug}.png'; c[5]=f'loops/{slug}.webm'; c[6]='done'
        L[i]='| '+' | '.join(c[1:7])+' |'
open(p,'w').write('\n'.join(L))
PY
git add props/scripts/$SLUG.py props/scripts/_common.py props/stills/$SLUG.png props/loops/$SLUG.webm props/catalog.md props/render_prop.sh
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "Prop #$N $SLUG: script, still, loop

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Y6WTLv6738QkXraS1yDaYs"
git pull -q --rebase && git -c push.negotiate=true push -q 2>&1 | tail -1
echo "PUSHED $SLUG $(git rev-parse --short HEAD)"
