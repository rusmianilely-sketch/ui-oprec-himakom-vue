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

const initial = loadInitialState()

const users = ref(initial.users)
const currentUser = ref(initial.currentUser)
const divisions = ref(initial.divisions)
const applicants = ref(initial.applicants)

const selectedId = ref(null)
const latestSubmitted = ref(null)

const newDivision = reactive({
  name: '',
  quota: 5,
  description: '',
})

watch(users, (val) => persistUsers(val), { deep: true })
watch(currentUser, (val) => persistSession(val))
watch(applicants, (val) => persistApplicants(val), { deep: true })
watch(divisions, (val) => persistDivisions(val), { deep: true })

const selectedDivision = computed(() =>
  divisions.value.find((item) => item.id === selectedId.value) || null
)

const myApplication = computed(() => {
  if (!currentUser.value || currentUser.value.role !== 'mahasiswa') return null
  return applicants.value.find((item) => item.userEmail === currentUser.value.email) || null
})

function handleLoginSuccess(user) {
  currentUser.value = user
  selectedId.value = null
  latestSubmitted.value = null
}

function handleRegisterStudent(newUser) {
  users.value.push(newUser)
  currentUser.value = newUser
}

function handleLogout() {
  currentUser.value = null
  selectedId.value = null
  latestSubmitted.value = null
}

function toggleSelect(id) {
  latestSubmitted.value = null
  selectedId.value = selectedId.value === id ? null : id
}

function handleRegistrationSubmit(payload) {
  const record = {
    id: Date.now(),
    ...payload,
    userEmail: currentUser.value.email,
    divisionId: selectedDivision.value.id,
    divisionName: selectedDivision.value.name,
    status: 'Menunggu',
  }
  applicants.value.unshift(record)
  latestSubmitted.value = record
}

function updateApplicantStatus({ id, status }) {
  const target = applicants.value.find((item) => item.id === id)
  if (target) target.status = status
}

function removeApplicant(id) {
  applicants.value = applicants.value.filter((item) => item.id !== id)
}

function clearApplicants() {
  applicants.value = []
}

function addDivision() {
  if (!newDivision.name.trim()) return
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
    <!-- Navbar Responsive (Mobile stack, Tablet & Desktop sejajar) -->
    <header class="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div class="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div class="flex items-center justify-between sm:block">
          <div>
            <span class="text-[11px] font-semibold uppercase tracking-wider text-blue-600">HIMAKOM</span>
            <h1 class="text-base font-bold text-slate-900 sm:text-lg">Open Recruitment 2026</h1>
          </div>

          <div class="sm:hidden">
            <BaseButton variant="outline" @click="handleLogout">
              Keluar
            </BaseButton>
          </div>
        </div>

        <div class="flex items-center justify-between gap-3 border-t border-slate-100 pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
          <div class="min-w-0 sm:text-right">
            <p class="truncate text-xs font-semibold text-slate-900 sm:text-sm">{{ currentUser.name }}</p>
            <p class="truncate text-[11px] text-slate-500">
              {{ currentUser.email }} ·
              <span class="font-semibold uppercase text-blue-600">{{ currentUser.role }}</span>
            </p>
          </div>

          <div class="hidden shrink-0 sm:block">
            <BaseButton variant="outline" @click="handleLogout">
              Keluar
            </BaseButton>
          </div>
        </div>
      </div>
    </header>

    <!-- Konten Utama Responsive -->
    <main class="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <!-- ROLE: MAHASISWA -->
      <template v-if="currentUser.role === 'mahasiswa'">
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

        <!-- Grid Divisi: 1 kolom (Mobile), 2 kolom (Tablet), 3 kolom (Desktop) -->
        <section class="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          <DivisionCard
            v-for="item in divisions"
            :key="item.id"
            :name="item.name"
            :quota="item.quota"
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
      <template v-else-if="currentUser.role === 'panitia'">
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
      <template v-else>
        <div class="mb-6">
          <h2 class="text-xl font-bold text-slate-900 sm:text-2xl">Dashboard Admin Oprec</h2>
          <p class="mt-1 text-sm text-slate-600">
            Kelola daftar divisi, kuota penerimaan, serta keseluruhan data pendaftar.
          </p>
        </div>

        <!-- Kelola Divisi Responsive -->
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
                <p class="text-xs text-slate-500">Kuota: {{ div.quota }} orang · {{ div.description }}</p>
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
    </main>
  </div>
</template>