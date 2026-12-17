import { randomUUID } from 'uncrypto'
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

  const db = event.context.cloudflare?.env?.DB
  if (!db) throw createError({ statusCode: 503, statusMessage: 'Database unavailable' })

  const body = await readBody(event)
  const displayName = normalizeText(body?.display_name)
  const message = normalizeText(body?.message)
  const amountVnd = parseAmountVnd(body?.amount_vnd)
  const showAmount = body?.show_amount ? 1 : 0
  const tier = isValidTier(body?.tier) ? body.tier : 'coffee'
  const status = isValidStatus(body?.status) ? body.status : 'approved'
  const supportedAt = parseSupportedDate(body?.supported_at)

  if (!displayName || displayName.length > 80) {
    throw createError({ statusCode: 400, statusMessage: 'Display name is required (max 80 characters)' })
  }
  if (message.length > 240) {
    throw createError({ statusCode: 400, statusMessage: 'Message must be 240 characters or fewer' })
  }

  const id = randomUUID()

  await db
    .prepare(
      `INSERT INTO supporters (id, display_name, message, amount_vnd, show_amount, tier, status, ip, supported_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?)`,
    )
    .bind(id, displayName, message, amountVnd, showAmount, tier, status, supportedAt)
    .run()

  const created = await db.prepare(`SELECT * FROM supporters WHERE id = ?`).bind(id).first()

  return { ok: true, supporter: created }
})
