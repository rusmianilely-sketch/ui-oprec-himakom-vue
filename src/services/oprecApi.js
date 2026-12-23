const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
const USE_LARAVEL_API = true // Ubah ke true saat backend Laravel sudah aktif

const STORAGE_KEYS = {
  users: 'himakom_oprec_users_v1',
  session: 'himakom_oprec_session_v1',
  applicants: 'himakom_oprec_applicants_v1',
  divisions: 'himakom_oprec_divisions_v1',
}

export const defaultUsers = [
  {
    id: 'usr-mhs',
    name: 'Mahasiswa Uji Coba',
    nim: '240102001',
    email: 'mahasiswa@himakom.ac.id',
    password: '123',
    role: 'mahasiswa',
  },
  {
    id: 'usr-panitia',
    name: 'Panitia Seleksi',
    email: 'panitia@himakom.ac.id',
    password: '123',
    role: 'panitia',
  },
  {
    id: 'usr-admin',
    name: 'Admin HIMAKOM',
    email: 'admin@himakom.ac.id',
    password: '123',
    role: 'admin',
  },
]

export const defaultDivisions = [
  {
    id: 'psdm',
    name: 'Pengembangan Sumber Daya Mahasiswa',
    quota: 8,
    description: 'Mengelola kaderisasi, pelatihan soft-skill, serta pembinaan anggota baru HIMAKOM.',
  },
  {
    id: 'ristek',
    name: 'Riset & Teknologi',
    quota: 10,
    description: 'Fokus pada pengembangan proyek perangkat lunak, workshop coding, dan kompetisi IT.',
  },
  {
    id: 'kominfo',
    name: 'Komunikasi & Informasi',
    quota: 7,
    description: 'Mengelola media sosial, desain publikasi, dokumentasi kegiatan, dan branding organisasi.',
  },
  {
    id: 'humas',
    name: 'Hubungan Masyarakat',
    quota: 6,
    description: 'Menjalin kerja sama eksternal, komunikasi dengan alumni, serta relasi antar-organisasi.',
  },
]

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function loadInitialState() {
  return {
    users: readStorage(STORAGE_KEYS.users, defaultUsers),
    currentUser: readStorage(STORAGE_KEYS.session, null),
    divisions: readStorage(STORAGE_KEYS.divisions, defaultDivisions),
    applicants: readStorage(STORAGE_KEYS.applicants, []),
  }
}

export function persistUsers(users) {
  writeStorage(STORAGE_KEYS.users, users)
}

export function persistSession(user) {
  if (user) writeStorage(STORAGE_KEYS.session, user)
  else localStorage.removeItem(STORAGE_KEYS.session)
}

export function persistDivisions(divisions) {
  writeStorage(STORAGE_KEYS.divisions, divisions)
}

export function persistApplicants(applicants) {
  writeStorage(STORAGE_KEYS.applicants, applicants)
}

// Contoh helper pemanggilan endpoint Laravel saat USE_LARAVEL_API = true
export async function apiRequest(endpoint, options = {}) {
  if (!USE_LARAVEL_API) return null
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...options.headers,
    },
    ...options,
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return response.json()
}