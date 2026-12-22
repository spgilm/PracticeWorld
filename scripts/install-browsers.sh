#!/usr/bin/env bash
# Installs the browsers a workflow needs. A download that hangs is stopped after four minutes and tried again,
# so one bad connection can't hold a job until its own time limit.
# Usage: bash scripts/install-browsers.sh chromium
set -u
for try in 1 2 3; do
  timeout --kill-after=10 240 npx playwright install --with-deps "$@" && exit 0
  echo "::warning::Installing $* did not finish on try $try."
  sleep 5
done
exit 1
