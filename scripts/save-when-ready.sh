#!/usr/bin/env bash
# Saves what a workflow made (pictures, video, voices) to main, but only on top of a commit that passed its checks.
# Commits made here start no checks of their own, so Render deploys them at once. Without this wait, they could
# carry an untested change to the live site.
# Usage, inside a workflow: GH_TOKEN=… scripts/save-when-ready.sh "What was saved" path [path…]
set -euo pipefail
# A run on another branch is a try-out. Saving from there would carry the whole branch to main without its checks.
if [ "${GITHUB_REF_NAME:-main}" != "main" ]; then
  echo "This run is on $GITHUB_REF_NAME, so nothing is saved to main. The files are attached to this run."
  exit 0
fi
message="$1"
shift
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add -- "$@"
if git diff --cached --quiet; then
  echo "Nothing changed."
  exit 0
fi
git commit -q -m "$message [skip ci]"
git fetch -q --unshallow origin 2>/dev/null || true
for try in $(seq 1 40); do
  git pull -q --rebase origin main
  passed="$(gh api "repos/$GITHUB_REPOSITORY/actions/workflows/test.yml/runs?branch=main&status=success&per_page=1" --jq '.workflow_runs[0].head_sha')"
  # Everything since the last commit that passed must be files saved this way.
  waiting="$(git log --format='%h %s' "$passed..HEAD^" | grep -v '\[skip ci\]$' || true)"
  if [ -z "$waiting" ]; then
    git push -q origin HEAD:main && echo "Saved." && exit 0
  else
    echo "Waiting for checks ($try of 40): $waiting"
    sleep 30
  fi
done
echo "::error::The newest commit on main has not passed its checks, so nothing was saved. The files are attached to this run."
exit 1
