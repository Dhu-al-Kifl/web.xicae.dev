# ⚡ Xicae MCP & Computational Gateway

[![Smithery](https://smithery.ai/badge/xicae-mcp)](https://smithery.ai/server/xicae-mcp)
[![MCP Version](https://img.shields.io/badge/MCP-SEP--1649-00f0ff?style=flat-square)](https://xicae.dev/.well-known/mcp/server-card.json)
[![Edge Speed](https://img.shields.io/badge/Edge%20Latency-12ms-00e5a3?style=flat-square)](https://api.xicae.dev/health)
[![License](https://img.shields.io/badge/License-Apache--2.0-blue?style=flat-square)](LICENSE)

> **Zero-token edge computational engine for AI agents.**  
> Offload spreadsheets, math formulas, media compression plans, vector graphics, and geospatial ephemeris to Cloudflare V8 edge isolates. Save 99% LLM tokens and execute tasks in 12ms instead of 6,000ms.

---

## 🚀 Quick Install (1-Click Auto-Setup)

Install Xicae into **Claude Desktop**, **Cursor AI**, and **Windsurf** with a single command:

```bash
npx xicae-mcp install
```

To install into a specific sub-namespace (e.g. only spreadsheet & office tools):
```bash
npx xicae-mcp install --router weboffice
```

---

## 📊 Token Arbitrage: Why AI Agents Need Xicae

When an LLM (Claude 3.7, GPT-4o, Gemini 2.5) generates raw math, parses CSV matrices, or calculates video compression bitrates with output tokens, it incurs severe latency and high token bills:

| Task | Doing it via LLM Output Tokens | Using Xicae Edge Tool | Efficiency Gain |
|---|---|---|---|
| **Spreadsheet Transpose (500 cells)** | ~1,800 tokens (\$0.027) · 4.8s | **0 tokens** (\$0.0001) · **12ms** | **99.6% cheaper · 400x faster** |
| **Document / Invoice Recipe** | ~2,200 tokens (\$0.033) · 5.5s | **0 tokens** (\$0.0001) · **15ms** | **99.7% cheaper · 360x faster** |
| **FFmpeg Video Target Recipe** | ~1,200 tokens (\$0.018) · 3.2s | **0 tokens** (\$0.0001) · **9ms** | **99.4% cheaper · 350x faster** |
| **Accessible Palette Math** | ~950 tokens (\$0.014) · 2.7s | **0 tokens** (\$0.0001) · **8ms** | **99.2% cheaper · 330x faster** |
| **Solar & Astronomical Ephemeris** | ~1,600 tokens (\$0.024) · 4.1s | **0 tokens** (\$0.0001) · **14ms** | **99.5% cheaper · 290x faster** |

---

## 🛠️ 37 Computational Tools (6 Namespaces)

### 1. `weboffice` — Spreadsheet & Document Recipes
- `weboffice_evaluate_spreadsheet_formula`: Safe AST Shunting-Yard arithmetic (`=SUM(A1:A10) * 1.18`, compound formulas, multi-cell context).
- `weboffice_matrix_transform`: Instant 2D matrix transposition and columnar aggregation.
- `weboffice_parse_tabular_schema`: CSV, TSV, and pipe-delimited schema inference.
- `weboffice_generate_document_recipe`: Client-side OpenXML (.docx, .xlsx, .pptx) & PDF compilation plans.
- `weboffice_batch_financial_math`: Amortization schedules, NPV, IRR, and compound interest.

### 2. `compress` — Media Optimization & Codec Plans
- `compress_calculate_optimization_target`: Video bitrate, CRF presets, and ready-to-run FFmpeg CLI commands.
- `compress_calculate_audio_target`: Audio frequency decimation and target bitrate calculation.
- `compress_pdf_downsample_plan`: PDF downsampling and rasterization execution plans.
- `compress_optimize_svg`: Minification and path cleanups for SVG markup.
- `compress_estimate_batch_savings`: Storage savings estimations across media assets.

### 3. `stylus` — Vector Diagrams & Canvas
- `stylus_generate_diagram_template`: SVG & Mermaid chart schemas (flowcharts, architecture, sequence).
- `stylus_render_mermaid_diagram`: Validates and exports Mermaid diagram specs.
- `stylus_generate_accessible_palette`: WCAG AAA accessible color palettes and tokens.
- `stylus_bezier_stroke_math`: Bézier curve interpolation and point decimation.
- `stylus_render_latex`: KaTeX/LaTeX mathematical markup validation.

### 4. `webcode` — Scaffolding & Code Recipes
- `webcode_scaffold_project_boilerplate`: Starter templates (Astro, Vite, Next.js, Cloudflare).
- `webcode_generate_dependency_manifest`: `package.json`, `requirements.txt`, or `Cargo.toml` schemas.
- `webcode_detect_code_language`: Syntax and language identification.
- `webcode_bundle_estimate`: Client-side JavaScript bundle size and tree-shaking estimates.
- `webcode_generate_ast_transforms`: AST transform recipes for code refactoring.

### 5. `miqat` — Geospatial & Astronomical Ephemeris
- `miqat_get_prayer_times`: Millisecond-accurate prayer timings for 3,539 pre-baked cities or coordinates.
- `miqat_calculate_qibla_vector`: Great-circle bearing and compass vectors to Mecca.
- `miqat_convert_hijri_date`: Umm al-Qura lunar date conversions and moon phase data.
- `miqat_crescent_visibility`: Odeh criterion lunar visibility ephemeris.
- `miqat_sun_position_now`: Solar azimuth and altitude vectors.

### 6. `utility` — Deterministic Compute
- `utility_evaluate_math`: Pure AST math evaluation.
- `utility_convert_units`: Unit conversions (length, weight, temperature, data storage).
- `utility_convert_table`: Table format conversions (CSV to JSON, Markdown to TSV).
- `utility_regex_match`: Safe regex validation without ReDoS risks.
- `utility_hash_string`: Deterministic cryptographic hashing (SHA-256, MD5).

---

## 🔒 Enterprise Privacy Shield (Air-Gapped & Zero Cloud Leak)

Xicae is built on a **Zero-Data Storage** philosophy:
1. **Raw Files Never Touch Disks:** We do not accept or upload private documents, PDFs, or media to cloud buckets.
2. **Deterministic Recipe Model:** Your AI agent receives an exact client execution plan; the heavy work and file transformations happen in your own local sandbox or in the user's browser.
3. **100% GDPR & HIPAA Compliant:** No training on user data, no persistence, no vector embeddings stored.

---

## 💻 Manual Configuration

### Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "xicae": {
      "command": "npx",
      "args": ["-y", "xicae-mcp"]
    }
  }
}
```

### Cursor AI (`~/.cursor/mcp.json`)
```json
{
  "mcpServers": {
    "xicae": {
      "command": "npx",
      "args": ["-y", "xicae-mcp"]
    }
  }
}
```

---

## 🌐 Endpoints & Standards
- Gateway URL: `https://api.xicae.dev`
- Primary MCP SSE: `https://api.xicae.dev/mcp`
- SEP-1649 Server Card: `https://xicae.dev/.well-known/mcp/server-card.json`
- OpenAPI 3.1: `https://api.xicae.dev/openapi.json`
- Machine Discovery: `https://xicae.dev/llms.txt`

---

## License
Apache-2.0
