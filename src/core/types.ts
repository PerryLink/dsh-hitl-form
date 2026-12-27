/**
 * Frozen v1 TypeScript contract for `dsh-hitl-form` (P28).
 * Consumes a standard JSON Schema 2020-12 + MCP-UI interaction subset so any DSH plugin
 * can request structured parameter forms, pre-write unified diffs, or batch checklists,
 * with automatic headless CLI degradation when no Web UI is attached.
 */

export interface SelfHealingErrorPayload {
  code: string
  message: string
  retryable: boolean
  nextStep: string
}

export class HitlFormError extends Error {
  readonly code: string
  readonly retryable: boolean
  readonly nextStep: string

  constructor(code: string, message: string, options?: { retryable?: boolean; nextStep?: string }) {
    super(message)
    this.name = 'HitlFormError'
    this.code = code
    this.retryable = options?.retryable ?? false
    this.nextStep = options?.nextStep ?? 'Verify the JSON Schema or payload and retry.'
  }

  toPayload(): SelfHealingErrorPayload {
    return {
      code: this.code,
      message: this.message,
      retryable: this.retryable,
      nextStep: this.nextStep,
    }
  }
}

export interface JsonSchemaProperty {
  type: 'string' | 'number' | 'integer' | 'boolean' | 'array'
  title?: string
  description?: string
  enum?: Array<string | number | boolean>
  default?: unknown
  minimum?: number
  maximum?: number
  minLength?: number
  maxLength?: number
  pattern?: string
  items?: { type: 'string' | 'number' | 'boolean'; enum?: Array<string | number | boolean> }
}

export interface JsonSchemaObject {
  $schema?: string
  type: 'object'
  title?: string
  description?: string
  required?: string[]
  properties: Record<string, JsonSchemaProperty>
}

export interface FormRenderInput {
  formId?: string
  title: string
  description?: string
  schema: JsonSchemaObject
  initialValues?: Record<string, unknown>
  riskLevel?: 'low' | 'medium' | 'high'
  headless?: boolean
}

export interface FormFieldDescriptor {
  name: string
  label: string
  type: JsonSchemaProperty['type']
  widget: 'text' | 'select' | 'number' | 'checkbox' | 'multiselect'
  required: boolean
  description?: string
  options?: Array<string | number | boolean>
  defaultValue?: unknown
}

export interface FormValidationIssue {
  field: string
  message: string
}

export interface FormRenderResult {
  formId: string
  protocol: 'mcp-ui/1.0-subset'
  mode: 'interactive' | 'headless-fallback'
  title: string
  riskLevel: 'low' | 'medium' | 'high'
  fields: FormFieldDescriptor[]
  initialValidation: { valid: boolean; issues: FormValidationIssue[] }
  payloadSha256: string
  headlessSummary: string
}

export interface DiffPreviewInput {
  targetLabel: string
  beforeText: string
  afterText: string
  contextLines?: number
  maxOutputBytes?: number
}

export interface DiffPreviewResult {
  diffId: string
  targetLabel: string
  changed: boolean
  addedLines: number
  removedLines: number
  truncated: boolean
  beforeSha256: string
  afterSha256: string
  unifiedDiff: string
}

export interface SignoffInput {
  referenceId: string
  actionType: 'form_submit' | 'diff_approve' | 'batch_approve'
  decision: 'approved' | 'rejected' | 'modified'
  actor: string
  payloadSha256: string
  comment?: string
  approvedValues?: Record<string, unknown>
}

export interface SignoffRecord {
  signoffId: string
  referenceId: string
  actionType: SignoffInput['actionType']
  decision: SignoffInput['decision']
  actor: string
  payloadSha256: string
  comment?: string
  approvedValues?: Record<string, unknown>
  recordedAt: string
  recordSha256: string
}

export interface PerrylinkHitlFormService {
  readonly contractVersion: 1
  renderSchema(input: FormRenderInput): FormRenderResult
  validateValues(schema: JsonSchemaObject, values: Record<string, unknown>): { valid: boolean; issues: FormValidationIssue[] }
  previewDiff(input: DiffPreviewInput): DiffPreviewResult
  recordSignoff(input: SignoffInput): Promise<{ record: SignoffRecord; deduplicated: boolean }>
}
