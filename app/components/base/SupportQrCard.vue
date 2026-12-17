<template>
  <div class="rounded-2xl border border-gold-500/25 bg-charcoal-950/90 p-5 sm:p-6 shadow-xl space-y-5">
    <div class="flex flex-col items-center text-center">
      <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/25 text-gold-300 text-[11px] font-semibold uppercase tracking-wider mb-4">
        <Icon name="mdi:qrcode-scan" class="w-3.5 h-3.5" />
        <span>Quét VietQR · Hỗ Trợ Kỹ Thuật</span>
      </div>

      <div class="p-3 rounded-2xl bg-white shadow-warm-lg ring-1 ring-gold-500/20">
        <NuxtImg
          :src="SUPPORT_PAYMENT_INFO.qrImage"
          alt="Mã VietQR hỗ trợ kỹ thuật nhà phát triển Di Sản Bù Đăng"
          width="224"
          height="224"
          format="png"
          quality="100"
          class="w-48 h-48 sm:w-56 sm:h-56 object-contain block"
          loading="lazy"
        />
      </div>

      <p class="text-xs text-charcoal-400 mt-3">
        Hỗ trợ mọi ứng dụng ngân hàng &amp; ví MoMo qua Napas 247
      </p>
    </div>

    <dl class="space-y-2.5 text-xs border-t border-charcoal-800/80 pt-4">
      <div class="flex items-center justify-between gap-3">
        <dt class="text-charcoal-400 shrink-0">Chủ tài khoản</dt>
        <dd class="font-semibold text-ivory text-right">{{ SUPPORT_PAYMENT_INFO.accountHolder }}</dd>
      </div>
      <div class="flex items-center justify-between gap-3">
        <dt class="text-charcoal-400 shrink-0">Kênh nhận</dt>
        <dd class="text-ivory/90 text-right">{{ SUPPORT_PAYMENT_INFO.channelLabel }}</dd>
      </div>
      <div class="flex items-center justify-between gap-3">
        <dt class="text-charcoal-400 shrink-0">Số tài khoản</dt>
        <dd class="flex items-center gap-2 min-w-0">
          <span class="font-mono font-semibold text-gold-300 truncate">{{ SUPPORT_PAYMENT_INFO.accountNumber }}</span>
          <button
            type="button"
            class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-charcoal-700 hover:border-gold-500/50 bg-charcoal-900 text-charcoal-300 hover:text-gold-300 transition-colors cursor-pointer shrink-0"
            :aria-label="copiedKey === 'account' ? 'Đã sao chép số tài khoản' : 'Sao chép số tài khoản'"
            @click="copyText('account', SUPPORT_PAYMENT_INFO.accountNumber)"
          >
            <Icon :name="copiedKey === 'account' ? 'mdi:check' : 'mdi:content-copy'" class="w-3.5 h-3.5" />
            <span class="text-[11px]">{{ copiedKey === 'account' ? 'Đã chép' : 'Chép' }}</span>
          </button>
        </dd>
      </div>
      <div class="flex items-center justify-between gap-3">
        <dt class="text-charcoal-400 shrink-0">Nội dung gợi ý</dt>
        <dd class="flex items-center gap-2 min-w-0">
          <span class="font-mono text-ivory/90 truncate">{{ SUPPORT_PAYMENT_INFO.transferNote }}</span>
          <button
            type="button"
            class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-charcoal-700 hover:border-gold-500/50 bg-charcoal-900 text-charcoal-300 hover:text-gold-300 transition-colors cursor-pointer shrink-0"
            :aria-label="copiedKey === 'note' ? 'Đã sao chép nội dung chuyển khoản' : 'Sao chép nội dung chuyển khoản'"
            @click="copyText('note', SUPPORT_PAYMENT_INFO.transferNote)"
          >
            <Icon :name="copiedKey === 'note' ? 'mdi:check' : 'mdi:content-copy'" class="w-3.5 h-3.5" />
            <span class="text-[11px]">{{ copiedKey === 'note' ? 'Đã chép' : 'Chép' }}</span>
          </button>
        </dd>
      </div>
    </dl>

    <p class="text-[11px] leading-relaxed text-charcoal-400 bg-charcoal-900/70 border border-charcoal-800/80 rounded-xl p-3">
      {{ SUPPORT_PAYMENT_INFO.disclaimer }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { SUPPORT_PAYMENT_INFO } from '~/types/supporter'

const copiedKey = ref<'account' | 'note' | null>(null)
let resetTimer: ReturnType<typeof setTimeout> | null = null

async function copyText(key: 'account' | 'note', value: string) {
  if (!import.meta.client || !navigator.clipboard) return
  try {
    await navigator.clipboard.writeText(value)
    copiedKey.value = key
    if (resetTimer) clearTimeout(resetTimer)
    resetTimer = setTimeout(() => {
      copiedKey.value = null
    }, 2000)
  } catch {
    // Clipboard access may be blocked on insecure origins
  }
}

onUnmounted(() => {
  if (resetTimer) clearTimeout(resetTimer)
})
</script>
