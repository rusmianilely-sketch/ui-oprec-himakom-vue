<script setup>
import { computed, reactive, ref, watch } from 'vue'
import DivisionCard from './components/DivisionCard.vue'
import BaseButton from './components/BaseButton.vue'
import RegistrationForm from './components/RegistrationForm.vue'
import ApplicantList from './components/ApplicantList.vue'
import LoginView from './components/LoginView.vue'
import {
  loadInitialState,
  persistApplicants,
  persistDivisions,
  persistSession,
  persistUsers,
} from './services/oprecApi'

const ALLOWED_ROLES = ['mahasiswa', 'panitia', 'admin']

const initial = loadInitialState()

const users = ref(initial.users)
const currentUser = ref(initial.currentUser)
const divisions = ref(initial.divisions)
const applicants = ref(initial.applicants)

const selectedId = ref(null)
const latestSubmitted = ref(null)
const registrationError = ref('')

const newDivision = reactive({
  name: '',
  quota: 5,
  description: '',
})

watch(users, (val) => persistUsers(val), { deep: true })
watch(currentUser, (val) => persistSession(val))
watch(applicants, (val) => persistApplicants(val), { deep: true })
watch(divisions, (val) => persistDivisions(val), { deep: true })

const currentRole = computed(() => {
  const role = String(currentUser.value?.role || '').trim().toLowerCase()
  return ALLOWED_ROLES.includes(role) ? role : null
})

const isAdmin = computed(() => currentRole.value === 'admin')
const isPanitia = computed(() => currentRole.value === 'panitia')
const isMahasiswa = computed(() => currentRole.value === 'mahasiswa')

const selectedDivision = computed(() =>
  divisions.value.find((item) => item.id === selectedId.value) || null
)

const myApplication = computed(() => {
  if (!currentUser.value || !isMahasiswa.value) return null
  return applicants.value.find((item) => item.userEmail === currentUser.value.email) || null
})

function countApplicantsByDivision(divisionId) {
  return applicants.value.filter((item) => item.divisionId === divisionId).length
}

function isDivisionFull(division) {
  if (!division) return false
  return countApplicantsByDivision(division.id) >= Number(division.quota || 0)
}

function handleLoginSuccess(user) {
  currentUser.value = user
  selectedId.value = null
  latestSubmitted.value = null
  registrationError.value = ''
}

function handleRegisterStudent(newUser) {
  users.value.push({ ...newUser, role: 'mahasiswa' })
  currentUser.value = { ...newUser, role: 'mahasiswa' }
}

function handleLogout() {
  currentUser.value = null
  selectedId.value = null
  latestSubmitted.value = null
  registrationError.value = ''
}

function toggleSelect(id) {
  if (!isMahasiswa.value) return
  latestSubmitted.value = null
  registrationError.value = ''

  if (myApplication.value) {
    registrationError.value = '409 Conflict: Akun kamu sudah terdaftar di salah satu divisi.'
    return
  }

  const div = divisions.value.find((item) => item.id === id)
  if (isDivisionFull(div)) {
    registrationError.value = `409 Conflict: Kuota divisi ${div.name} sudah penuh.`
    return
  }

  selectedId.value = selectedId.value === id ? null : id
}

function handleRegistrationSubmit(payload) {
  if (!isMahasiswa.value || !selectedDivision.value) return
  registrationError.value = ''

  const email = currentUser.value.email
  const nim = String(payload.nim || '').trim()

  const isDuplicate = applicants.value.some(
    (item) => item.userEmail === email || String(item.nim || '').trim() === nim
  )
  if (isDuplicate) {
    registrationError.value = '409 Conflict: Pendaftaran ditolak karena akun/NIM sudah terdaftar.'
    return
  }

  const div = selectedDivision.value
  if (isDivisionFull(div)) {
    registrationError.value = `409 Conflict: Kuota divisi ${div.name} sudah penuh (${div.quota}/${div.quota}).`
    return
  }

  const record = {
    id: Date.now(),
    ...payload,
    nim,
    userEmail: email,
    divisionId: div.id,
    divisionName: div.name,
    status: 'Menunggu',
  }
  applicants.value.unshift(record)
  latestSubmitted.value = record
}

function updateApplicantStatus({ id, status }) {
  if (!isPanitia.value && !isAdmin.value) return
  const target = applicants.value.find((item) => item.id === id)
  if (target) target.status = status
}

function removeApplicant(id) {
  if (!isAdmin.value) return
  applicants.value = applicants.value.filter((item) => item.id !== id)
}

function clearApplicants() {
  if (!isAdmin.value) return
  applicants.value = []
}

function addDivision() {
  if (!isAdmin.value || !newDivision.name.trim()) return
  divisions.value.push({
    id: `div-${Date.now()}`,
    name: newDivision.name.trim(),
    quota: Number(newDivision.quota) || 1,
    description: newDivision.description.trim() || 'Divisi kepengurusan HIMAKOM.',
  })
  newDivision.name = ''
  newDivision.quota = 5
  newDivision.description = ''
}

function removeDivision(id) {
  if (!isAdmin.value) return
  divisions.value = divisions.value.filter((item) => item.id !== id)
  if (selectedId.value === id) selectedId.value = null
}
</script>

<template>
  <LoginView
    v-if="!currentUser"
    :users="users"
    @login-success="handleLoginSuccess"
    @register-student="handleRegisterStudent"
  />

  <div v-else class="min-h-screen bg-slate-50 text-slate-900">
    <!-- Navbar Responsive -->
    <header class="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div class="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div class="flex items-center justify-between sm:block">
          <div>
            <span class="text-[11px] font-semibold uppercase tracking-wider text-blue-600">HIMAKOM</span>
            <h1 class="text-base font-bold text-slate-900 sm:text-lg">Open Recruitment 2026</h1>
          </div>

          <div class="sm:hidden">
            <BaseButton variant="outline" @click="handleLogout">Keluar</BaseButton>
          </div>
        </div>

        <div class="flex items-center justify-between gap-3 border-t border-slate-100 pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
          <div class="min-w-0 sm:text-right">
            <p class="truncate text-xs font-semibold text-slate-900 sm:text-sm">{{ currentUser.name }}</p>
            <p class="truncate text-[11px] text-slate-500">
              {{ currentUser.email }} ·
              <span class="font-semibold uppercase text-blue-600">{{ currentRole || 'unknown' }}</span>
            </p>
          </div>

          <div class="hidden shrink-0 sm:block">
            <BaseButton variant="outline" @click="handleLogout">Keluar</BaseButton>
          </div>
        </div>
      </div>
    </header>

    <!-- Konten Utama Responsive -->
    <main class="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <!-- ROLE: MAHASISWA -->
      <template v-if="isMahasiswa">
        <section
          v-if="myApplication"
          class="mb-6 rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:mb-8 sm:p-6"
        >
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-blue-700">
                Status Pendaftaran Kamu
              </p>
              <h2 class="mt-1 text-base font-bold text-slate-900 sm:text-lg">
                Divisi: {{ myApplication.divisionName }}
              </h2>
              <p class="mt-1 text-xs text-slate-600">
                Terdaftar atas nama {{ myApplication.fullName }} ({{ myApplication.nim }})
              </p>
            </div>
            <span
              :class="[
                'w-fit rounded-full px-3.5 py-1 text-xs font-bold',
                myApplication.status === 'Lolos'
                  ? 'bg-emerald-100 text-emerald-800'
                  : myApplication.status === 'Tidak Lolos'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-amber-100 text-amber-800',
              ]"
            >
              {{ myApplication.status }}
            </span>
          </div>
        </section>

        <div class="max-w-2xl">
          <h2 class="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Pilih Divisi Tujuanmu
          </h2>
          <p class="mt-1.5 text-sm text-slate-600">
            Pelajari fokus kerja masing-masing divisi sebelum mengisi formulir pendaftaran.
          </p>
        </div>

        <p
          v-if="registrationError"
          class="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {{ registrationError }}
        </p>

        <section class="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          <DivisionCard
            v-for="item in divisions"
            :key="item.id"
            :name="item.name"
            :quota="item.quota"
            :applicant-count="countApplicantsByDivision(item.id)"
            :is-full="isDivisionFull(item)"
            :description="item.description"
            :is-selected="selectedId === item.id"
            @select="toggleSelect(item.id)"
          />
        </section>

        <RegistrationForm
          v-if="selectedDivision && !latestSubmitted"
          :division-name="selectedDivision.name"
          @submit="handleRegistrationSubmit"
          @cancel="selectedId = null"
        />

        <section
          v-if="latestSubmitted"
          class="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:mt-10 sm:p-8"
        >
          <p class="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Pendaftaran Terkirim
          </p>
          <h3 class="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
            Terima kasih, {{ latestSubmitted.fullName }}!
          </h3>
          <p class="mt-2 text-sm text-slate-700">
            Pilihan divisi: <strong>{{ latestSubmitted.divisionName }}</strong> · Status saat ini:
            <span class="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              {{ latestSubmitted.status }}
            </span>
          </p>
          <div class="mt-5">
            <BaseButton variant="secondary" @click="selectedId = null; latestSubmitted = null">
              Tutup Ringkasan
            </BaseButton>
          </div>
        </section>
      </template>

      <!-- ROLE: PANITIA -->
      <template v-else-if="isPanitia">
        <div class="mb-6">
          <h2 class="text-xl font-bold text-slate-900 sm:text-2xl">Dashboard Panitia Seleksi</h2>
          <p class="mt-1 text-sm text-slate-600">
            Verifikasi berkas pendaftar dan perbarui status kelulusan tiap kandidat.
          </p>
        </div>

        <ApplicantList
          role="panitia"
          :applicants="applicants"
          @update-status="updateApplicantStatus"
        />
      </template>

      <!-- ROLE: ADMIN -->
      <template v-else-if="isAdmin">
        <div class="mb-6">
          <h2 class="text-xl font-bold text-slate-900 sm:text-2xl">Dashboard Admin Oprec</h2>
          <p class="mt-1 text-sm text-slate-600">
            Kelola daftar divisi, kuota penerimaan, serta keseluruhan data pendaftar.
          </p>
        </div>

        <section class="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:mb-8 sm:p-6 lg:p-8">
          <h3 class="text-base font-bold text-slate-900 sm:text-lg">Kelola Divisi & Kuota</h3>

          <form class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4" @submit.prevent="addDivision">
            <input
              v-model="newDivision.name"
              type="text"
              required
              placeholder="Nama divisi baru"
              class="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2 lg:col-span-2"
            />
            <input
              v-model="newDivision.quota"
              type="number"
              min="1"
              required
              placeholder="Kuota"
              class="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <BaseButton type="submit" variant="primary" class="w-full">Tambah Divisi</BaseButton>
            <input
              v-model="newDivision.description"
              type="text"
              placeholder="Deskripsi singkat divisi..."
              class="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2 lg:col-span-4"
            />
          </form>

          <ul class="mt-6 divide-y divide-slate-100">
            <li
              v-for="div in divisions"
              :key="div.id"
              class="flex flex-col gap-2 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <div class="min-w-0">
                <p class="font-semibold text-slate-900">{{ div.name }}</p>
                <p class="text-xs text-slate-500">
                  Kuota: {{ countApplicantsByDivision(div.id) }}/{{ div.quota }} orang · {{ div.description }}
                </p>
              </div>
              <button
                type="button"
                class="w-fit text-xs font-medium text-rose-600 hover:text-rose-800"
                @click="removeDivision(div.id)"
              >
                Hapus
              </button>
            </li>
          </ul>
        </section>

        <ApplicantList
          role="admin"
          :applicants="applicants"
          @update-status="updateApplicantStatus"
          @remove="removeApplicant"
          @clear-all="clearApplicants"
        />
      </template>

      <!-- FALLBACK: ROLE TIDAK DIKENALI -->
      <section v-else class="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <h2 class="text-lg font-bold text-rose-900">Akses Ditolak (403)</h2>
        <p class="mt-1 text-sm text-rose-700">Role akun tidak dikenali atau tidak memiliki izin.</p>
        <div class="mt-4">
          <BaseButton variant="outline" @click="handleLogout">Keluar & Login Ulang</BaseButton>
        </div>
      </section>
    </main>
  </div>
</template>