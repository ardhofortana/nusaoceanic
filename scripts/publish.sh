#!/bin/bash
# Build the site and push the result to the "deploy" branch.
# The cPanel cron job (deploy/cpanel-pull.sh) picks it up within 5 minutes.
#
#   bash scripts/publish.sh
#
# Rollback: push an earlier commit of the deploy branch back on top, e.g.
#   git push origin <older-deploy-sha>:refs/heads/deploy --force-with-lease
set -euo pipefail

ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT"

if [ -n "$(git status --porcelain)" ]; then
  echo "Commit your changes first, so the live site always matches a commit." >&2
  exit 1
fi

npm run build
SRC_SHA=$(git rev-parse --short HEAD)
REMOTE=$(git remote get-url origin)

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

# Start from the current deploy branch (keeps history), or create it
if git ls-remote --exit-code --heads origin deploy >/dev/null 2>&1; then
  git clone --quiet --depth 1 --branch deploy "$REMOTE" "$TMP/site"
else
  git init --quiet "$TMP/site"
  git -C "$TMP/site" checkout --quiet -b deploy
  git -C "$TMP/site" remote add origin "$REMOTE"
fi

# Replace the contents with the new build
find "$TMP/site" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -a dist/. "$TMP/site/"
printf '%s %s\n' "$SRC_SHA" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > "$TMP/site/deploy.txt"

cd "$TMP/site"
git add -A
if git diff --cached --quiet; then
  echo "Build is identical to what is already on the deploy branch."
  exit 0
fi
git -c user.name="$(git -C "$ROOT" config user.name)" -c user.email="$(git -C "$ROOT" config user.email)" \
  commit --quiet -m "Deploy $SRC_SHA"
git -c push.negotiate=true push --quiet origin deploy
echo "Pushed build of $SRC_SHA to the deploy branch. Live within about 5 minutes."
