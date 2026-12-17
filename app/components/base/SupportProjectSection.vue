<template>
  <section
    :id="sectionId"
    class="py-20 lg:py-28 bg-charcoal-900 border-t border-charcoal-800/70 relative overflow-hidden"
  >
    <div class="container-heritage relative z-10">
      <!-- Header -->
      <div class="max-w-3xl mb-12 lg:mb-14">
        <div class="flex items-center gap-3 mb-4">
          <span class="w-8 h-px bg-gold-400" />
          <span class="text-gold-400 text-[10px] uppercase tracking-[0.28em] font-bold">
            Đồng Hành Kỹ Thuật · Duy Trì Website
          </span>
        </div>
        <h2 class="font-heading font-bold text-ivory text-3xl sm:text-4xl lg:text-5xl leading-tight mb-4">
          Hỗ Trợ Nhà Phát Triển &amp; <span class="text-gradient-gold">Bảng Tri Ân</span>
        </h2>
        <p class="text-charcoal-300 text-sm sm:text-base leading-relaxed">
          Di Sản Bù Đăng là dự án số hóa độc lập do cá nhân tự xây dựng và mở miễn phí cho học sinh, nhà nghiên cứu và cộng đồng. Nếu thấy nội dung hữu ích, bạn có thể đóng góp tư liệu địa phương hoặc mời tác giả một ly cà phê để phụ chi phí tên miền, hạ tầng lưu trữ và thời gian bảo trì kỹ thuật.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <!-- Left: Clean extracted VietQR + Self-registration form -->
        <div class="lg:col-span-5 space-y-4">
          <SupportQrCard />

          <!-- Optional self-submit trigger to get listed on the Thank-You Board -->
          <div class="rounded-2xl border border-charcoal-800 bg-charcoal-950/60 p-4">
            <button
              type="button"
              class="w-full flex items-center justify-between gap-2 text-left text-xs font-semibold text-gold-300 hover:text-gold-200 transition-colors cursor-pointer"
              @click="toggleClaimForm"
            >
              <span class="inline-flex items-center gap-2">
                <Icon name="mdi:feather" class="w-4 h-4 text-gold-400 shrink-0" />
                <span>Đã chuyển khoản? Gửi tên hiển thị lên Bảng Tri Ân</span>
              </span>
              <Icon
                :name="showClaimForm ? 'mdi:chevron-up' : 'mdi:chevron-down'"
                class="w-4 h-4 shrink-0"
              />
            </button>

            <form v-if="showClaimForm" class="mt-4 pt-4 border-t border-charcoal-800/80 space-y-3" @submit.prevent="submitClaim">
              <div class="sr-only" aria-hidden="true">
                <label for="supporter-hp">Website</label>
                <input id="supporter-hp" v-model="claimForm._hp" type="text" tabindex="-1" autocomplete="off" />
              </div>

              <div>
                <label class="block text-[11px] font-medium text-charcoal-300 mb-1" for="supporter-name">
                  Tên / Biệt danh muốn ghi danh *
                </label>
                <input
                  id="supporter-name"
                  v-model="claimForm.displayName"
                  type="text"
                  required
                  maxlength="80"
                  placeholder="VD: Minh Anh (hoặc ẩn danh: Người yêu di sản)"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-charcoal-900 border border-charcoal-800 text-ivory text-xs placeholder-charcoal-500 focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label class="block text-[11px] font-medium text-charcoal-300 mb-1" for="supporter-tier">
                  Mục đích hỗ trợ
                </label>
                <select
                  id="supporter-tier"
                  v-model="claimForm.tier"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-charcoal-900 border border-charcoal-800 text-ivory text-xs focus:outline-none focus:border-gold-500"
                >
                  <option v-for="t in tierOptions" :key="t.id" :value="t.id">{{ t.label }}</option>
                </select>
              </div>

              <div>
                <label class="block text-[11px] font-medium text-charcoal-300 mb-1" for="supporter-msg">
                  Lời nhắn gửi dự án (tuỳ chọn)
                </label>
                <textarea
                  id="supporter-msg"
                  v-model="claimForm.message"
                  rows="2"
                  maxlength="240"
                  placeholder="Gửi vài lời động viên tác giả..."
                  class="w-full px-3.5 py-2.5 rounded-xl bg-charcoal-900 border border-charcoal-800 text-ivory text-xs placeholder-charcoal-500 focus:outline-none focus:border-gold-500 resize-none"
                />
              </div>

              <div v-if="turnstileSiteKey" ref="turnstileEl" class="pt-1" />

              <p v-if="claimError" class="text-xs text-danger-400 flex items-center gap-1.5">
                <Icon name="mdi:alert-circle-outline" class="w-4 h-4 shrink-0" />
                <span>{{ claimError }}</span>
              </p>
              <p v-if="claimSuccess" class="text-xs text-success-400 flex items-center gap-1.5">
                <Icon name="mdi:check-circle-outline" class="w-4 h-4 shrink-0" />
                <span>{{ claimSuccess }}</span>
              </p>

              <button
                type="submit"
                :disabled="submitting"
                class="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 disabled:opacity-60 text-charcoal-950 font-semibold text-xs transition-colors cursor-pointer"
              >
                <Icon v-if="submitting" name="mdi:loading" class="w-4 h-4 animate-spin" />
                <Icon v-else name="mdi:send-outline" class="w-4 h-4" />
                <span>{{ submitting ? 'Đang gửi...' : 'Gửi thông tin ghi danh' }}</span>
              </button>
            </form>
          </div>
        </div>

        <!-- Right: Hall of Thanks (Bảng Tri Ân) -->
        <div class="lg:col-span-7 rounded-2xl border border-charcoal-800/90 bg-charcoal-950/75 p-5 sm:p-7 space-y-6">
          <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-charcoal-800/80">
            <div>
              <div class="flex items-center gap-2.5">
                <Icon name="mdi:seal-variant" class="w-5 h-5 text-gold-400" />
                <h3 class="font-heading font-bold text-ivory text-xl sm:text-2xl">
                  Bảng Tri Ân
                </h3>
                <span
                  v-if="totalSupporters > 0"
                  class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gold-500/15 border border-gold-500/30 text-gold-300 tabular-nums"
                >
                  {{ totalSupporters }} lượt đồng hành
                </span>
              </div>
              <p class="text-xs text-charcoal-400 mt-1">
                Ghi nhận tấm lòng của những người bạn đã tiếp sức duy trì hạ tầng cho Di Sản Bù Đăng.
              </p>
            </div>

            <NuxtLink
              to="/contribute"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-charcoal-700 hover:border-gold-500/40 bg-charcoal-900 text-xs text-charcoal-300 hover:text-gold-300 transition-colors"
            >
              <Icon name="mdi:book-plus-outline" class="w-3.5 h-3.5 text-gold-400" />
              <span>Đóng góp tư liệu di sản</span>
            </NuxtLink>
          </div>

          <!-- Loading skeleton -->
          <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              v-for="n in 4"
              :key="n"
              class="rounded-xl border border-charcoal-800/80 bg-charcoal-900/50 p-4 space-y-2.5 animate-pulse"
            >
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-full bg-charcoal-800" />
                <div class="space-y-1.5 flex-1">
                  <div class="h-3.5 w-2/3 rounded bg-charcoal-800" />
                  <div class="h-2.5 w-1/3 rounded bg-charcoal-800" />
                </div>
              </div>
              <div class="h-3 w-full rounded bg-charcoal-800" />
            </div>
          </div>

          <!-- Empty state (honest, never fabricated) -->
          <div
            v-else-if="supporters.length === 0"
            class="py-12 px-6 text-center rounded-xl border border-dashed border-charcoal-800 bg-charcoal-900/30"
          >
            <div class="w-12 h-12 rounded-2xl bg-gold-500/10 border border-gold-500/25 flex items-center justify-center mx-auto mb-3 text-gold-400">
              <Icon name="mdi:coffee-outline" class="w-6 h-6" />
            </div>
            <p class="font-heading font-semibold text-ivory text-base mb-1.5">
              Bảng Tri Ân đang mở đón những người bạn đầu tiên
            </p>
            <p class="text-xs text-charcoal-400 max-w-md mx-auto leading-relaxed">
              Mỗi lời nhắn và sự đồng hành kỹ thuật sau khi được đối chiếu sẽ xuất hiện trang trọng tại đây. Bạn cũng có thể đồng hành miễn phí bằng cách gửi tư liệu, ảnh xưa hoặc chia sẻ website tới bạn bè.
            </p>
          </div>

          <!-- Supporters grid -->
          <div v-else class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <article
                v-for="person in visibleSupporters"
                :key="person.id"
                class="rounded-xl border border-charcoal-800/90 hover:border-gold-500/30 bg-charcoal-900/60 p-4 flex flex-col gap-3 transition-colors"
              >
                <div class="flex items-start justify-between gap-2.5">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <div class="w-9 h-9 rounded-full bg-gold-500/15 border border-gold-500/30 flex items-center justify-center font-heading font-bold text-sm text-gold-300 shrink-0">
                      {{ getInitial(person.display_name) }}
                    </div>
                    <div class="min-w-0">
                      <h4 class="font-semibold text-sm text-ivory truncate">
                        {{ person.display_name }}
                      </h4>
                      <time class="text-[11px] text-charcoal-400 tabular-nums" :datetime="person.supported_at">
                        {{ formatDate(person.supported_at) }}
                      </time>
                    </div>
                  </div>

                  <span
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border shrink-0"
                    :class="tierMeta(person.tier).badgeClass"
                  >
                    <Icon :name="tierMeta(person.tier).icon" class="w-3 h-3" />
                    <span>{{ tierMeta(person.tier).label }}</span>
                  </span>
                </div>

                <p v-if="person.message" class="font-accent italic text-sm text-charcoal-300 leading-relaxed">
                  "{{ person.message }}"
                </p>

                <div
                  v-if="person.amount_vnd !== null && person.amount_vnd > 0"
                  class="pt-2 border-t border-charcoal-800/70 flex items-center justify-between text-[11px] text-charcoal-400"
                >
                  <span>Mức hỗ trợ</span>
                  <span class="font-semibold text-gold-300 tabular-nums">{{ formatVnd(person.amount_vnd) }}</span>
                </div>
              </article>
            </div>

            <div v-if="supporters.length > initialVisibleCount" class="pt-2 text-center">
              <button
                type="button"
                class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gold-500/30 hover:border-gold-400 bg-charcoal-900 text-xs font-medium text-gold-300 hover:text-gold-200 transition-colors cursor-pointer"
                @click="showAll = !showAll"
              >
                <span>{{ showAll ? 'Thu gọn danh sách' : `Xem toàn bộ ${supporters.length} người đồng hành` }}</span>
                <Icon :name="showAll ? 'mdi:chevron-up' : 'mdi:chevron-down'" class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { SUPPORTER_TIERS, type PublicSupporter, type SupporterTier } from '~/types/supporter'

const props = withDefaults(defineProps<{
  sectionId?: string
  initialVisibleCount?: number
}>(), {
  sectionId: 'dong-hanh',
  initialVisibleCount: 6,
})

const config = useRuntimeConfig()
const turnstileSiteKey = computed(() => config.public.turnstileSiteKey || '')

const { data, pending } = useFetch<{
  ok: boolean
  supporters: PublicSupporter[]
  total: number
}>('/api/supporters', {
  default: () => ({ ok: true, supporters: [], total: 0 }),
})

const supporters = computed(() => data.value?.supporters ?? [])
const totalSupporters = computed(() => data.value?.total ?? supporters.value.length)
const showAll = ref(false)

const visibleSupporters = computed(() =>
  showAll.value ? supporters.value : supporters.value.slice(0, props.initialVisibleCount),
)

const tierOptions = Object.values(SUPPORTER_TIERS)

function tierMeta(tier: SupporterTier) {
  return SUPPORTER_TIERS[tier] ?? SUPPORTER_TIERS.coffee
}

function getInitial(name: string): string {
  const first = [...name.trim()][0]
  return first ? first.toUpperCase() : 'D'
}

function formatDate(dateStr: string): string {
  const parts = dateStr.split('-')
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`
  return dateStr
}

function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')} đ`
}

// Self-submission form state
const showClaimForm = ref(false)
const submitting = ref(false)
const claimError = ref('')
const claimSuccess = ref('')
const claimForm = reactive({
  displayName: '',
  tier: 'coffee' as SupporterTier,
  message: '',
  _hp: '',
})

const turnstileEl = ref<HTMLElement | null>(null)
const turnstileToken = ref('')
const turnstileWidgetId = ref<string | null>(null)

function loadTurnstileScript() {
  if (!import.meta.client || !turnstileSiteKey.value) return
  if (window.turnstile) {
    renderTurnstile()
    return
  }
  const existing = document.querySelector<HTMLScriptElement>('script[src*="challenges.cloudflare.com/turnstile"]')
  if (existing) {
    existing.addEventListener('load', renderTurnstile, { once: true })
    return
  }
  const script = document.createElement('script')
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  script.defer = true
  script.onload = renderTurnstile
  document.head.appendChild(script)
}

function renderTurnstile() {
  if (!import.meta.client || !window.turnstile || !turnstileEl.value || !turnstileSiteKey.value) return
  if (turnstileWidgetId.value) return
  turnstileWidgetId.value = window.turnstile.render(turnstileEl.value, {
    sitekey: turnstileSiteKey.value,
    theme: 'dark',
    callback: (token: string) => {
      turnstileToken.value = token
    },
    'expired-callback': () => {
      turnstileToken.value = ''
    },
  })
}

function toggleClaimForm() {
  showClaimForm.value = !showClaimForm.value
  if (showClaimForm.value) {
    nextTick(() => loadTurnstileScript())
  }
}

async function submitClaim() {
  claimError.value = ''
  claimSuccess.value = ''

  if (!claimForm.displayName.trim()) {
    claimError.value = 'Vui lòng nhập tên hiển thị của bạn.'
    return
  }
  if (turnstileSiteKey.value && !turnstileToken.value) {
    claimError.value = 'Vui lòng hoàn tất xác minh bảo mật trước khi gửi.'
    return
  }

  submitting.value = true
  try {
    const res = await $fetch<{ ok: boolean; message: string }>('/api/supporters', {
      method: 'POST',
      body: {
        displayName: claimForm.displayName,
        tier: claimForm.tier,
        message: claimForm.message,
        _hp: claimForm._hp || undefined,
        turnstileToken: turnstileToken.value || undefined,
      },
    })
    claimSuccess.value = res.message
    claimForm.displayName = ''
    claimForm.message = ''
    if (window.turnstile && turnstileWidgetId.value) {
      window.turnstile.reset(turnstileWidgetId.value)
      turnstileToken.value = ''
    }
  } catch (err: unknown) {
    const e = err as { data?: { statusMessage?: string; message?: string } }
    claimError.value = e.data?.statusMessage || e.data?.message || 'Không thể gửi thông tin. Vui lòng thử lại.'
    if (window.turnstile && turnstileWidgetId.value) {
      window.turnstile.reset(turnstileWidgetId.value)
      turnstileToken.value = ''
    }
  } finally {
    submitting.value = false
  }
}

onUnmounted(() => {
  if (import.meta.client && window.turnstile && turnstileWidgetId.value) {
    window.turnstile.remove(turnstileWidgetId.value)
  }
})
</script>
