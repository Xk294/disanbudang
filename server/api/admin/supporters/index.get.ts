import { requireAdmin } from '../../../utils/auth'
import { isMissingTableError, isValidStatus } from '../../../utils/supporters'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const db = event.context.cloudflare?.env?.DB
  if (!db) throw createError({ statusCode: 503, statusMessage: 'Database unavailable' })

  const query = getQuery(event)
  const status = typeof query.status === 'string' ? query.status : 'all'
  const search = typeof query.search === 'string' ? query.search.trim() : ''
  const limit = Math.min(Math.max(Number(query.limit) || 100, 1), 200)
  const offset = Math.max(Number(query.offset) || 0, 0)

  const conditions: string[] = []
  const bindings: unknown[] = []

  if (status && status !== 'all') {
    if (!isValidStatus(status)) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid status filter' })
    }
    conditions.push('status = ?')
    bindings.push(status)
  }

  if (search) {
    conditions.push('(display_name LIKE ? OR message LIKE ?)')
    const pattern = `%${search}%`
    bindings.push(pattern, pattern)
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

  try {
    const [rowsRes, countsRes] = await Promise.all([
      db.prepare(`
        SELECT * FROM supporters
        ${whereClause}
        ORDER BY supported_at DESC, created_at DESC
        LIMIT ? OFFSET ?
      `).bind(...bindings, limit, offset).all(),
      db.prepare(`SELECT status, COUNT(*) as count FROM supporters GROUP BY status`).all(),
    ])

    const counts: Record<string, number> = { pending: 0, approved: 0, hidden: 0 }
    for (const row of (countsRes.results ?? [])) {
      const r = row as { status: string; count: number }
      counts[r.status] = r.count
    }

    return {
      ok: true,
      supporters: rowsRes.results ?? [],
      counts,
      total: Object.values(counts).reduce((a, b) => a + b, 0),
    }
  } catch (err) {
    if (isMissingTableError(err)) {
      return {
        ok: true,
        supporters: [],
        counts: { pending: 0, approved: 0, hidden: 0 },
        total: 0,
        needsMigration: true,
      }
    }
    console.error('[admin/supporters.get] DB error:', err)
    throw createError({ statusCode: 500, statusMessage: 'Failed to load supporters' })
  }
})
