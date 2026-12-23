<script setup>
import { reactive, ref } from 'vue'
import BaseButton from './BaseButton.vue'

const props = defineProps({
  users: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['login-success', 'register-student'])

const isRegisterMode = ref(false)
const errorMessage = ref('')

const loginForm = reactive({
  email: '',
  password: '',
})

const registerForm = reactive({
  name: '',
  nim: '',
  email: '',
  password: '',
})

function handleLogin() {
  errorMessage.value = ''
  const email = loginForm.email.trim().toLowerCase()
  const matched = props.users.find(
    (u) => u.email.toLowerCase() === email && u.password === loginForm.password
  )

  if (!matched) {
    errorMessage.value = 'Email atau password salah. Silakan periksa kembali.'
    return
  }

  emit('login-success', matched)
}

function handleRegister() {
  errorMessage.value = ''
  const email = registerForm.email.trim().toLowerCase()

  if (!email.endsWith('.ac.id')) {
    errorMessage.value = 'Pendaftaran akun mahasiswa wajib menggunakan email kampus (.ac.id).'
    return
  }

  if (props.users.some((u) => u.email.toLowerCase() === email)) {
    errorMessage.value = 'Email sudah terdaftar. Silakan gunakan email lain atau login.'
    return
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    name: registerForm.name.trim(),
    nim: registerForm.nim.trim(),
    email,
    password: registerForm.password,
    role: 'mahasiswa',
  }

  emit('register-student', newUser)
}

function fillDemo(user) {
  isRegisterMode.value = false
  errorMessage.value = ''
  loginForm.email = user.email
  loginForm.password = user.password
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 text-slate-900">
    <div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div class="text-center">
        <span class="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Portal HIMAKOM
        </span>
        <h1 class="mt-1 text-2xl font-bold text-slate-900">
          {{ isRegisterMode ? 'Daftar Akun Mahasiswa' : 'Masuk Open Recruitment' }}
        </h1>
        <p class="mt-1.5 text-sm text-slate-600">
          {{
            isRegisterMode
              ? 'Gunakan email resmi kampus (.ac.id) untuk membuat akun.'
              : 'Gunakan email dan password akunmu untuk melanjutkan.'
          }}
        </p>
      </div>

      <div
        v-if="errorMessage"
        class="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
      >
        {{ errorMessage }}
      </div>

      <!-- FORM LOGIN -->
      <form v-if="!isRegisterMode" class="mt-6 space-y-4" @submit.prevent="handleLogin">
        <div>
          <label class="block text-sm font-medium text-slate-700">Email</label>
          <input
            v-model="loginForm.email"
            type="email"
            required
            placeholder="nama@himakom.ac.id"
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Password</label>
          <input
            v-model="loginForm.password"
            type="password"
            required
            placeholder="••••••••"
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <BaseButton type="submit" variant="primary" class="w-full">
          Masuk
        </BaseButton>
      </form>

      <!-- FORM REGISTER MAHASISWA -->
      <form v-else class="mt-6 space-y-4" @submit.prevent="handleRegister">
        <div>
          <label class="block text-sm font-medium text-slate-700">Nama Lengkap</label>
          <input
            v-model="registerForm.name"
            type="text"
            required
            placeholder=""
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">NIM</label>
          <input
            v-model="registerForm.nim"
            type="text"
            required
            placeholder=""
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Email Kampus (.ac.id)</label>
          <input
            v-model="registerForm.email"
            type="email"
            required
            placeholder="nama@mahasiswa.ac.id"
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Password</label>
          <input
            v-model="registerForm.password"
            type="password"
            required
            minlength="4"
            placeholder="Minimal 4 karakter"
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <BaseButton type="submit" variant="primary" class="w-full">
          Buat Akun & Masuk
        </BaseButton>
      </form>

      <div class="mt-5 text-center text-xs text-slate-600">
        <button
          type="button"
          class="font-semibold text-blue-600 hover:underline"
          @click="isRegisterMode = !isRegisterMode; errorMessage = ''"
        >
          {{
            isRegisterMode
              ? 'Sudah punya akun? Kembali ke halaman Masuk'
              : 'Mahasiswa baru? Daftar akun dengan email .ac.id'
          }}
        </button>
      </div>

      <!-- Akun Uji Coba Cepat -->
      <div class="mt-6 border-t border-slate-100 pt-5">
        <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Akun Uji Coba (Klik untuk Isi Otomatis)
        </p>
        <div class="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            v-for="u in users.slice(0, 3)"
            :key="u.id"
            type="button"
            class="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-left text-xs transition hover:border-blue-400 hover:bg-blue-50"
            @click="fillDemo(u)"
          >
            <p class="font-semibold capitalize text-slate-800">{{ u.role }}</p>
            <p class="truncate text-[11px] text-slate-500">{{ u.email }}</p>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>