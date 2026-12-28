#!/bin/bash
# Forced SSH command installed by root; execute as learn-deploy.
set -euo pipefail
umask 022
sha=${SSH_ORIGINAL_COMMAND:-}
[[ $sha =~ ^[0-9a-f]{40}$ ]] || exit 64
cd /srv/learn
exec 9>releases/.lock
flock -n 9
release=$(mktemp -d "releases/$sha.XXXXXXXX")
chmod 755 "$release"
tar --extract --file=- --directory="$release" --no-same-owner --no-same-permissions
[[ -f "$release/Server.js" && -f "$release/package-lock.json" ]]
[[ ! -e "$release/.env" && ! -e "$release/uploads" ]]
[[ -z $(find "$release" ! -type d ! -type f -print -quit) ]]
(
  cd "$release"
  npm ci --omit=dev --ignore-scripts --no-fund --no-audit
  node --check Server.js
)
ln -s /srv/learn/uploads "$release/uploads"
previous=$(readlink releases/current || true)
switch_to() {
  ln -sT "$1" "releases/.next-$$"
  mv -Tf "releases/.next-$$" releases/current
}
restart_and_check() {
  sudo -n /usr/bin/systemctl restart learn-api.service || return 1
  for attempt in {1..12}; do
    if curl -fsS --max-time 2 http://127.0.0.1:8000/ -o /dev/null 2>/dev/null &&
       curl -fsS --max-time 5 http://127.0.0.1:8000/api/courses -o /dev/null 2>/dev/null; then
      return 0
    fi
    sleep 2
  done
  return 1
}
switch_to "$PWD/$release"
if ! restart_and_check; then
  echo 'Candidate failed health checks.' >&2
  if [[ -n $previous ]]; then
    switch_to "$previous"
    restart_and_check || { echo 'Rollback failed; operator required.' >&2; exit 2; }
    echo 'Previous release restored.' >&2
  else
    rm releases/current
    sudo -n /usr/bin/systemctl stop learn-api.service
  fi
  exit 1
fi
echo "Staging API healthy: $sha"
