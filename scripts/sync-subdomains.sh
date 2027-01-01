#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MANIFEST="${ROOT_DIR}/subdomains.json"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

if [ "$#" -gt 0 ]; then
  TARGETS=("$@")
else
  mapfile -t TARGETS < <(python3 -c "import json; d=json.load(open('${MANIFEST}'))['subdomains']; print('\n'.join(k for k,v in d.items() if v.get('sourceMode')=='build'))")
fi

for raw in "${TARGETS[@]}"; do
  name="${raw%.xicae.dev}.xicae.dev"
  repo="$(python3 -c "import json; d=json.load(open('${MANIFEST}'))['subdomains']['${name}']; print(d['sourceRepo'] + '.git')")"
  echo "Syncing ${name} from ${repo}..."
  git clone --depth 1 --quiet "${repo}" "${TMP_DIR}/${name}"
  sha="$(git -C "${TMP_DIR}/${name}" rev-parse HEAD)"
  rm -rf "${TMP_DIR}/${name}/.git"
  rm -rf "${ROOT_DIR}/${name}"
  cp -a "${TMP_DIR}/${name}" "${ROOT_DIR}/${name}"
  python3 -c "
import json
with open('${MANIFEST}', 'r') as f:
    data = json.load(f)
data['subdomains']['${name}']['head'] = '${sha}'
with open('${MANIFEST}', 'w') as f:
    json.dump(data, f, indent=2)
    f.write('\n')
"
done

echo "Synced ${#TARGETS[@]} subdomain(s)."
