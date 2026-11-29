#!/bin/bash
# Refine every tile in a tiles workdir with Codex, a few at a time.
# Usage: refine-tiles.sh <workdir> <prompt-file> [parallel=3]
# Each tile folder gets prompt-file's text; Codex writes refined.png next to tile.png.
set -u
workdir=$1
prompt=$(cat "$2")
parallel=${3:-3}
codex=${CODEX_BIN:-/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex}
export codex prompt
find "$workdir" -mindepth 1 -maxdepth 1 -type d -name 't*' | sort | xargs -n 1 -P "$parallel" bash -c '
  cd "$1" || exit 1
  [ -f refined.png ] && exit 0
  "$codex" exec --model gpt-6.2-sol --sandbox workspace-write --skip-git-repo-check \
    -c model_reasoning_effort="medium" --output-last-message last.txt "$prompt" < /dev/null > codex.log 2>&1
  [ -f refined.png ] && echo "$1 done" || echo "$1 FAILED (see codex.log)"
' _
