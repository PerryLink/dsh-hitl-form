import { createHash, randomBytes } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  HitlFormError,
  type DiffPreviewInput,
  type DiffPreviewResult,
  type FormFieldDescriptor,
  type FormRenderInput,
  type FormRenderResult,
  type FormValidationIssue,
  type JsonSchemaObject,
  type JsonSchemaProperty,
  type PerrylinkHitlFormService,
  type SignoffInput,
  type SignoffRecord,
} from './types.js'

const MAX_DIFF_BYTES_DEFAULT = 5500

function sha256Text(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex')
}

function stableJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map((v) => stableJson(v)).join(',')}]`
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableJson(v)}`).join(',')}}`
}

async function atomicWriteFile(targetPath: string, content: string): Promise<void> {
  await mkdir(path.dirname(targetPath), { recursive: true })
  const tmpPath = `${targetPath}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`
  await writeFile(tmpPath, content, 'utf8')
  await rename(tmpPath, targetPath)
}

function widgetFor(prop: JsonSchemaProperty): FormFieldDescriptor['widget'] {
  if (prop.type === 'boolean') return 'checkbox'
  if (prop.type === 'array') return 'multiselect'
  if (prop.enum && prop.enum.length > 0) return 'select'
  if (prop.type === 'number' || prop.type === 'integer') return 'number'
  return 'text'
}

export function validateSchemaValues(
  schema: JsonSchemaObject,
  values: Record<string, unknown>,
): { valid: boolean; issues: FormValidationIssue[] } {
  const issues: FormValidationIssue[] = []
  const required = new Set(schema.required ?? [])

  for (const field of required) {
    const val = values[field]
    if (val === undefined || val === null || val === '') {
      issues.push({ field, message: `Required field "${field}" is missing.` })
    }
  }

  for (const [field, prop] of Object.entries(schema.properties)) {
    const val = values[field]
    if (val === undefined || val === null) continue
    if (prop.type === 'string') {
      if (typeof val !== 'string') {
        issues.push({ field, message: `Expected string for "${field}".` })
        continue
      }
      if (prop.minLength !== undefined && val.length < prop.minLength) {
        issues.push({ field, message: `"${field}" must be at least ${prop.minLength} characters.` })
      }
      if (prop.maxLength !== undefined && val.length > prop.maxLength) {
        issues.push({ field, message: `"${field}" must be at most ${prop.maxLength} characters.` })
      }
      if (prop.pattern) {
        const re = new RegExp(prop.pattern)
        if (!re.test(val)) {
          issues.push({ field, message: `"${field}" does not match pattern ${prop.pattern}.` })
        }
      }
    } else if (prop.type === 'number' || prop.type === 'integer') {
      if (typeof val !== 'number' || !Number.isFinite(val)) {
        issues.push({ field, message: `Expected finite number for "${field}".` })
        continue
      }
      if (prop.type === 'integer' && !Number.isInteger(val)) {
        issues.push({ field, message: `Expected integer for "${field}".` })
      }
      if (prop.minimum !== undefined && val < prop.minimum) {
        issues.push({ field, message: `"${field}" must be >= ${prop.minimum}.` })
      }
      if (prop.maximum !== undefined && val > prop.maximum) {
        issues.push({ field, message: `"${field}" must be <= ${prop.maximum}.` })
      }
    } else if (prop.type === 'boolean') {
      if (typeof val !== 'boolean') {
        issues.push({ field, message: `Expected boolean for "${field}".` })
      }
    } else if (prop.type === 'array') {
      if (!Array.isArray(val)) {
        issues.push({ field, message: `Expected array for "${field}".` })
      } else if (prop.items?.enum) {
        for (const item of val) {
          if (!prop.items.enum.includes(item as string | number | boolean)) {
            issues.push({ field, message: `Invalid array option "${String(item)}" in "${field}".` })
          }
        }
      }
    }
    if (prop.enum && prop.enum.length > 0 && !prop.enum.includes(val as string | number | boolean)) {
      issues.push({ field, message: `"${field}" must be one of [${prop.enum.join(', ')}].` })
    }
  }

  return { valid: issues.length === 0, issues }
}

type DiffOp = { type: ' ' | '-' | '+'; line: string }

function computeLineDiff(beforeLines: string[], afterLines: string[]): DiffOp[] {
  // Trim common prefix/suffix first to keep DP fast on large documents.
  let start = 0
  while (start < beforeLines.length && start < afterLines.length && beforeLines[start] === afterLines[start]) {
    start += 1
  }
  let endBefore = beforeLines.length - 1
  let endAfter = afterLines.length - 1
  while (endBefore >= start && endAfter >= start && beforeLines[endBefore] === afterLines[endAfter]) {
    endBefore -= 1
    endAfter -= 1
  }

  const ops: DiffOp[] = []
  for (let i = 0; i < start; i += 1) ops.push({ type: ' ', line: beforeLines[i] })

  const midBefore = beforeLines.slice(start, endBefore + 1)
  const midAfter = afterLines.slice(start, endAfter + 1)
  const m = midBefore.length
  const n = midAfter.length

  if (m * n <= 40000) {
    const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0))
    for (let i = m - 1; i >= 0; i -= 1) {
      for (let j = n - 1; j >= 0; j -= 1) {
        if (midBefore[i] === midAfter[j]) dp[i][j] = dp[i + 1][j + 1] + 1
        else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1])
      }
    }
    let i = 0
    let j = 0
    while (i < m && j < n) {
      if (midBefore[i] === midAfter[j]) {
        ops.push({ type: ' ', line: midBefore[i] })
        i += 1
        j += 1
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        ops.push({ type: '-', line: midBefore[i] })
        i += 1
      } else {
        ops.push({ type: '+', line: midAfter[j] })
        j += 1
      }
    }
    while (i < m) {
      ops.push({ type: '-', line: midBefore[i] })
      i += 1
    }
    while (j < n) {
      ops.push({ type: '+', line: midAfter[j] })
      j += 1
    }
  } else {
    // Fallback for huge diffs: emit replaced block linearly without O(m*n) memory blowup.
    for (const line of midBefore) ops.push({ type: '-', line })
    for (const line of midAfter) ops.push({ type: '+', line })
  }

  for (let i = endBefore + 1; i < beforeLines.length; i += 1) {
    ops.push({ type: ' ', line: beforeLines[i] })
  }
  return ops
}

export class HitlFormService implements PerrylinkHitlFormService {
  readonly contractVersion = 1 as const
  private readonly ledgerPath: string
  private writeQueue: Promise<unknown> = Promise.resolve()

  constructor(baseDir: string) {
    this.ledgerPath = path.join(path.resolve(baseDir), 'signoffs.json')
  }

  private enqueue<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.writeQueue.then(fn, fn)
    this.writeQueue = next.then(
      () => undefined,
      () => undefined,
    )
    return next
  }

  validateValues(schema: JsonSchemaObject, values: Record<string, unknown>) {
    return validateSchemaValues(schema, values)
  }

  renderSchema(input: FormRenderInput): FormRenderResult {
    if (!input.schema || input.schema.type !== 'object' || !input.schema.properties) {
      throw new HitlFormError(
        'E_HITL_INVALID_SCHEMA',
        'schema must be a JSON Schema object with a properties map.',
        {
          retryable: false,
          nextStep: 'Provide { type: "object", properties: { ... }, required: [...] }.',
        },
      )
    }

    const requiredSet = new Set(input.schema.required ?? [])
    const fields: FormFieldDescriptor[] = Object.entries(input.schema.properties).map(([name, prop]) => ({
      name,
      label: prop.title ?? name,
      type: prop.type,
      widget: widgetFor(prop),
      required: requiredSet.has(name),
      ...(prop.description ? { description: prop.description } : {}),
      ...(prop.enum ? { options: prop.enum } : prop.items?.enum ? { options: prop.items.enum } : {}),
      ...(input.initialValues?.[name] !== undefined
        ? { defaultValue: input.initialValues[name] }
        : prop.default !== undefined
          ? { defaultValue: prop.default }
          : {}),
    }))

    const mergedDefaults: Record<string, unknown> = {}
    for (const field of fields) {
      if (field.defaultValue !== undefined) mergedDefaults[field.name] = field.defaultValue
    }
    const initialValidation = validateSchemaValues(input.schema, mergedDefaults)
    const payloadSha256 = sha256Text(stableJson({ title: input.title, schema: input.schema, initialValues: mergedDefaults }))
    const formId = input.formId?.trim() || `frm_${payloadSha256.slice(0, 12)}`
    const riskLevel = input.riskLevel ?? 'medium'
    const mode = input.headless ? 'headless-fallback' : 'interactive'

    const summaryLines = [
      `[${riskLevel.toUpperCase()}] ${input.title} (${formId})`,
      ...(input.description ? [input.description] : []),
      ...fields.map((f) => {
        const req = f.required ? '*' : ''
        const opts = f.options ? ` [${f.options.join('|')}]` : ''
        const def = f.defaultValue !== undefined ? ` = ${JSON.stringify(f.defaultValue)}` : ''
        return `- ${f.name}${req} (${f.widget})${opts}${def}`
      }),
    ]

    return {
      formId,
      protocol: 'mcp-ui/1.0-subset',
      mode,
      title: input.title,
      riskLevel,
      fields,
      initialValidation,
      payloadSha256,
      headlessSummary: summaryLines.join('\n'),
    }
  }

  previewDiff(input: DiffPreviewInput): DiffPreviewResult {
    const targetLabel = input.targetLabel.trim() || 'untitled'
    const beforeLines = input.beforeText.length === 0 ? [] : input.beforeText.split(/\r?\n/)
    const afterLines = input.afterText.length === 0 ? [] : input.afterText.split(/\r?\n/)
    const ops = computeLineDiff(beforeLines, afterLines)

    let addedLines = 0
    let removedLines = 0
    for (const op of ops) {
      if (op.type === '+') addedLines += 1
      else if (op.type === '-') removedLines += 1
    }

    const beforeSha256 = sha256Text(input.beforeText)
    const afterSha256 = sha256Text(input.afterText)
    const changed = beforeSha256 !== afterSha256
    const diffId = `dif_${sha256Text(`${targetLabel}\0${beforeSha256}\0${afterSha256}`).slice(0, 12)}`
    const contextLines = Math.max(0, Math.min(input.contextLines ?? 3, 10))
    const maxBytes = Math.max(512, Math.min(input.maxOutputBytes ?? MAX_DIFF_BYTES_DEFAULT, 7000))

    if (!changed) {
      return {
        diffId,
        targetLabel,
        changed: false,
        addedLines: 0,
        removedLines: 0,
        truncated: false,
        beforeSha256,
        afterSha256,
        unifiedDiff: `--- a/${targetLabel}\n+++ b/${targetLabel}\n(no changes)`,
      }
    }

    const keep = new Array<boolean>(ops.length).fill(false)
    for (let i = 0; i < ops.length; i += 1) {
      if (ops[i].type !== ' ') {
        for (let k = Math.max(0, i - contextLines); k <= Math.min(ops.length - 1, i + contextLines); k += 1) {
          keep[k] = true
        }
      }
    }

    const outLines: string[] = [`--- a/${targetLabel}`, `+++ b/${targetLabel}`]
    let inHunk = false
    for (let i = 0; i < ops.length; i += 1) {
      if (!keep[i]) {
        inHunk = false
        continue
      }
      if (!inHunk) {
        outLines.push('@@ ... @@')
        inHunk = true
      }
      outLines.push(`${ops[i].type}${ops[i].line}`)
    }

    let unifiedDiff = outLines.join('\n')
    let truncated = false
    if (Buffer.byteLength(unifiedDiff, 'utf8') > maxBytes) {
      truncated = true
      unifiedDiff =
        Buffer.from(unifiedDiff, 'utf8').subarray(0, maxBytes - 48).toString('utf8') +
        '\n... [diff truncated to stay within 8 KB context budget]'
    }

    return {
      diffId,
      targetLabel,
      changed,
      addedLines,
      removedLines,
      truncated,
      beforeSha256,
      afterSha256,
      unifiedDiff,
    }
  }

  async recordSignoff(input: SignoffInput): Promise<{ record: SignoffRecord; deduplicated: boolean }> {
    if (!input.referenceId?.trim() || !input.actor?.trim() || !/^[0-9a-f]{64}$/i.test(input.payloadSha256)) {
      throw new HitlFormError(
        'E_HITL_INVALID_SIGNOFF',
        'referenceId, actor, and a 64-char hex payloadSha256 are required.',
        {
          retryable: false,
          nextStep: 'Pass the referenceId and payloadSha256 returned by form_render_schema or form_preview_diff.',
        },
      )
    }

    const signoffKey = sha256Text(
      stableJson({
        referenceId: input.referenceId.trim(),
        actionType: input.actionType,
        decision: input.decision,
        actor: input.actor.trim(),
        payloadSha256: input.payloadSha256.toLowerCase(),
        approvedValues: input.approvedValues ?? null,
      }),
    )
    const signoffId = `sig_${signoffKey.slice(0, 16)}`

    return this.enqueue(async () => {
      let records: Record<string, SignoffRecord> = {}
      try {
        const raw = await readFile(this.ledgerPath, 'utf8')
        const parsed = JSON.parse(raw) as { schemaVersion?: number; records?: Record<string, SignoffRecord> }
        if (parsed.schemaVersion === 1 && parsed.records) records = parsed.records
      } catch {
        // Fresh ledger.
      }

      if (records[signoffId]) {
        return { record: records[signoffId], deduplicated: true }
      }

      const recordedAt = new Date().toISOString()
      const base = {
        signoffId,
        referenceId: input.referenceId.trim(),
        actionType: input.actionType,
        decision: input.decision,
        actor: input.actor.trim(),
        payloadSha256: input.payloadSha256.toLowerCase(),
        ...(input.comment?.trim() ? { comment: input.comment.trim() } : {}),
        ...(input.approvedValues ? { approvedValues: input.approvedValues } : {}),
        recordedAt,
      }
      const record: SignoffRecord = {
        ...base,
        recordSha256: sha256Text(stableJson(base)),
      }
      records[signoffId] = record
      await atomicWriteFile(this.ledgerPath, JSON.stringify({ schemaVersion: 1, records }, null, 2))
      return { record, deduplicated: false }
    })
  }
}
