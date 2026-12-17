<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="support-modal-title"
        @click.self="close"
      >
        <div class="relative w-full max-w-md rounded-3xl border border-gold-500/30 bg-charcoal-900 text-ivory shadow-2xl p-5 sm:p-6 my-auto">
          <div class="flex items-start justify-between gap-3 mb-4">
            <div>
              <p class="text-[10px] uppercase tracking-[0.24em] text-gold-400 font-bold">
                Hỗ Trợ Nhà Phát Triển
              </p>
              <h3 id="support-modal-title" class="font-heading font-bold text-xl text-ivory mt-0.5">
                Đồng Hành Duy Trì Website
              </h3>
            </div>
            <button
              type="button"
              class="p-1.5 rounded-full bg-charcoal-800 hover:bg-charcoal-700 text-charcoal-300 hover:text-ivory transition-colors cursor-pointer"
              aria-label="Đóng cửa sổ hỗ trợ"
              @click="close"
            >
              <Icon name="mdi:close" class="w-4 h-4" />
            </button>
          </div>

          <SupportQrCard />

          <div class="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gold-500/35 hover:border-gold-400 bg-gold-500/10 hover:bg-gold-500/20 text-gold-300 text-xs font-semibold transition-colors cursor-pointer"
              @click="goToThankYouBoard"
            >
              <Icon name="mdi:seal-variant" class="w-4 h-4" />
              <span>Xem Bảng Tri Ân &amp; Ghi Danh</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const { isOpen, close } = useSupportModal()
const route = useRoute()

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isOpen.value) close()
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})

async function goToThankYouBoard() {
  close()
  if (route.path === '/' || route.path === '/about' || route.path === '/about/') {
    const el = document.getElementById('dong-hanh')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
  }
  await navigateTo('/#dong-hanh')
}
</script>
