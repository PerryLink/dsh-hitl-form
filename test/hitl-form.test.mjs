import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { HitlFormService } from '../lib/core/engine.js'

test('HitlFormService: render schema, validate, unified diff & idempotent signoff', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'dsh-hitl-form-test-'))
  const service = new HitlFormService(dir)

  const schema = {
    type: 'object',
    title: '报销拼版确认',
    required: ['layout', 'budgetCap'],
    properties: {
      layout: { type: 'string', enum: ['2-up-landscape', '2-up-portrait', '4-up'], default: '2-up-portrait' },
      budgetCap: { type: 'number', minimum: 1, maximum: 50000 },
      includeWarnings: { type: 'boolean', default: true },
    },
  }

  const form = service.renderSchema({
    title: '报销打包前确认',
    schema,
    initialValues: { budgetCap: 1200 },
    riskLevel: 'high',
    headless: true,
  })
  assert.equal(form.protocol, 'mcp-ui/1.0-subset')
  assert.equal(form.mode, 'headless-fallback')
  assert.equal(form.initialValidation.valid, true)
  assert.equal(form.fields.length, 3)

  const invalid = service.validateValues(schema, { layout: '8-up', budgetCap: -10 })
  assert.equal(invalid.valid, false)
  assert.ok(invalid.issues.length >= 2)

  const diff = service.previewDiff({
    targetLabel: 'reimburse.csv',
    beforeText: 'id,amount\nINV-01,100.00\nINV-02,50.00',
    afterText: 'id,amount\nINV-01,100.00\nINV-02,65.00\nINV-03,20.00',
  })
  assert.equal(diff.changed, true)
  assert.equal(diff.addedLines, 2)
  assert.equal(diff.removedLines, 1)
  assert.match(diff.unifiedDiff, /\+INV-03,20\.00/)

  const s1 = await service.recordSignoff({
    referenceId: diff.diffId,
    actionType: 'diff_approve',
    decision: 'approved',
    actor: 'user:alice',
    payloadSha256: diff.afterSha256,
    comment: '核对无误',
  })
  assert.equal(s1.deduplicated, false)
  assert.match(s1.record.signoffId, /^sig_[0-9a-f]{16}$/)

  const s2 = await service.recordSignoff({
    referenceId: diff.diffId,
    actionType: 'diff_approve',
    decision: 'approved',
    actor: 'user:alice',
    payloadSha256: diff.afterSha256,
  })
  assert.equal(s2.deduplicated, true)
  assert.equal(s2.record.signoffId, s1.record.signoffId)
})
