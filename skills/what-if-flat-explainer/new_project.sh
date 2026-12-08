#!/usr/bin/env bash
# usage: bash /home/user/wf-skill/new_project.sh <slug> [voice-file]
# Creates /home/user/what-if/<slug>/{edit,audio,fonts,pv} with the engine, the prop/scene library and fonts.
# Existing files are never overwritten, so re-running it keeps your scenes.
set -e
SK="$(cd "$(dirname "$0")" && pwd)"; P="/home/user/what-if/$1"
[ -n "$1" ] || { echo "usage: new_project.sh <slug> [voice-file]"; exit 1; }
mkdir -p "$P/edit" "$P/audio" "$P/fonts" "$P/pv"
cp -n "$SK"/engine/*.jsx "$P/edit/"
cp -n "$SK"/library/lb-*.jsx "$P/edit/"   # the prop and scene library (library/README.md)
cp -n "$SK"/fonts/*.ttf "$P/fonts/"
if [ -n "$2" ]; then ext="${2##*.}"; cp -n "$2" "$P/voice.$ext"; echo "voice: $P/voice.$ext"; fi
echo "$P"
