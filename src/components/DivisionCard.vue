<script setup>
import BaseButton from './BaseButton.vue'

defineProps({
  name: {
    type: String,
    required: true,
  },
  quota: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  isSelected: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['select'])
</script>

<template>
  <article
    :class="[
      'flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-sm transition',
      isSelected ? 'border-blue-600 ring-2 ring-blue-100' : 'border-slate-200 hover:border-slate-300',
    ]"
  >
    <div>
      <div class="flex items-center justify-between gap-2">
        <span class="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          Kuota: {{ quota }} orang
        </span>
        <span
          v-if="isSelected"
          class="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700"
        >
          Dipilih
        </span>
      </div>

      <h2 class="mt-4 text-lg font-bold text-slate-900">
        {{ name }}
      </h2>
      <p class="mt-2 text-sm leading-relaxed text-slate-600">
        {{ description }}
      </p>
    </div>

    <div class="mt-6">
      <BaseButton
        :variant="isSelected ? 'secondary' : 'primary'"
        class="w-full"
        @click="$emit('select')"
      >
        {{ isSelected ? 'Batalkan Pilihan' : 'Pilih Divisi Ini' }}
      </BaseButton>
    </div>
  </article>
</template>