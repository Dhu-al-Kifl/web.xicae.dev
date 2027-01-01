#!/usr/bin/env bash
set -e
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEPLOY_ROOT="${DEPLOY_ROOT:-$(cd "${ROOT_DIR}/.." && pwd)}"
ALL_IDES=(webcode bash c cpp go html javascript lua markdown php python ruby rust sqlite typescript)
for ide in "${ALL_IDES[@]}"; do
  echo "=== Building ${ide}.xicae.dev ==="
  (cd "${ROOT_DIR}/sites/${ide}" && pnpm build)
  TARGET="${DEPLOY_ROOT}/${ide}.xicae.dev"
  if [ -d "${TARGET}/.git" ]; then
    rsync -a --delete --exclude='.git' "${ROOT_DIR}/sites/${ide}/dist/" "${TARGET}/"
  fi
done
