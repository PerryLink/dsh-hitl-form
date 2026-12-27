# dsh-hitl-form

[简体中文](README.md) | English

> Human-in-the-loop structured form, diff preview, and cryptographic sign-off gate for DeepSeek Harness (`perrylink-hitl-form`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: Local-only audit ledger, zero outbound network calls
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-hitl-form` gives DeepSeek Harness workflows a standardized approval and sign-off checkpoint before high-impact actions execute (such as pushing documents, modifying financial records, or migrating local configs). It renders structured schemas, produces deterministic before/after diffs, and records tamper-evident sign-off receipts.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-hitl-form
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-hitl-form:
    ledgerDir: ~/.dsh/hitl-ledger
    requireReasonOnReject: true
```

**First prompt to try**:

> Generate a confirmation diff for these 3 config changes and wait for my explicit sign-off token before applying anything.

## Core Capabilities

- **Schema-Driven Form Rendering**: Validates required fields, enums, and value bounds before presenting an approval request (`form_render_schema`).
- **Deterministic Before/After Diffs**: Generates structured field-level and line-level change previews (`form_preview_diff`) with SHA-256 content hashes.
- **Tamper-Evident Sign-Off Ledger**: Records approver decisions, timestamps, and diff hashes (`form_record_signoff`) so downstream plugins can verify consent.

## How It Works

1. A workflow defines an approval schema via `form_render_schema`.
2. Before any mutating step runs, `form_preview_diff` computes an exact diff and digest between the current state and proposed state.
3. The user reviews the diff and issues an explicit approval or rejection, logged via `form_record_signoff`.
4. Downstream plugins verify the sign-off receipt matches the exact diff hash before writing.

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `form_render_schema` | Validate and render a structured human-in-the-loop input or approval form | Read-only |
| `form_preview_diff` | Compute a deterministic before/after diff and SHA-256 digest for review | Read-only |
| `form_record_signoff` | Persist an approval/rejection decision bound to a specific diff digest | Appends to local sign-off ledger |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `ledgerDir` | `string` | `~/.dsh/hitl-ledger` | Directory for local append-only sign-off receipts |
| `requireReasonOnReject` | `boolean` | `true` | Require an explicit rationale when rejecting a diff |

## Security & Privacy Boundaries

- **Network Boundary**: 100% local execution; never transmits approval payloads externally.
- **Anti-TOCTOU Binding**: Sign-off receipts bind to the exact SHA-256 hash of the previewed diff, preventing silent mutation between preview and execution.
- **Non-Bypassable Gate**: `form_record_signoff` never auto-approves on behalf of the user.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**How do other plugins enforce a sign-off?**
Downstream plugins such as `dsh-yuque-sync` and `dsh-desk-migrate` verify that a valid sign-off receipt exists for the exact plan hash before mutating files or remote docs.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Core governance companion for `dsh-yuque-sync`, `dsh-desk-migrate`, `dsh-pan-bridge`, and `dsh-esign-track`.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
