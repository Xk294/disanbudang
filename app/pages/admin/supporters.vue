<template>
  <div class="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-800">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-stone-100">Bảng Tri Ân &amp; Hỗ Trợ Kỹ Thuật</h1>
        <p class="text-stone-400 text-xs mt-1">
          Thêm mới, đối chiếu duyệt ghi danh hoặc điều chỉnh hiển thị trên Bảng Tri Ân công khai.
        </p>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 border border-stone-800 hover:border-stone-700 hover:bg-stone-800 text-stone-300 text-xs font-medium transition-colors cursor-pointer"
          :disabled="loading"
          @click="fetchSupporters"
        >
          <Icon :name="loading ? 'mdi:loading' : 'mdi:refresh'" :class="{ 'animate-spin': loading }" class="w-4 h-4 text-amber-500" />
          Làm mới
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition-colors cursor-pointer"
          @click="openCreateModal"
        >
          <Icon name="mdi:plus" class="w-4 h-4" />
          Thêm người ủng hộ
        </button>
      </div>
    </div>

    <!-- Migration notice if D1 table does not exist yet -->
    <div
      v-if="needsMigration"
      class="p-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-amber-200 text-xs space-y-1.5"
    >
      <p class="font-bold flex items-center gap-2">
        <Icon name="mdi:database-alert-outline" class="w-4 h-4" />
        Chưa chạy migration bảng supporters trên D1
      </p>
      <p class="text-amber-200/80">
        Chạy lệnh sau từ thư mục dự án để tạo bảng trên D1 production (không mất dữ liệu cũ):
      </p>
      <code class="block px-3 py-2 rounded-lg bg-stone-950/80 text-amber-300 font-mono text-[11px] overflow-x-auto">
        wrangler d1 execute disanbudang-db --remote --file=migrations/002_add_supporters.sql
      </code>
    </div>

    <!-- Stats cards -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <div class="bg-stone-900/90 border border-stone-800 rounded-2xl p-4">
        <p class="text-stone-500 text-[11px] uppercase tracking-wider">Tổng bản ghi</p>
        <p class="text-2xl font-extrabold text-stone-100 mt-1 tabular-nums">{{ total }}</p>
      </div>
      <div class="bg-stone-900/90 border border-stone-800 rounded-2xl p-4">
        <p class="text-stone-500 text-[11px] uppercase tracking-wider">Đang hiển thị</p>
        <p class="text-2xl font-extrabold text-emerald-400 mt-1 tabular-nums">{{ counts.approved ?? 0 }}</p>
      </div>
      <div class="bg-stone-900/90 border border-stone-800 rounded-2xl p-4">
        <p class="text-stone-500 text-[11px] uppercase tracking-wider">Chờ đối chiếu</p>
        <p class="text-2xl font-extrabold text-amber-400 mt-1 tabular-nums">{{ counts.pending ?? 0 }}</p>
      </div>
      <div class="bg-stone-900/90 border border-stone-800 rounded-2xl p-4">
        <p class="text-stone-500 text-[11px] uppercase tracking-wider">Đang ẩn</p>
        <p class="text-2xl font-extrabold text-stone-400 mt-1 tabular-nums">{{ counts.hidden ?? 0 }}</p>
      </div>
    </div>

    <!-- Filters & Search -->
    <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
      <div class="flex flex-wrap gap-1 bg-stone-900/90 border border-stone-800 rounded-2xl p-1 w-full sm:w-fit">
        <button
          v-for="tab in statusTabs"
          :key="tab.value"
          type="button"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer"
          :class="selectedStatus === tab.value
            ? 'bg-stone-800 text-amber-400 font-semibold shadow-sm'
            : 'text-stone-400 hover:text-stone-200'"
          @click="setStatus(tab.value)"
        >
          <span>{{ tab.label }}</span>
          <span v-if="tab.count > 0" class="text-[10px] px-1.5 py-0.2 rounded-full bg-stone-700/80 text-stone-200 tabular-nums">
            {{ tab.count }}
          </span>
        </button>
      </div>

      <div class="relative w-full sm:w-80">
        <Icon name="mdi:magnify" class="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Tìm theo tên hoặc lời nhắn..."
          class="w-full pl-9 pr-3 py-2 rounded-xl bg-stone-900 border border-stone-800 text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-amber-500"
          @keydown.enter="fetchSupporters"
        />
      </div>
    </div>

    <!-- Table -->
    <div class="bg-stone-900/90 border border-stone-800 rounded-2xl overflow-hidden">
      <div v-if="loading && supporters.length === 0" class="p-8 text-center text-stone-400 text-xs">
        Đang tải danh sách...
      </div>

      <div v-else-if="supporters.length === 0" class="p-10 text-center space-y-2">
        <Icon name="mdi:seal-variant" class="w-10 h-10 text-stone-600 mx-auto" />
        <p class="text-sm font-medium text-stone-300">Chưa có bản ghi nào trong mục này</p>
        <p class="text-xs text-stone-500">Bấm "Thêm người ủng hộ" để ghi danh thủ công sau khi nhận chuyển khoản.</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-stone-950/60 border-b border-stone-800 text-stone-400 uppercase text-[10px] tracking-wider">
            <tr>
              <th class="px-4 py-3">Người ủng hộ</th>
              <th class="px-4 py-3">Mục đích</th>
              <th class="px-4 py-3">Số tiền (nội bộ)</th>
              <th class="px-4 py-3">Ngày</th>
              <th class="px-4 py-3">Trạng thái</th>
              <th class="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-800/70">
            <tr v-for="row in supporters" :key="row.id" class="hover:bg-stone-800/30 transition-colors">
              <td class="px-4 py-3.5 max-w-xs">
                <p class="font-semibold text-stone-100">{{ row.display_name }}</p>
                <p v-if="row.message" class="text-stone-400 text-[11px] mt-0.5 line-clamp-2 italic">
                  "{{ row.message }}"
                </p>
              </td>
              <td class="px-4 py-3.5 whitespace-nowrap">
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-stone-700 bg-stone-800/80 text-stone-200 text-[11px]">
                  <Icon :name="SUPPORTER_TIERS[row.tier]?.icon || 'mdi:coffee-outline'" class="w-3.5 h-3.5 text-amber-400" />
                  {{ SUPPORTER_TIERS[row.tier]?.label || row.tier }}
                </span>
              </td>
              <td class="px-4 py-3.5 whitespace-nowrap tabular-nums">
                <template v-if="row.amount_vnd !== null">
                  <span class="text-amber-300 font-semibold">{{ row.amount_vnd.toLocaleString('vi-VN') }} đ</span>
                  <span
                    class="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-stone-800 text-stone-400"
                    :title="row.show_amount ? 'Đang hiện công khai' : 'Chỉ lưu nội bộ'"
                  >
                    {{ row.show_amount ? 'Công khai' : 'Ẩn số tiền' }}
                  </span>
                </template>
                <span v-else class="text-stone-500">—</span>
              </td>
              <td class="px-4 py-3.5 whitespace-nowrap text-stone-400 tabular-nums">
                {{ row.supported_at }}
              </td>
              <td class="px-4 py-3.5 whitespace-nowrap">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold border"
                  :class="statusBadgeClass(row.status)"
                >
                  {{ statusLabel(row.status) }}
                </span>
              </td>
              <td class="px-4 py-3.5 whitespace-nowrap text-right">
                <div class="inline-flex items-center gap-1.5">
                  <button
                    v-if="row.status !== 'approved'"
                    type="button"
                    class="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold cursor-pointer"
                    :disabled="busyId === row.id"
                    @click="quickUpdateStatus(row, 'approved')"
                  >
                    Duyệt hiện
                  </button>
                  <button
                    v-else
                    type="button"
                    class="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-[11px] cursor-pointer"
                    :disabled="busyId === row.id"
                    @click="quickUpdateStatus(row, 'hidden')"
                  >
                    Ẩn
                  </button>
                  <button
                    type="button"
                    class="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 cursor-pointer"
                    aria-label="Chỉnh sửa"
                    @click="openEditModal(row)"
                  >
                    <Icon name="mdi:pencil-outline" class="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    class="p-1.5 rounded-lg bg-rose-950/50 hover:bg-rose-900/60 text-rose-400 cursor-pointer"
                    aria-label="Xóa"
                    @click="deleteTarget = row"
                  >
                    <Icon name="mdi:trash-can-outline" class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create / Edit Modal -->
    <Teleport to="body">
      <div
        v-if="formModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
        @click.self="closeFormModal"
      >
        <div class="bg-stone-900 border border-stone-700 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-stone-100 text-base">
              {{ editingId ? 'Chỉnh sửa người ủng hộ' : 'Thêm người ủng hộ mới' }}
            </h3>
            <button
              type="button"
              class="p-1 rounded-lg text-stone-400 hover:text-stone-100 cursor-pointer"
              @click="closeFormModal"
            >
              <Icon name="mdi:close" class="w-5 h-5" />
            </button>
          </div>

          <form class="space-y-3.5 text-xs" @submit.prevent="saveSupporter">
            <div>
              <label class="block text-stone-300 font-medium mb-1">Tên hiển thị *</label>
              <input
                v-model="editor.display_name"
                type="text"
                required
                maxlength="80"
                placeholder="VD: Trần Minh Anh"
                class="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-stone-300 font-medium mb-1">Nhãn đồng hành</label>
                <select
                  v-model="editor.tier"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none focus:border-amber-500"
                >
                  <option v-for="t in tierOptions" :key="t.id" :value="t.id">{{ t.label }}</option>
                </select>
              </div>
              <div>
                <label class="block text-stone-300 font-medium mb-1">Ngày chuyển khoản</label>
                <input
                  v-model="editor.supported_at"
                  type="date"
                  required
                  class="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-stone-300 font-medium mb-1">Số tiền VNĐ (tuỳ chọn)</label>
                <input
                  v-model="editor.amount_vnd"
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="Để trống nếu không ghi"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label class="block text-stone-300 font-medium mb-1">Trạng thái</label>
                <select
                  v-model="editor.status"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="approved">Hiển thị công khai</option>
                  <option value="pending">Chờ đối chiếu</option>
                  <option value="hidden">Ẩn</option>
                </select>
              </div>
            </div>

            <label class="flex items-center gap-2 text-stone-300 cursor-pointer select-none">
              <input v-model="editor.show_amount" type="checkbox" class="rounded border-stone-700 bg-stone-950 text-amber-500" />
              <span>Hiển thị số tiền công khai (mặc định tắt để giữ tính tinh tế)</span>
            </label>

            <div>
              <label class="block text-stone-300 font-medium mb-1">Lời nhắn (tuỳ chọn)</label>
              <textarea
                v-model="editor.message"
                rows="3"
                maxlength="240"
                placeholder="Lời cảm ơn hoặc lời nhắn từ người ủng hộ..."
                class="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none focus:border-amber-500 resize-none"
              />
            </div>

            <div class="flex justify-end gap-2 pt-2">
              <button
                type="button"
                class="px-4 py-2 rounded-xl text-stone-400 hover:text-stone-200 cursor-pointer"
                @click="closeFormModal"
              >
                Hủy
              </button>
              <button
                type="submit"
                :disabled="saving"
                class="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-stone-950 font-bold cursor-pointer"
              >
                <Icon v-if="saving" name="mdi:loading" class="w-4 h-4 animate-spin" />
                <span>{{ editingId ? 'Lưu thay đổi' : 'Thêm vào Bảng Tri Ân' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- Delete Confirmation Modal -->
    <Teleport to="body">
      <div
        v-if="deleteTarget"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
        @click.self="deleteTarget = null"
      >
        <div class="bg-stone-900 border border-rose-900/50 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
          <div class="flex items-center gap-3 text-rose-400">
            <Icon name="mdi:alert-octagon" class="w-6 h-6" />
            <h3 class="font-bold text-stone-100 text-base">Xóa khỏi Bảng Tri Ân?</h3>
          </div>
          <p class="text-stone-300 text-xs leading-relaxed">
            Bạn có chắc muốn xóa bản ghi của <strong class="text-stone-100">{{ deleteTarget.display_name }}</strong>?
          </p>
          <div class="flex justify-end gap-2">
            <button
              type="button"
              class="px-4 py-2 rounded-xl text-xs text-stone-400 hover:text-stone-200 cursor-pointer"
              @click="deleteTarget = null"
            >
              Hủy
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-rose-700 hover:bg-rose-600 text-white cursor-pointer"
              :disabled="busyId !== null"
              @click="confirmDelete"
            >
              <Icon v-if="busyId" name="mdi:loading" class="w-4 h-4 animate-spin" />
              <span>Xác nhận xóa</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import {
  SUPPORTER_TIERS,
  type AdminSupporter,
  type SupporterStatus,
  type SupporterTier,
} from '~/types/supporter'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({
  title: 'Bảng Tri Ân — Admin Di Sản Bù Đăng',
  meta: [{ name: 'robots', content: 'noindex,nofollow' }],
})

const { getIdToken } = useAuth()
const { success: toastSuccess, error: toastError } = useToast()

const supporters = ref<AdminSupporter[]>([])
const counts = ref<Record<string, number>>({ pending: 0, approved: 0, hidden: 0 })
const total = ref(0)
const needsMigration = ref(false)
const loading = ref(false)
const saving = ref(false)
const busyId = ref<string | null>(null)
const selectedStatus = ref<'all' | SupporterStatus>('all')
const searchQuery = ref('')

const formModalOpen = ref(false)
const editingId = ref<string | null>(null)
const deleteTarget = ref<AdminSupporter | null>(null)

const tierOptions = Object.values(SUPPORTER_TIERS)

const editor = reactive<{
  display_name: string
  message: string
  amount_vnd: string
  show_amount: boolean
  tier: SupporterTier
  status: SupporterStatus
  supported_at: string
}>({
  display_name: '',
  message: '',
  amount_vnd: '',
  show_amount: false,
  tier: 'coffee',
  status: 'approved',
  supported_at: new Date().toISOString().slice(0, 10),
})

const statusTabs = computed(() => [
  { value: 'all' as const, label: 'Tất cả', count: total.value },
  { value: 'pending' as const, label: 'Chờ duyệt', count: counts.value.pending ?? 0 },
  { value: 'approved' as const, label: 'Đang hiển thị', count: counts.value.approved ?? 0 },
  { value: 'hidden' as const, label: 'Đã ẩn', count: counts.value.hidden ?? 0 },
])

function statusLabel(status: SupporterStatus) {
  switch (status) {
    case 'approved':
      return 'Đang hiển thị'
    case 'pending':
      return 'Chờ đối chiếu'
    case 'hidden':
      return 'Đã ẩn'
  }
}

function statusBadgeClass(status: SupporterStatus) {
  switch (status) {
    case 'approved':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
    case 'pending':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30'
    case 'hidden':
      return 'bg-stone-800 text-stone-400 border-stone-700'
  }
}

async function authHeaders(): Promise<Record<string, string>> {
  const token = await getIdToken()
  if (!token) throw new Error('Phiên đăng nhập đã hết hạn, vui lòng tải lại trang.')
  return { Authorization: `Bearer ${token}` }
}

async function fetchSupporters() {
  loading.value = true
  try {
    const headers = await authHeaders()
    const params = new URLSearchParams({ status: selectedStatus.value })
    if (searchQuery.value.trim()) params.set('search', searchQuery.value.trim())

    const res = await $fetch<{
      ok: boolean
      supporters: AdminSupporter[]
      counts: Record<string, number>
      total: number
      needsMigration?: boolean
    }>(`/api/admin/supporters?${params.toString()}`, { headers })

    supporters.value = res.supporters ?? []
    counts.value = res.counts ?? { pending: 0, approved: 0, hidden: 0 }
    total.value = res.total ?? 0
    needsMigration.value = Boolean(res.needsMigration)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Không thể tải danh sách'
    toastError('Lỗi tải dữ liệu', msg)
  } finally {
    loading.value = false
  }
}

function setStatus(status: 'all' | SupporterStatus) {
  selectedStatus.value = status
  fetchSupporters()
}

function openCreateModal() {
  editingId.value = null
  editor.display_name = ''
  editor.message = ''
  editor.amount_vnd = ''
  editor.show_amount = false
  editor.tier = 'coffee'
  editor.status = 'approved'
  editor.supported_at = new Date().toISOString().slice(0, 10)
  formModalOpen.value = true
}

function openEditModal(row: AdminSupporter) {
  editingId.value = row.id
  editor.display_name = row.display_name
  editor.message = row.message || ''
  editor.amount_vnd = row.amount_vnd !== null ? String(row.amount_vnd) : ''
  editor.show_amount = Boolean(row.show_amount)
  editor.tier = row.tier
  editor.status = row.status
  editor.supported_at = row.supported_at
  formModalOpen.value = true
}

function closeFormModal() {
  formModalOpen.value = false
  editingId.value = null
}

async function saveSupporter() {
  saving.value = true
  try {
    const headers = await authHeaders()
    const payload = {
      display_name: editor.display_name,
      message: editor.message,
      amount_vnd: editor.amount_vnd === '' ? null : Number(editor.amount_vnd),
      show_amount: editor.show_amount,
      tier: editor.tier,
      status: editor.status,
      supported_at: editor.supported_at,
    }

    if (editingId.value) {
      await $fetch(`/api/admin/supporters/${editingId.value}`, {
        method: 'PATCH',
        headers,
        body: payload,
      })
      toastSuccess('Đã cập nhật', `Đã lưu thông tin của ${editor.display_name}.`)
    } else {
      await $fetch('/api/admin/supporters', {
        method: 'POST',
        headers,
        body: payload,
      })
      toastSuccess('Đã thêm mới', `Đã ghi danh ${editor.display_name} lên Bảng Tri Ân.`)
    }
    closeFormModal()
    await fetchSupporters()
  } catch (err: unknown) {
    const e = err as { data?: { statusMessage?: string }; message?: string }
    toastError('Không thể lưu', e.data?.statusMessage || e.message || 'Vui lòng thử lại.')
  } finally {
    saving.value = false
  }
}

async function quickUpdateStatus(row: AdminSupporter, status: SupporterStatus) {
  busyId.value = row.id
  try {
    const headers = await authHeaders()
    await $fetch(`/api/admin/supporters/${row.id}`, {
      method: 'PATCH',
      headers,
      body: { status },
    })
    toastSuccess('Đã cập nhật trạng thái', `${row.display_name} → ${statusLabel(status)}`)
    await fetchSupporters()
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Vui lòng thử lại'
    toastError('Thao tác thất bại', msg)
  } finally {
    busyId.value = null
  }
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  const target = deleteTarget.value
  busyId.value = target.id
  try {
    const headers = await authHeaders()
    await $fetch(`/api/admin/supporters/${target.id}`, {
      method: 'DELETE',
      headers,
    })
    deleteTarget.value = null
    toastSuccess('Đã xóa', `Đã xóa ${target.display_name} khỏi Bảng Tri Ân.`)
    await fetchSupporters()
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Vui lòng thử lại'
    toastError('Không thể xóa', msg)
  } finally {
    busyId.value = null
  }
}

onMounted(() => {
  fetchSupporters()
})
</script>
