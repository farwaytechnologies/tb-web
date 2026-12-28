#!/bin/bash
# One-time installation on a fresh staging VM. No credentials in this script.
set -euo pipefail
cd "$(dirname "$0")"
[[ $EUID == 0 && $# == 1 ]] || { echo 'Run as root with a dedicated Ed25519 public key file (absolute path).'; exit 64; }
[[ -x /usr/bin/npm && $(/usr/bin/node -p 'process.versions.node.split(".")[0]') == 22 ]]
[[ ! -e /srv/learn && ! -e /etc/learn && ! -e /etc/systemd/system/learn-api.service ]]
[[ ! -e /usr/local/bin/learn-receive && ! -e /etc/sudoers.d/learn-deploy ]]
ssh-keygen -lf "$1" >/dev/null
read -r type key _ < "$1"
[[ $type == ssh-ed25519 && $key =~ ^[a-zA-Z0-9+/]+=*$ ]]
useradd --system --user-group --no-create-home --shell /usr/sbin/nologin learn-api
useradd --create-home --user-group --shell /bin/bash learn-deploy
install -d -m 755 /srv/learn /etc/learn
install -d -m 755 -o learn-deploy -g learn-deploy /srv/learn/releases
install -d -m 750 -o learn-api -g learn-api /srv/learn/uploads
install -m 600 /dev/null /etc/learn/api.env
install -m 644 /dev/null /etc/learn/testers.conf
install -m 755 receive.sh /usr/local/bin/learn-receive
install -m 644 learn-api.service /etc/systemd/system/learn-api.service
install -d -m 700 -o learn-deploy -g learn-deploy /home/learn-deploy/.ssh
printf 'restrict,command="/usr/local/bin/learn-receive" %s %s\n' "$type" "$key" \
  > /home/learn-deploy/.ssh/authorized_keys
chmod 600 /home/learn-deploy/.ssh/authorized_keys
chown learn-deploy:learn-deploy /home/learn-deploy/.ssh/authorized_keys
rule=$(mktemp)
trap 'rm -f "$rule"' EXIT
echo 'learn-deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart learn-api.service, /usr/bin/systemctl stop learn-api.service' > "$rule"
visudo -cf "$rule"
install -m 440 "$rule" /etc/sudoers.d/learn-deploy
systemctl daemon-reload
systemctl enable learn-api.service
echo 'Configure api.env, tester addresses, TLS and GitHub staging settings before first deployment.'
