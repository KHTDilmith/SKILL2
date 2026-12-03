#!/usr/bin/env bash
# Tclips Standard Dual-Platform Render Wrapper
# H.264 CRF 16 | yuv420p | bt709 | 48kHz AAC | -14 LUFS | Stems | Render-Time Safe-Zone Lint
# Usage:
#   bash .agents/skills/tclips/scripts/render.sh <slug...> [--platforms yt,fb] [--music path] [--cover] [--safe-zone-shots]
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: $0 <slug...> [--platforms yt,fb] [--music path] [--cover] [--safe-zone-shots]"
  exit 1
fi

NODE_BIN="${NODE_BIN:-$(command -v node || true)}"
if [ -z "$NODE_BIN" ]; then
  echo "ERROR: Node.js not found on PATH. Install Node.js 20+ or set NODE_BIN." >&2
  exit 1
fi

echo "[1/2] Compiling & smoke-testing episode specs..."
"$NODE_BIN" scripts/build-episodes.mjs

echo "[2/2] Binding ElevenLabs audio (sidechain ducking, 48kHz, -14 LUFS, stems), linting safe zones & rendering CRF-16 BT.709 MP4s..."
"$NODE_BIN" scripts/bind-audio.mjs "$@"
