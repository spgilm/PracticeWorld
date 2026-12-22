#!/usr/bin/env bash
# Installs the browsers a workflow needs. Ubuntu's package server is sometimes so slow that a job hangs until its
# own time limit, so each try has three minutes. If the extra system packages still don't come, the browser alone
# is enough: GitHub's computers already have what Chromium needs.
# Usage: bash scripts/install-browsers.sh chromium
set -u
printf 'Acquire::Retries "3";\nAcquire::http::Timeout "20";\nDPkg::Lock::Timeout "60";\n' | sudo tee /etc/apt/apt.conf.d/99-patient >/dev/null
for try in 1 2; do
  timeout --kill-after=10 180 npx playwright install --with-deps "$@" && exit 0
  echo "::warning::Installing $* did not finish on try $try."
  # A stopped install can leave the package tool running and holding its lock.
  sudo pkill -9 -x apt-get
  sudo dpkg --configure -a
done
timeout --kill-after=10 300 npx playwright install "$@"
