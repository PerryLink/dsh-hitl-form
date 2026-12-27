import { defineTool } from '@deepseek-ai/dsh-tools'
import { HitlFormError, type JsonSchemaObject, type PerrylinkHitlFormService } from '../core/types.js'

export interface HitlToolDeps {
  service: PerrylinkHitlFormService
  fiberSignal?: AbortSignal
}

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

function assertNotAborted(fiberSignal?: AbortSignal, execSignal?: AbortSignal): void {
  const signals = [fiberSignal, execSignal].filter((s): s is AbortSignal => Boolean(s))
  if (signals.length === 0) return
  const merged = signals.length === 1 ? signals[0] : AbortSignal.any(signals)
  if (merged.aborted) throw new Error('Operation cancelled')
}

function formatError(err: unknown): Error {
  if (err instanceof HitlFormError) return new Error(JSON.stringify(err.toPayload()))
  const message = err instanceof Error ? err.message : String(err)
  return new Error(
    JSON.stringify({
      code: 'E_HITL_INTERNAL',
      message,
      retryable: false,
      nextStep: 'Inspect the schema/diff inputs and retry.',
    }),
  )
}

export function createTools(deps: HitlToolDeps) {
  const formRenderSchema = defineTool({
    name: 'form_render_schema',
    isConcurrencySafe: () => true,
    description:
      'Compile a JSON Schema 2020-12 object into an MCP-UI subset form descriptor with deterministic validation and automatic headless CLI fallback summary.',
    parameters: {
      form_id: { type: 'string', description: 'Optional stable form identifier' },
      title: { type: 'string', required: true, description: 'Human-readable form title' },
      description: { type: 'string', description: 'Optional instructions shown to the user' },
      schema_json: { type: 'string', required: true, description: 'JSON string of a JSON Schema object ({ type: "object", properties: {...} })' },
      initial_values_json: { type: 'string', description: 'Optional JSON string of pre-filled values' },
      risk_level: { type: 'string', enum: ['low', 'medium', 'high'], description: 'Action risk badge (default medium)' },
      headless: { type: 'boolean', description: 'Force headless CLI fallback mode' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          form_id: { type: 'string', required: true },
          protocol: { type: 'string', required: true },
          mode: { type: 'string', required: true },
          risk_level: { type: 'string', required: true },
          field_count: { type: 'number', required: true },
          valid_initial: { type: 'boolean', required: true },
          payload_sha256: { type: 'string', required: true },
          headless_summary: { type: 'string', required: true },
        },
      },
      render: (_args, value) => text(value.headless_summary),
    },
    async execute(args, exec) {
      assertNotAborted(deps.fiberSignal, exec?.signal)
      try {
        const schema = JSON.parse(args.schema_json) as JsonSchemaObject
        const initialValues = args.initial_values_json
          ? (JSON.parse(args.initial_values_json) as Record<string, unknown>)
          : undefined
        const res = deps.service.renderSchema({
          formId: args.form_id,
          title: args.title,
          description: args.description,
          schema,
          initialValues,
          riskLevel: args.risk_level,
          headless: args.headless,
        })
        return {
          form_id: res.formId,
          protocol: res.protocol,
          mode: res.mode,
          risk_level: res.riskLevel,
          field_count: res.fields.length,
          valid_initial: res.initialValidation.valid,
          payload_sha256: res.payloadSha256,
          headless_summary: res.headlessSummary,
        }
      } catch (err) {
        throw formatError(err)
      }
    },
  })

  const formPreviewDiff = defineTool({
    name: 'form_preview_diff',
    isConcurrencySafe: () => true,
    description:
      'Generate a bounded unified diff preview and SHA-256 digests before any destructive or external write operation.',
    parameters: {
      target_label: { type: 'string', required: true, description: 'Logical file path or record label' },
      before_text: { type: 'string', required: true, description: 'Original content before write' },
      after_text: { type: 'string', required: true, description: 'Proposed content after write' },
      context_lines: { type: 'number', description: 'Unchanged context lines around hunks (0-10, default 3)' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          diff_id: { type: 'string', required: true },
          changed: { type: 'boolean', required: true },
          added_lines: { type: 'number', required: true },
          removed_lines: { type: 'number', required: true },
          truncated: { type: 'boolean', required: true },
          before_sha256: { type: 'string', required: true },
          after_sha256: { type: 'string', required: true },
          unified_diff: { type: 'string', required: true },
        },
      },
      render: (_args, value) =>
        text(
          `${value.diff_id} (+${value.added_lines}/-${value.removed_lines}${value.truncated ? ', truncated' : ''})\n${value.unified_diff}`,
        ),
    },
    async execute(args, exec) {
      assertNotAborted(deps.fiberSignal, exec?.signal)
      try {
        const res = deps.service.previewDiff({
          targetLabel: args.target_label,
          beforeText: args.before_text,
          afterText: args.after_text,
          contextLines: args.context_lines,
        })
        return {
          diff_id: res.diffId,
          changed: res.changed,
          added_lines: res.addedLines,
          removed_lines: res.removedLines,
          truncated: res.truncated,
          before_sha256: res.beforeSha256,
          after_sha256: res.afterSha256,
          unified_diff: res.unifiedDiff,
        }
      } catch (err) {
        throw formatError(err)
      }
    },
  })

  const formRecordSignoff = defineTool({
    name: 'form_record_signoff',
    isConcurrencySafe: () => false,
    description:
      'Persist an idempotent, tamper-evident human signoff audit record bound to a formId or diffId and payload SHA-256.',
    parameters: {
      reference_id: { type: 'string', required: true, description: 'form_id or diff_id being signed off' },
      action_type: { type: 'string', enum: ['form_submit', 'diff_approve', 'batch_approve'], required: true, description: 'Type of human approval' },
      decision: { type: 'string', enum: ['approved', 'rejected', 'modified'], required: true, description: 'User decision' },
      actor: { type: 'string', required: true, description: 'Approving user identifier' },
      payload_sha256: { type: 'string', required: true, description: '64-hex SHA-256 digest of the approved form/diff payload' },
      comment: { type: 'string', description: 'Optional approval note' },
      approved_values_json: { type: 'string', description: 'Optional JSON string of submitted values' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          signoff_id: { type: 'string', required: true },
          reference_id: { type: 'string', required: true },
          decision: { type: 'string', required: true },
          recorded_at: { type: 'string', required: true },
          record_sha256: { type: 'string', required: true },
          deduplicated: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) =>
        text(
          `Signoff ${value.signoff_id}: ${value.decision} for ${value.reference_id} at ${value.recorded_at}${value.deduplicated ? ' (existing)' : ''}`,
        ),
    },
    async execute(args, exec) {
      assertNotAborted(deps.fiberSignal, exec?.signal)
      try {
        const approvedValues = args.approved_values_json
          ? (JSON.parse(args.approved_values_json) as Record<string, unknown>)
          : undefined
        const { record, deduplicated } = await deps.service.recordSignoff({
          referenceId: args.reference_id,
          actionType: args.action_type,
          decision: args.decision,
          actor: args.actor,
          payloadSha256: args.payload_sha256,
          comment: args.comment,
          approvedValues,
        })
        return {
          signoff_id: record.signoffId,
          reference_id: record.referenceId,
          decision: record.decision,
          recorded_at: record.recordedAt,
          record_sha256: record.recordSha256,
          deduplicated,
        }
      } catch (err) {
        throw formatError(err)
      }
    },
  })

  return [formRenderSchema, formPreviewDiff, formRecordSignoff]
}
