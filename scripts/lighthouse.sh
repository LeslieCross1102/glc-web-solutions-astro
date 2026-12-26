#!/bin/bash
# Usage: scripts/lighthouse.sh [origin]
# Runs home, Gravesend, costs, one case study and one article, three times each,
# and reports the middle score. Fails when a mobile limit from the AI visibility plan is missed.
set -euo pipefail
origin="${1:-http://localhost:4330}"
node "$(dirname "$0")/audit.mjs" "$origin"
