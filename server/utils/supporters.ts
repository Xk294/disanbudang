export const VALID_SUPPORTER_TIERS = ['coffee', 'server', 'companion'] as const
export const VALID_SUPPORTER_STATUSES = ['pending', 'approved', 'hidden'] as const

export type ValidSupporterTier = (typeof VALID_SUPPORTER_TIERS)[number]
export type ValidSupporterStatus = (typeof VALID_SUPPORTER_STATUSES)[number]

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function normalizeText(value: unknown): string {
  return typeof value === 'string' ? value.normalize('NFC').trim() : ''
}

export function isValidTier(value: unknown): value is ValidSupporterTier {
  return typeof value === 'string' && (VALID_SUPPORTER_TIERS as readonly string[]).includes(value)
}

export function isValidStatus(value: unknown): value is ValidSupporterStatus {
  return typeof value === 'string' && (VALID_SUPPORTER_STATUSES as readonly string[]).includes(value)
}

export function parseSupportedDate(value: unknown): string {
  const raw = typeof value === 'string' ? value.trim() : ''
  if (DATE_RE.test(raw)) return raw
  return new Date().toISOString().slice(0, 10)
}

export function parseAmountVnd(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 0 || num > 1_000_000_000) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid amount_vnd' })
  }
  return num
}

export function isMissingTableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err)
  return msg.toLowerCase().includes('no such table')
}
