# HITL Form & Pre-Write Diff Adapter (`dsh-hitl-form`)

> **JSON Schema 2020-12 forms · Pre-write diff preview · SHA-256 auditable human signoff**

`dsh-hitl-form` (Cordis ID `perrylink-hitl-form`, service `perrylinkHitlForm`) provides a unified Human-in-the-Loop (HITL) confirmation layer for DeepSeek Harness (DSH). Before high-risk writes or batch edits execute, it renders readable forms, generates field/line-level diff previews, and records explicit human signoffs bound to the payload's SHA-256 digest.

## What It Solves

- **Silent overwrites & accidental deletions**: `form_preview_diff` surfaces exact before/after changes before execution.
- **Unreadable raw JSON inputs**: `form_render_schema` converts complex schemas into structured forms with defaults and validation hints.
- **Tamper-prone approvals**: `form_record_signoff` binds approver, decision, timestamp, and payload SHA-256 so downstream plugins block modified payloads.

## Key Capabilities (3 Tools)

1. `form_render_schema` (R0 read-only): Renders parameter schemas into readable form cards.
2. `form_preview_diff` (R0 read-only): Generates item-by-item before/after diff previews.
3. `form_record_signoff` (R1 local write): Records human approve/reject decisions with payload SHA-256 and returns an auditable signoff token.

## Privacy & Security Boundaries

- **Execution isolation (`Plugin Local-Only`)**: Form rendering, diffing, and signoff ledgers run strictly offline with zero external SaaS dependencies.
- **No model self-signoff**: Signoff requires explicit human confirmation; intended for local desktop HITL workflows rather than enterprise IAM replacement.
- **End-to-end data boundary (`Egress: Unknown (Host-Managed)`)**: Form schemas and diff summaries enter the host LLM context according to the host endpoint.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-hitl-form
```
