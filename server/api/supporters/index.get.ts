import { isMissingTableError } from '../../utils/supporters'

export default defineEventHandler(async (event) => {
  const db = event.context.cloudflare?.env?.DB
  if (!db) {
    return { ok: true, supporters: [], total: 0 }
  }

  const query = getQuery(event)
  const limit = Math.min(Math.max(Number(query.limit) || 50, 1), 100)

  try {
    const [rowsRes, countRes] = await Promise.all([
      db.prepare(`
        SELECT
          id,
          display_name,
          message,
          CASE WHEN show_amount = 1 THEN amount_vnd ELSE NULL END AS amount_vnd,
          tier,
          supported_at
        FROM supporters
        WHERE status = 'approved'
        ORDER BY supported_at DESC, created_at DESC
        LIMIT ?
      `).bind(limit).all(),
      db.prepare(`
        SELECT COUNT(*) as total FROM supporters WHERE status = 'approved'
      `).first(),
    ])

    const total = (countRes as { total: number } | null)?.total ?? 0
    return {
      ok: true,
      supporters: rowsRes.results ?? [],
      total,
    }
  } catch (err) {
    if (isMissingTableError(err)) {
      return { ok: true, supporters: [], total: 0 }
    }
    console.error('[supporters.get] DB error:', err)
    throw createError({ statusCode: 500, statusMessage: 'Failed to load supporters' })
  }
})
