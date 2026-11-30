#!/bin/bash
# Nusa Oceanic: publish the built site from GitHub into public_html.
#
# Runs on the cPanel account from a cron job every 5 minutes. It checks the
# "deploy" branch on GitHub; when there is a new commit, it downloads that
# exact commit and copies it into public_html. When nothing changed, it exits.
#
# Install once (cPanel):
#   1. File Manager > home folder > + File > deploy-nusaoceanic.sh > paste this file > Save
#   2. Cron Jobs > every 5 minutes > command:
#        /bin/bash $HOME/deploy-nusaoceanic.sh >/dev/null 2>&1
# Log: ~/.nusaoceanic-deploy/deploy.log

set -eu
OWNER_REPO="ardhofortana/nusaoceanic"
BRANCH="deploy"
DEST="$HOME/public_html"
WORK="$HOME/.nusaoceanic-deploy"
LOG="$WORK/deploy.log"
export PATH="$PATH:/usr/local/cpanel/3rdparty/bin"

mkdir -p "$WORK"
trap 'echo "$(date "+%F %T") ERROR at line $LINENO" >> "$LOG"' ERR

# One run at a time
if command -v flock >/dev/null 2>&1; then
  exec 9>"$WORK/lock"
  flock -n 9 || exit 0
fi

# Latest commit on the deploy branch
SHA=""
if command -v git >/dev/null 2>&1; then
  SHA=$(git ls-remote "https://github.com/$OWNER_REPO.git" "refs/heads/$BRANCH" | cut -f1)
fi
if [ -z "$SHA" ]; then
  SHA=$(curl -fsS -H 'Accept: application/vnd.github.sha' "https://api.github.com/repos/$OWNER_REPO/commits/$BRANCH")
fi
case "$SHA" in
  [0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]*) ;;
  *) echo "$(date "+%F %T") could not read the deploy branch" >> "$LOG"; exit 0 ;;
esac

# Nothing new
[ "$SHA" = "$(cat "$WORK/current" 2>/dev/null || true)" ] && exit 0

# Download that exact commit
rm -rf "$WORK/new"
mkdir -p "$WORK/new"
curl -fsSL "https://codeload.github.com/$OWNER_REPO/tar.gz/$SHA" | tar -xz -C "$WORK/new" --strip-components=1
[ -f "$WORK/new/index.html" ] || { echo "$(date "+%F %T") download for $SHA has no index.html, skipped" >> "$LOG"; exit 0; }

# Publish: copy new files over, then drop old hashed assets
mkdir -p "$DEST"
cp -a "$WORK/new/." "$DEST/"
if [ -d "$DEST/_astro" ]; then
  for f in "$DEST"/_astro/*; do
    [ -e "$f" ] || continue
    [ -e "$WORK/new/_astro/$(basename "$f")" ] || rm -f "$f"
  done
fi

echo "$SHA" > "$WORK/current"
echo "$(date "+%F %T") deployed $SHA ($(head -n1 "$WORK/new/deploy.txt" 2>/dev/null || echo 'no deploy.txt'))" >> "$LOG"
rm -rf "$WORK/new"
