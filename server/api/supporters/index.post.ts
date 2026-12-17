import { randomUUID } from 'uncrypto'
import { requireClient } from '../../utils/turnstile'
import { isValidTier, normalizeText } from '../../utils/supporters'

const RATE_LIMIT_PER_HOUR = 5

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { displayName, message, tier, turnstileToken, _hp } = body ?? {}

  if (_hp) {
    return {
      ok: true,
      id: randomUUID(),
      message: 'Cảm ơn bạn đã gửi thông tin. Admin sẽ đối chiếu và ghi danh lên Bảng Tri Ân sớm nhất.',
    }
  }

  const { ip } = await requireClient(event, turnstileToken)

  const cleanName = normalizeText(displayName)
  const cleanMessage = normalizeText(message)
  const cleanTier = isValidTier(tier) ? tier : 'coffee'

  if (!cleanName || cleanName.length > 80) {
    throw createError({ statusCode: 400, statusMessage: 'Vui lòng nhập tên hiển thị (tối đa 80 ký tự)' })
  }
  if (cleanMessage.length > 240) {
    throw createError({ statusCode: 400, statusMessage: 'Lời nhắn tối đa 240 ký tự' })
  }

  const db = event.context.cloudflare?.env?.DB
  if (!db) {
    throw createError({ statusCode: 503, statusMessage: 'Database unavailable' })
  }

  const recentCount = (await db
    .prepare(
      `SELECT COUNT(*) as c FROM supporters WHERE ip = ? AND created_at > datetime('now', '-1 hour')`,
    )
    .bind(ip)
    .first()) as { c: number } | null

  if ((recentCount?.c ?? 0) >= RATE_LIMIT_PER_HOUR) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Bạn đã gửi quá nhiều lần. Vui lòng thử lại sau 1 giờ.',
    })
  }

  const id = randomUUID()
  const supportedAt = new Date().toISOString().slice(0, 10)

  try {
    await db
      .prepare(
        `INSERT INTO supporters (id, display_name, message, amount_vnd, show_amount, tier, status, ip, supported_at)
         VALUES (?, ?, ?, NULL, 0, ?, 'pending', ?, ?)`,
      )
      .bind(id, cleanName, cleanMessage, cleanTier, ip, supportedAt)
      .run()
  } catch (err) {
    console.error('[supporters.post] DB error:', err)
    throw createError({ statusCode: 500, statusMessage: 'Không thể lưu thông tin ghi danh' })
  }

  return {
    ok: true,
    id,
    message: 'Cảm ơn bạn đã đồng hành! Thông tin đã được ghi nhận và sẽ hiển thị trên Bảng Tri Ân sau khi đối chiếu.',
  }
})
