<script setup>
import { ref, computed } from 'vue'
import BaseButton from './BaseButton.vue'

const props = defineProps({
  applicants: {
    type: Array,
    required: true,
  },
  role: {
    type: String,
    default: 'panitia', // 'panitia' | 'admin'
  },
})

defineEmits(['update-status', 'remove', 'clear-all'])

const searchQuery = ref('')
const selectedStatus = ref('')

const statusBadge = {
  Menunggu: 'bg-amber-50 text-amber-700',
  Lolos: 'bg-emerald-50 text-emerald-700',
  'Tidak Lolos': 'bg-rose-50 text-rose-700',
}

const filteredApplicants = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return props.applicants.filter((item) => {
    const matchText =
      !q ||
      String(item.fullName || '').toLowerCase().includes(q) ||
      String(item.nim || '').toLowerCase().includes(q) ||
      String(item.divisionName || '').toLowerCase().includes(q)

    const currentStatus = item.status || 'Menunggu'
    const matchStatus = !selectedStatus.value || currentStatus === selectedStatus.value

    return matchText && matchStatus
  })
})

const hasActiveFilter = computed(() => {
  return searchQuery.value.trim() !== '' || selectedStatus.value !== ''
})

function resetFilter() {
  searchQuery.value = ''
  selectedStatus.value = ''
}
</script>

<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
      <div>
        <p class="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Panel {{ role === 'admin' ? 'Admin' : 'Panitia' }}
        </p>
        <h3 class="mt-1 text-xl font-bold text-slate-900">
          Daftar Pendaftar ({{ filteredApplicants.length }})
        </h3>
      </div>

      <BaseButton
        v-if="role === 'admin' && applicants.length > 0"
        variant="outline"
        @click="$emit('clear-all')"
      >
        Hapus Semua Data
      </BaseButton>
    </div>

    <div
      v-if="applicants.length === 0"
      class="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500"
    >
      Belum ada pendaftar yang masuk. Pindah ke tab <strong>Mahasiswa</strong> untuk mencoba mengirim pendaftaran.
    </div>

    <div v-else class="mt-6 space-y-4">
      <div class="flex flex-wrap items-center gap-3">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari nama, NIM, atau divisi..."
          class="min-w-[220px] flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
        />

        <select
          v-model="selectedStatus"
          class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="">Semua Status</option>
          <option value="Menunggu">Menunggu</option>
          <option value="Lolos">Lolos</option>
          <option value="Tidak Lolos">Tidak Lolos</option>
        </select>

        <button
          v-if="hasActiveFilter"
          type="button"
          class="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          @click="resetFilter"
        >
          Reset Filter
        </button>
      </div>

      <div
        v-if="filteredApplicants.length === 0"
        class="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500"
      >
        Tidak ada pendaftar yang cocok dengan pencarian atau filter.
        <button
          type="button"
          class="ml-1 font-semibold text-blue-600 hover:text-blue-800"
          @click="resetFilter"
        >
          Reset filter
        </button>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full border-collapse text-left text-sm">
          <thead>
            <tr class="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th class="py-3 pr-4">Nama / NIM</th>
              <th class="px-4 py-3">Divisi</th>
              <th class="px-4 py-3">Angkatan & WA</th>
              <th class="px-4 py-3">Status Seleksi</th>
              <th v-if="role === 'admin'" class="py-3 pl-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="item in filteredApplicants" :key="item.id" class="align-top">
              <td class="py-4 pr-4">
                <p class="font-semibold text-slate-900">{{ item.fullName }}</p>
                <p class="text-xs text-slate-500">{{ item.nim }}</p>
                <p class="mt-1 text-xs text-slate-600">{{ item.motivation }}</p>
              </td>
              <td class="px-4 py-4">
                <span class="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                  {{ item.divisionName }}
                </span>
              </td>
              <td class="px-4 py-4 text-slate-700">
                <p>Angkatan {{ item.batch }}</p>
                <p class="text-xs text-slate-500">{{ item.whatsapp }}</p>
              </td>
              <td class="px-4 py-4">
                <select
                  :value="item.status || 'Menunggu'"
                  :class="[
                    'rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold focus:border-blue-600 focus:outline-none',
                    statusBadge[item.status || 'Menunggu'],
                  ]"
                  @change="$emit('update-status', { id: item.id, status: $event.target.value })"
                >
                  <option value="Menunggu">Menunggu</option>
                  <option value="Lolos">Lolos</option>
                  <option value="Tidak Lolos">Tidak Lolos</option>
                </select>
              </td>
              <td v-if="role === 'admin'" class="py-4 pl-4 text-right">
                <button
                  type="button"
                  class="text-xs font-medium text-rose-600 hover:text-rose-800"
                  @click="$emit('remove', item.id)"
                >
                  Hapus
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>