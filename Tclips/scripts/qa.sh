#!/usr/bin/env bash
# Mandatory Automated Short-Form QA Gate
# Runs ffprobe + loudnorm + silencedetect + timeline event cadence checks.
# Usage: bash .agents/skills/tclips/scripts/qa.sh <video.mp4> [episode.json]
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: $0 <path/to/video.mp4> [path/to/episode.json]"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NODE_BIN="${NODE_BIN:-$(command -v node || true)}"
if [ -z "$NODE_BIN" ]; then
  echo "ERROR: Node.js not found on PATH. Install Node.js 20+ or set NODE_BIN." >&2
  exit 1
fi
"$NODE_BIN" "$SCRIPT_DIR/qa.mjs" "$@"
