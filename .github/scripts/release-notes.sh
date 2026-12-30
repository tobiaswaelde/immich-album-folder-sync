#!/usr/bin/env bash
# Print the changelog section of a version. Supports `## 1.2.3` and `## [1.2.3] - 2026-01-01`.
set -euo pipefail

awk -v version="$1" '
  /^## / { heading = $2; gsub(/[][]/, "", heading); found = (heading == version); next }
  found { print; if (NF) lines++ }
  END { if (!lines) { print "No changelog entry for version " version > "/dev/stderr"; exit 1 } }
' CHANGELOG.md
