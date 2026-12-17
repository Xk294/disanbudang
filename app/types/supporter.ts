export type SupporterTier = 'coffee' | 'server' | 'companion'
export type SupporterStatus = 'pending' | 'approved' | 'hidden'

export interface PublicSupporter {
  id: string
  display_name: string
  message: string
  amount_vnd: number | null
  tier: SupporterTier
  supported_at: string
}

export interface AdminSupporter {
  id: string
  display_name: string
  message: string
  amount_vnd: number | null
  show_amount: number
  tier: SupporterTier
  status: SupporterStatus
  ip: string | null
  supported_at: string
  created_at: string
  updated_at: string
}

export interface SupporterTierMeta {
  id: SupporterTier
  label: string
  icon: string
  badgeClass: string
}

export const SUPPORTER_TIERS: Record<SupporterTier, SupporterTierMeta> = {
  coffee: {
    id: 'coffee',
    label: 'Mời ly cà phê',
    icon: 'mdi:coffee-outline',
    badgeClass: 'bg-gold-500/15 text-gold-300 border-gold-500/30',
  },
  server: {
    id: 'server',
    label: 'Duy trì hạ tầng',
    icon: 'mdi:server-network',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  companion: {
    id: 'companion',
    label: 'Đồng hành dự án',
    icon: 'mdi:hand-heart-outline',
    badgeClass: 'bg-amber-500/15 text-amber-200 border-amber-400/40',
  },
}

export const SUPPORT_PAYMENT_INFO = {
  qrImage: '/images/support-vietqr.png',
  accountHolder: 'NGUYEN XUAN KIET',
  channelLabel: 'MoMo · VietQR / Napas 247',
  accountNumber: 'PSG2635114200000022',
  transferNote: 'HO TRO KY THUAT DISANBUDANG',
  disclaimer:
    'Khoản ủng hộ tự nguyện gửi trực tiếp cho cá nhân nhà phát triển (Nguyễn Xuân Kiệt) nhằm phụ chi phí tên miền, máy chủ và thời gian duy trì kỹ thuật website — không phải quỹ từ thiện, quỹ bảo tồn hay hoạt động gây quỹ công cộng.',
} as const
