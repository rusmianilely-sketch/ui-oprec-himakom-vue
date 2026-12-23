<script setup>
import { reactive } from 'vue'
import BaseButton from './BaseButton.vue'

defineProps({
  divisionName: {
    type: String,
    required: true,
  },
})

const emit = defineEmits(['submit', 'cancel'])

const form = reactive({
  fullName: '',
  nim: '',
  batch: '2025',
  whatsapp: '',
  motivation: '',
})

function handleSubmit() {
  emit('submit', { ...form })
}
</script>

<template>
  <section class="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
    <div class="border-b border-slate-100 pb-4">
      <p class="text-xs font-semibold uppercase tracking-wider text-blue-600">
        Formulir Pendaftaran
      </p>
      <h3 class="mt-1 text-xl font-bold text-slate-900">
        Divisi Terpilih: {{ divisionName }}
      </h3>
    </div>

    <form class="mt-6 space-y-5" @submit.prevent="handleSubmit">
      <div class="grid gap-5 sm:grid-cols-2">
        <div>
          <label class="block text-sm font-medium text-slate-700">Nama Lengkap</label>
          <input
            v-model="form.fullName"
            type="text"
            required
            placeholder=""
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">NIM</label>
          <input
            v-model="form.nim"
            type="text"
            required
            placeholder=""
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Angkatan</label>
          <select
            v-model="form.batch"
            class="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="2026">2026</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Nomor WhatsApp</label>
          <input
            v-model="form.whatsapp"
            type="tel"
            required
            placeholder=""
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700">Alasan Memilih Divisi Ini</label>
        <textarea
          v-model="form.motivation"
          rows="3"
          required
          placeholder="Ceritakan minat, pengalaman, atau kontribusi yang ingin kamu berikan..."
          class="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
        ></textarea>
      </div>

      <div class="flex flex-wrap items-center justify-end gap-3 pt-2">
        <BaseButton variant="outline" @click="$emit('cancel')">
          Batal
        </BaseButton>
        <BaseButton type="submit" variant="primary">
          Kirim Pendaftaran
        </BaseButton>
      </div>
    </form>
  </section>
</template>