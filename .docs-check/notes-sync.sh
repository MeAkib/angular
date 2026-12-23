#!/usr/bin/env bash
# Syncs the git-ignored notes with the `notes` branch on the fork.
# The branch holds only these files and never becomes a PR.
#
#   bash .docs-check/notes-sync.sh pull   # overwrite the local copies with the fork's
#   bash .docs-check/notes-sync.sh push   # publish the local copies to the fork
#
# Pull before you edit on a machine: push replaces the fork's copy with the local one.
# Use NOTES_REMOTE=<name> if the fork's remote isn't called `origin`.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

REMOTE=${NOTES_REMOTE:-origin}
BRANCH=notes
FILES=(.notes.md .docs-check/check-docs.mjs .docs-check/allowlist.json .docs-check/notes-sync.sh)

case "${1:-}" in
  pull)
    git fetch -q "$REMOTE" "$BRANCH"
    for f in "${FILES[@]}"; do
      mkdir -p "$(dirname "$f")"
      git show "FETCH_HEAD:$f" > "$f.tmp"
      mv "$f.tmp" "$f"
    done
    echo "notes updated from $REMOTE/$BRANCH ($(git log -1 --format='%h, %ad' --date=short FETCH_HEAD))"
    ;;
  push)
    parent=()
    if git fetch -q "$REMOTE" "$BRANCH" 2>/dev/null; then
      parent=(-p "$(git rev-parse FETCH_HEAD)")
    fi
    index="$(git rev-parse --git-dir)/notes-index"
    rm -f "$index"
    for f in "${FILES[@]}"; do
      GIT_INDEX_FILE="$index" git update-index --add --cacheinfo "100644,$(git hash-object -w "$f"),$f"
    done
    tree=$(GIT_INDEX_FILE="$index" git write-tree)
    rm -f "$index"
    if [ ${#parent[@]} -gt 0 ] && [ "$tree" = "$(git rev-parse 'FETCH_HEAD^{tree}')" ]; then
      echo "nothing to push"
      exit 0
    fi
    commit=$(git commit-tree "$tree" "${parent[@]}" -m "notes: update $(date +%F)")
    git push -q "$REMOTE" "$commit:refs/heads/$BRANCH"
    echo "pushed ${commit:0:10} to $REMOTE/$BRANCH"
    ;;
  *)
    echo "usage: bash .docs-check/notes-sync.sh pull|push"
    exit 1
    ;;
esac
