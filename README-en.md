<div align="center">

# dsh-hitl-form

**Human-in-the-Loop approval forms and pre-write diff signoff for DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Plugin Local-Only · Zero-Config

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-hitl-form` (Cordis ID: `perrylink-hitl-form`) adds a local human-in-the-loop (HITL) approval guardrail for high-risk agent actions. Before any write or external action executes, it renders structured parameter schemas into readable approval cards, previews field- and line-level diffs, and records human approve/reject decisions with payload SHA-256 hashes into a local JSON ledger that issues a one-time auditable signoff token.

## Key Features

- **Readable Approval Forms**: Converts structured parameter schemas into clear form cards designed for non-technical reviewers.
- **Pre-Write Diff Previews**: Generates field- and line-level before/after diffs so unintended overwrites are caught before execution.
- **Auditable Local Signoff Ledger**: Persists human approve/reject decisions alongside the payload SHA-256 digest in a local JSON ledger and returns a one-time signoff token.
- **Zero Native Dependencies**: Runs purely locally with zero external SaaS or network calls.

## Tools Overview

| Tool | Risk Level | Description |
| --- | --- | --- |
| `form_render_schema` | R0 Local Read-Only | Renders structured parameter schemas into readable approval form cards for non-technical users |
| `form_preview_diff` | R0 Local Read-Only | Generates field- and line-level before/after diff previews prior to writes |
| `form_record_signoff` | R1 Local Write | Records human approve/reject decisions with payload SHA-256 into a local JSON ledger and returns a one-time auditable signoff token |

## Quick Install

Requirements: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-hitl-form
```

## Configuration

This plugin is zero-config and works out of the box. No configuration keys, API tokens, or remote endpoints are required.

## Security & Data Boundaries

- **Execution Isolation**: `Plugin Local-Only` — the plugin makes zero external network or SaaS calls and stores the signoff ledger strictly on the local filesystem.
- **End-to-End Data Boundary**: `Egress: Unknown (Host-Managed)` — model inference and host context egress are governed by the DSH host runtime.
- **Governance Guardrails**: Model self-signoff is strictly forbidden. This plugin provides local HITL audit trails and does not replace enterprise IAM or OA approval systems.

## Documentation & License

- Market Listing (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Market Listing (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- License: [LICENSE](LICENSE)
