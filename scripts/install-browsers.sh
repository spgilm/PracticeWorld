#!/usr/bin/env bash
# Installs the browsers a workflow needs. Ubuntu's package server is sometimes so slow that a job hangs until its
# own time limit, so each try has a few minutes. What one try downloaded is kept for the next, which asks Ubuntu's
# main server instead of the copy GitHub uses. If the extra system packages still don't come, Chromium alone is
# enough: GitHub's computers already have what it needs. WebKit needs its packages, so it gets more time and fails here.
# Usage: bash scripts/install-browsers.sh chromium
set -u
wait=180
[[ " $* " == *" webkit "* ]] && wait=420
printf 'Acquire::Retries "3";\nAcquire::http::Timeout "20";\nDPkg::Lock::Timeout "60";\n' | sudo tee /etc/apt/apt.conf.d/99-patient >/dev/null
for try in 1 2 3; do
  timeout --kill-after=10 "$wait" npx playwright install --with-deps "$@" && exit 0
  echo "::warning::Installing $* did not finish on try $try."
  # A stopped install can leave the package tool running and holding its lock.
  sudo pkill -9 -x apt-get
  sudo dpkg --configure -a
  grep -qs '^http.*//archive\.ubuntu' /etc/apt/apt-mirrors.txt && sudo sed -i '/azure\.archive/d' /etc/apt/apt-mirrors.txt
  [[ "$wait" == 180 && "$try" == 2 ]] && break
done
[[ " $* " == *" webkit "* ]] && exit 1
timeout --kill-after=10 300 npx playwright install "$@"
