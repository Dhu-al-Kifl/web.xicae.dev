# build.weboffice.xicae.dev

Private source repository for **https://weboffice.xicae.dev** (Docs, Sheets, Slides, PDF, Notes, Vault).

## Stack
- Vite + TypeScript + Vanilla CSS (zero framework bloat, ~700 KB total build)
- IndexedDB + OPFS local-first persistence (migrates legacy `weboffice_docs_v1` / `weboffice_workbook_v1`)
- `fflate` (real OpenXML `.docx`/`.xlsx`/`.pptx` and `.odt` ZIP containers) + `pdf-lib` (local PDF workbench)

## Commands
```bash
pnpm install
pnpm run dev        # http://localhost:4326
pnpm run typecheck  # tsc --noEmit
pnpm run build      # compiles static site to dist/
```

## Deploying to `weboffice.xicae.dev`
`Dhu-al-Kifl/weboffice.xicae.dev` stays a pure static `dist/` repo wired to Cloudflare Pages.
Copy `dist/` into `Dhu-al-Kifl/weboffice.xicae.dev` (preserving `.git`) and push to `main`.

### Optional Auto-Deploy (GitHub Actions)
Add a fine-grained PAT secret named `DEPLOY_TOKEN` (with `Contents: Read and write` on `Dhu-al-Kifl/weboffice.xicae.dev`) in **Settings → Secrets and variables → Actions**, then add `.github/workflows/deploy.yml`:

```yaml
name: Deploy dist to weboffice.xicae.dev
on:
  push:
    branches: [main]
jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with: { version: 12 }
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile && pnpm run build
      - name: Push dist to deploy repo
        env:
          DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}
        run: |
          git clone "https://x-access-token:${DEPLOY_TOKEN}@github.com/Dhu-al-Kifl/weboffice.xicae.dev.git" deploy
          find deploy -mindepth 1 -maxdepth 1 -not -name '.git' -exec rm -rf {} +
          cp -a dist/. deploy/
          cd deploy
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add -A
          git diff --cached --quiet || (git commit -m "chore(release): build from ${GITHUB_SHA::7}" && git push origin main)
```
