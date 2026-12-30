#!/usr/bin/env bash
# Determine what the release workflow has to do. Prints `key=value` lines for $GITHUB_OUTPUT.
set -euo pipefail

version=$(jq -er .version package.json)
changesets=$(find .changeset -maxdepth 1 -name '*.md' ! -name README.md | wc -l)
# assigned separately, so that the script fails if the tags cannot be read
tag=$(git ls-remote --tags origin "refs/tags/v$version")

echo "version=$version"
if [ "$changesets" -gt 0 ]; then
  echo "action=version"
elif [ -z "$tag" ]; then
  echo "action=publish"
else
  echo "action=none"
fi
