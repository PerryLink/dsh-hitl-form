import path from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import { HitlFormService } from '../core/engine.js'
import { createTools } from './tools.js'

export const name = 'dsh-hitl-form'
export const inject = ['tools']

export * from '../core/types.js'
export { HitlFormService, validateSchemaValues } from '../core/engine.js'

export async function apply(ctx: Context): Promise<void> {
  const baseDir =
    process.env.DSH_HITL_FORM_HOME ??
    path.join(process.env.DSH_HOME ?? process.cwd(), 'storages', 'dsh-hitl-form')

  const fiber = (ctx as { fiber?: { isDisposed?: boolean; uid?: number | null; signal?: AbortSignal } }).fiber
  if (fiber?.isDisposed || fiber?.signal?.aborted || fiber?.uid === null) return

  const service = new HitlFormService(baseDir)
  const host = ctx as unknown as {
    provide?: (key: string, value: unknown) => void
    tools?: { register: (tool: unknown) => (() => void) | void }
    effect?: (callback: () => (() => void) | void, label?: string) => void
  }

  if (typeof host.provide === 'function') {
    host.provide('perrylinkHitlForm', service)
  }

  const registerTools = () => {
    const disposers = createTools({ service, fiberSignal: fiber?.signal }).map((tool) => host.tools?.register(tool))
    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        const dispose = disposers[i]
        if (typeof dispose === 'function') dispose()
      }
    }
  }

  if (typeof host.effect === 'function') host.effect(registerTools, 'dsh-hitl-form: tools')
  else registerTools()
}
