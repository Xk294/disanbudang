import { requireAdmin } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing supporter id' })

  const db = event.context.cloudflare?.env?.DB
  if (!db) throw createError({ statusCode: 503, statusMessage: 'Database unavailable' })

  const res = await db.prepare(`DELETE FROM supporters WHERE id = ?`).bind(id).run()
  if ((res.meta?.changes ?? 0) === 0) {
    throw createError({ statusCode: 404, statusMessage: 'Supporter not found' })
  }

  return { ok: true, id }
})
