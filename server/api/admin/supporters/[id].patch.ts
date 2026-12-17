import { requireAdmin } from '../../../utils/auth'
import {
  isValidStatus,
  isValidTier,
  normalizeText,
  parseAmountVnd,
  parseSupportedDate,
} from '../../../utils/supporters'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing supporter id' })

  const db = event.context.cloudflare?.env?.DB
  if (!db) throw createError({ statusCode: 503, statusMessage: 'Database unavailable' })

  const existing = await db.prepare(`SELECT * FROM supporters WHERE id = ?`).bind(id).first()
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Supporter not found' })

  const body = await readBody(event)
  const sets: string[] = []
  const bindings: unknown[] = []

  if (body?.display_name !== undefined) {
    const clean = normalizeText(body.display_name)
    if (!clean || clean.length > 80) {
      throw createError({ statusCode: 400, statusMessage: 'Display name must be 1–80 characters' })
    }
    sets.push('display_name = ?')
    bindings.push(clean)
  }

  if (body?.message !== undefined) {
    const clean = normalizeText(body.message)
    if (clean.length > 240) {
      throw createError({ statusCode: 400, statusMessage: 'Message must be 240 characters or fewer' })
    }
    sets.push('message = ?')
    bindings.push(clean)
  }

  if (body?.amount_vnd !== undefined) {
    sets.push('amount_vnd = ?')
    bindings.push(parseAmountVnd(body.amount_vnd))
  }

  if (body?.show_amount !== undefined) {
    sets.push('show_amount = ?')
    bindings.push(body.show_amount ? 1 : 0)
  }

  if (body?.tier !== undefined) {
    if (!isValidTier(body.tier)) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid tier' })
    }
    sets.push('tier = ?')
    bindings.push(body.tier)
  }

  if (body?.status !== undefined) {
    if (!isValidStatus(body.status)) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid status' })
    }
    sets.push('status = ?')
    bindings.push(body.status)
  }

  if (body?.supported_at !== undefined) {
    sets.push('supported_at = ?')
    bindings.push(parseSupportedDate(body.supported_at))
  }

  if (sets.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'No fields to update' })
  }

  sets.push('updated_at = CURRENT_TIMESTAMP')

  await db
    .prepare(`UPDATE supporters SET ${sets.join(', ')} WHERE id = ?`)
    .bind(...bindings, id)
    .run()

  const updated = await db.prepare(`SELECT * FROM supporters WHERE id = ?`).bind(id).first()
  return { ok: true, supporter: updated }
})
