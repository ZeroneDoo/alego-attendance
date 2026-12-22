Aturan baku untuk memperbaiki dan menulis kode React 19 / Next.js 16 (App Router) agar bebas dari error "Calling setState synchronously within an effect" (react-hooks/set-state-in-effect) dan error "Blocking Route" dari usePathname(), useParams(), atau useSearchParams() di luar Suspense. Gunakan skill ini SETIAP KALI pengguna menempelkan file .tsx/.jsx dengan error lint atau error Next.js semacam itu, meminta "perbaiki", "benerin", atau "fix" sebuah komponen/halaman, atau saat menulis komponen baru yang memakai useEffect, useState, localStorage, sessionStorage, searchParams, pathname, params, Embla, atau fallback gambar. Terapkan juga secara proaktif pada file lain yang disebut pengguna meskipun error-nya hanya muncul di satu file, karena pola yang sama hampir selalu ada di file lain.

# Perbaikan Lint React 19 & Next.js 16

Skill ini mencatat aturan yang sudah terbukti dipakai berulang kali di proyek ini (Next.js 16 + Turbopack, React 19, Tailwind, Bahasa Indonesia). Ikuti aturan ini langsung, tanpa menunggu pengguna menjelaskan ulang.

## Cara kerja

1. Baca seluruh file yang diberikan, bukan hanya baris yang ditunjuk error.
2. Jalankan **Daftar Periksa Pemindaian** di bawah pada seluruh file.
3. Perbaiki **semua** kemunculan pola bermasalah dalam file itu, termasuk yang belum dilaporkan error-nya.
4. Kirim **file lengkap** (bukan potongan), siap salin ke lokasi aslinya.
5. Akhiri dengan ringkasan singkat berisi apa yang diubah dan mengapa.

Jangan mengubah tampilan, teks, class Tailwind, validasi, atau perilaku. Perbaikan ini murni struktur state/effect dan Suspense.

---

## Daftar Periksa Pemindaian

Cari hal-hal ini di setiap file:

- [ ] Setiap `useEffect`: apakah ada `setXxx(...)` di badan effect, atau fungsi yang memanggil `setXxx` dipanggil langsung di badan effect?
- [ ] `useSearchParams`, `usePathname`, `useParams` dipakai di komponen yang tidak dibungkus `<Suspense>`?
- [ ] `localStorage` / `sessionStorage` dibaca di dalam effect lalu disalin ke state?
- [ ] Props disalin ke state lewat effect (contoh: `logoUrl` ke `src`)?
- [ ] Hook dipanggil setelah `return` dini (aturan hooks)?
- [ ] Import tidak terpakai setelah perbaikan (`useEffect`, `useRef`, ikon)?
- [ ] Bug kecil: `\${...}` di template string, `..//` di path import, typo di teks pesan WhatsApp, `<img>` tanpa komentar eslint, path placeholder yang tidak konsisten antar file.

---

## Aturan 1: Jangan `setState` langsung di badan effect

Effect hanya untuk **menyinkronkan ke sistem eksternal** (DOM manual, event listener, library, penyimpanan browser). Memanggil `setState` langsung di badan effect memicu render berantai dan ditolak lint.

`setState` **boleh** dipanggil di dalam: event handler (`onClick`, `onChange`), `setTimeout`/`setInterval`, dan callback subscription. Yang dilarang adalah memanggilnya sinkron di badan effect.

Pilih pola sesuai sumber datanya:

### 1A. Nilai berasal dari URL (searchParams / pathname / params): turunkan langsung

Jangan simpan di state, jangan sinkronkan dengan effect. URL adalah sumber kebenaran.

```tsx
// SALAH
const [role, setRole] = useState<LoginRole>('wali');
useEffect(() => {
  const p = searchParams.get('role');
  if (p === 'klub' || p === 'wali') setRole(p);
}, [searchParams]);

// BENAR
const role: LoginRole = searchParams.get('role') === 'klub' ? 'klub' : 'wali';
```

Handler cukup mengubah URL: `router.push(...)` atau `router.replace(...)`. Hapus `setRole(...)` dari handler.

```tsx
const studentParam = searchParams.get('student');
const selectedStudent = useMemo(
  () => students.find((s) => s.id === studentParam) ?? null,
  [students, studentParam]
);
```

### 1B. Reset state saat prop/ID berganti: pakai `key`

Jangan reset dengan effect. Beri `key` pada komponen yang state-nya harus di-reset, sehingga ia di-remount dengan state awal baru.

```tsx
// SALAH
useEffect(() => {
  setSelectedIsoDate(history[0]?.isoDate ?? null);
}, [history]);

// BENAR: state awal dihitung dari props, reset lewat key di parent
const [selectedIsoDate, setSelectedIsoDate] = useState<string | null>(
  history[0]?.isoDate ?? null
);
// parent:
<AttendanceCalendarSection key={student.id} ... />
```

Komponen yang di-render kondisional (`{role === 'klub' && <ClubLoginForm />}`) sudah otomatis reset saat berpindah, jadi state form (termasuk pesan error) sebaiknya dipindah ke komponen anak itu.

### 1C. Menyalin props ke state (fallback gambar): simpan yang gagal saja

```tsx
// SALAH
const [src, setSrc] = useState(logoUrl || PLACEHOLDER);
useEffect(() => { setSrc(logoUrl || PLACEHOLDER); }, [logoUrl]);

// BENAR
const [failedSrc, setFailedSrc] = useState<string | null>(null);
const desiredSrc = logoUrl || PLACEHOLDER;
const src = failedSrc === desiredSrc ? PLACEHOLDER : desiredSrc;
// onError={() => { if (src !== PLACEHOLDER) setFailedSrc(desiredSrc); }}
```

### 1D. Membaca `localStorage`: pakai `useSyncExternalStore`

Jangan baca di effect lalu `setState`. Jadikan `localStorage` sebagai external store.

Aturan penting:
- `getSnapshot` mengembalikan nilai **primitif** (string mentah), bukan objek hasil `JSON.parse`, supaya stabil dan tidak render berulang.
- `getServerSnapshot` mengembalikan `null` (server tidak punya `localStorage`).
- Parse di `useMemo` berdasarkan string mentah, dengan `try/catch`.
- Event `storage` bawaan browser **hanya muncul di tab lain**. Untuk perubahan dari halaman yang sama, buat `Set` listener dan panggil `notifySessionChange()` setelah `setItem` / `removeItem`.

```tsx
const sessionListeners = new Set<() => void>();
const notifySessionChange = () => sessionListeners.forEach((l) => l());

function subscribeToSession(cb: () => void) {
  sessionListeners.add(cb);
  window.addEventListener('storage', cb);
  return () => {
    sessionListeners.delete(cb);
    window.removeEventListener('storage', cb);
  };
}
const getSessionSnapshot = () => {
  try { return window.localStorage.getItem(SESSION_KEY); } catch { return null; }
};
const getServerSessionSnapshot = () => null;

function useParentSession() {
  const raw = useSyncExternalStore(subscribeToSession, getSessionSnapshot, getServerSessionSnapshot);
  return useMemo(() => {
    if (!raw) return null; // atau nilai default sesuai halaman
    try { return JSON.parse(raw); } catch { return null; }
  }, [raw]);
}

// tulis: setItem(...) lalu notifySessionChange();
// hapus: removeItem(...) lalu notifySessionChange();
```

Jika ada animasi "menghubungkan..." dengan `setTimeout`, taruh `setItem` + `notifySessionChange()` **di dalam** timeout agar jeda visualnya tetap ada.

### 1E. Memulihkan draf dari `sessionStorage`: lazy initial state di komponen anak

Banyak `setState` dalam satu effect restore harus diganti lazy initializer. Agar aman dari hydration mismatch, taruh form di **komponen anak yang baru dirender setelah kondisi client-only terpenuhi** (misalnya setelah sesi `localStorage` ada).

```tsx
function readDraft(): Draft {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Draft) : {};
  } catch { return {}; }
}

function ChildForm(...) {
  const [draft] = useState<Draft>(readDraft);
  const [childName, setChildName] = useState(draft.childName ?? '');
  // prioritas: parameter URL menang atas draf; validasi ID dari draf terhadap daftar yang ada
}
```

Effect yang **menyimpan** draf ke `sessionStorage` tetap di effect, karena itu menulis ke sistem eksternal dan tidak memanggil `setState`. Hapus draf saat submit sukses.

Jika hasil submit dibutuhkan di luar form (halaman konfirmasi, link WhatsApp), simpan hasilnya di parent lewat callback `onSubmitted(result)`, jangan bergantung pada state form yang sudah ter-unmount.

### 1F. Status dari library eksternal (contoh Embla): `useSyncExternalStore`

```tsx
function useEmblaScrollState(emblaApi: EmblaCarouselType | undefined) {
  const subscribe = useCallback((onChange: () => void) => {
    if (!emblaApi) return () => {};
    emblaApi.on('select', onChange);
    emblaApi.on('reInit', onChange);
    emblaApi.on('scroll', onChange);
    return () => {
      emblaApi.off('select', onChange);
      emblaApi.off('reInit', onChange);
      emblaApi.off('scroll', onChange);
    };
  }, [emblaApi]);

  const canScrollPrev = useSyncExternalStore(subscribe, () => emblaApi?.canScrollPrev() ?? false, () => false);
  const canScrollNext = useSyncExternalStore(subscribe, () => emblaApi?.canScrollNext() ?? false, () => false);
  return { canScrollPrev, canScrollNext };
}
```

Effect yang hanya memerintah library (`emblaApi.reInit()`, `emblaApi.scrollTo(0, true)`) tetap di effect.

### Yang dilarang sebagai "perbaikan"

- Menambah `// eslint-disable` untuk aturan ini.
- Membungkus `setState` dengan `setTimeout(..., 0)` / `queueMicrotask` hanya untuk menghindari lint.
- Memindahkan ke `useLayoutEffect`.
- Menambah state cadangan yang disinkronkan dengan effect.

---

## Aturan 2: Hook URL runtime wajib di dalam `<Suspense>` (Next.js 16)

Error: *"Next.js encountered URL data `usePathname()` / `useParams()` in a Client Component outside of Suspense. This blocks prerendering."*

`usePathname()`, `useParams()`, dan `useSearchParams()` adalah data runtime. Komponen yang memakainya harus dibungkus `<Suspense>`.

Pola baku: pindahkan isi ke komponen dalam, lalu ekspor wrapper.

```tsx
function NavbarContent() {
  const pathname = usePathname();
  // ... semua hook dulu, baru return dini
  if (HIDDEN_PREFIXES.some((p) => pathname?.startsWith(p))) return null;
  return <header>...</header>;
}

export default function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarContent />
    </Suspense>
  );
}
```

Pilihan `fallback`:
- Navbar dan Footer: `fallback={null}` (agar tidak berkedip di halaman login/dashboard/daftar).
- Halaman penuh (`app/clubs/[id]/page.tsx`, `app/daftar/page.tsx`, dll.): layar pemuat setinggi `min-h-screen` dengan teks "Memuat ...".

Perbaiki di file komponen itu sendiri supaya `layout.tsx` tidak perlu diubah.

**Jangan** memakai `export const instant = false` atau "blocking route" sebagai solusi, kecuali pengguna memintanya secara eksplisit.

Jika daftar path yang menyembunyikan Navbar/Footer dipakai di dua file, buat konstanta `HIDDEN_PATH_PREFIXES` dan pastikan keduanya konsisten (saat ini: `/login`, `/dashboard`, `/daftar`). Beri tahu pengguna jika menemukan ketidakkonsistenan antara Navbar dan Footer.

---

## Aturan 3: Aturan hooks

Semua hook (`useState`, `useMemo`, `useEffect`, `useRef`, hook kustom) dipanggil **sebelum** `return` dini seperti `if (!club) return ...` atau `return null`. Jika perlu, pindahkan return dini ke bawah semua hook.

---

## Aturan 4: Kebersihan setelah perbaikan

- Hapus import yang tidak lagi dipakai (`useEffect`, `useRef`, ikon).
- Tambah `useSyncExternalStore` / `Suspense` ke import bila dipakai.
- `<img>` biasa untuk logo dengan fallback `onError`: beri `{/* eslint-disable-next-line @next/next/no-img-element */}`.
- Perbaiki bug kecil yang ditemukan dan sebutkan di ringkasan:
  - `\${club.name}` di template string (garis miring balik membuat teks harfiah).
  - `'../..//data/...'` menjadi `'../../data/...'`.
  - Typo di teks pesan WhatsApp (contoh `klu` menjadi `klub`).
  - `&` mentah di teks JSX menjadi `&amp;`.
  - Path placeholder berbeda antar file (`club_placeholder.png` vs `placeholder_club.png`): jangan ubah sendiri, **laporkan** ke pengguna.

---

## Format jawaban

1. Satu kalimat pembuka yang menyebut penyebab error.
2. File lengkap hasil perbaikan (sebagai file, bukan potongan), dengan komentar kode dalam Bahasa Indonesia seperti di basis kode.
3. Ringkasan bernomor, singkat: apa yang diubah, pola mana yang dipakai (1A sampai 1F atau Aturan 2), dan bug kecil tambahan.
4. Satu catatan jika ada perubahan perilaku yang disengaja atau hal yang perlu dicek pengguna.

Jawab dalam Bahasa Indonesia. Jangan mengulang penjelasan panjang tentang aturan React; cukup sebut polanya.