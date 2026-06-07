# 🕌 Panduan Deploy HafalanKu
## Vercel + Supabase (Gratis, Pemula-Friendly)

---

## TAHAP 1 — Setup Supabase (Database)

### 1.1 Buat Akun & Project
1. Buka https://supabase.com → klik **Start for free**
2. Daftar dengan GitHub atau email
3. Klik **New Project**
   - Name: `hafalanku`
   - Database Password: buat password yang kuat (simpan!)
   - Region: **Southeast Asia (Singapore)**
4. Tunggu ~2 menit sampai project siap

### 1.2 Jalankan SQL Schema
1. Di sidebar kiri Supabase → klik **SQL Editor**
2. Klik **New Query**
3. Copy-paste semua isi file `supabase-schema.sql`
4. Klik tombol **Run** (▶)
5. Pastikan muncul tulisan: *"Success. No rows returned"*

### 1.3 Catat Kredensial
1. Di sidebar → **Settings** → **API**
2. Catat dua nilai ini:
   - **Project URL**: `https://xxxxxxxx.supabase.co`
   - **anon / public key**: string panjang yang dimulai `eyJ...`
   
> ⚠️ Jangan bagikan `service_role` key ke siapapun!

---

## TAHAP 2 — Setup Project React

### 2.1 Install Tools (sekali saja)
Pastikan sudah install:
- **Node.js**: https://nodejs.org (pilih versi LTS)
- **Git**: https://git-scm.com

Cek di terminal:
```bash
node -v   # harusnya v18 atau lebih baru
git -v
```

### 2.2 Buat Project Vite
```bash
# Buat folder project
npm create vite@latest hafalanku -- --template react
cd hafalanku

# Install dependencies
npm install
npm install @supabase/supabase-js recharts
```

### 2.3 Masukkan Kode Aplikasi
1. Hapus isi file `src/App.jsx`
2. Copy-paste seluruh isi file `hafalanku-supabase.jsx` ke `src/App.jsx`

### 2.4 Isi Kredensial Supabase
Di baris paling atas `src/App.jsx`, ganti:
```js
// SEBELUM:
const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_ANON_KEY";

// SESUDAH (isi dengan data dari Step 1.3):
const SUPABASE_URL = "https://abcdefghij.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...";
```

### 2.5 Test di Local
```bash
npm run dev
```
Buka http://localhost:5173 — aplikasi harus berjalan!

Coba daftar akun:
- Daftar sebagai **Guru** → input nama, email, password
- Daftar sebagai **Siswa** → isi kelas
- Daftar sebagai **Orang Tua**

---

## TAHAP 3 — Deploy ke Vercel (Gratis)

### 3.1 Upload ke GitHub
```bash
# Di folder project hafalanku
git init
git add .
git commit -m "first commit"

# Buat repo baru di github.com, lalu:
git remote add origin https://github.com/USERNAME/hafalanku.git
git push -u origin main
```

### 3.2 Deploy di Vercel
1. Buka https://vercel.com → Sign up dengan GitHub
2. Klik **Add New Project**
3. Pilih repo `hafalanku` → klik **Import**
4. Framework: pilih **Vite** (biasanya auto-detect)
5. Klik **Deploy**
6. Tunggu ~1-2 menit

Selesai! Kamu dapat URL seperti:
```
https://hafalanku-USERNAME.vercel.app
```

### 3.3 Custom Domain (Opsional)
Kalau mau domain sendiri (misal: hafalanku.id):
1. Di Vercel → **Settings** → **Domains**
2. Tambahkan domain kamu
3. Ikuti instruksi DNS yang diberikan

---

## TAHAP 4 — Hubungkan Orang Tua ke Siswa

Fitur ini perlu dilakukan manual di Supabase (sementara):

1. Di Supabase → **Table Editor** → tabel `profiles`
2. Cari siswa yang mau dihubungkan → catat `id`-nya
3. Cari profil orang tua → klik edit
4. Isi kolom `anak_id` dengan UUID siswa tersebut
5. Update profil siswa → isi `ortu_id` dengan UUID orang tua

> 💡 Fitur "link orang tua ke siswa" bisa dibuat otomatis lewat form
> kalau nanti mau dikembangkan lebih lanjut.

---

## Ringkasan Biaya

| Layanan | Paket | Biaya |
|---------|-------|-------|
| Supabase | Free tier | Gratis (500MB DB, 2GB storage) |
| Vercel | Hobby | Gratis (100GB bandwidth) |
| Domain | - | Opsional (~Rp 100rb/tahun) |
| **Total** | | **Gratis** |

Cukup untuk sekolah kecil hingga ~50 siswa aktif.

---

## Masalah Umum

**Error: "supabase is not defined"**
→ Pastikan sudah `npm install @supabase/supabase-js`

**Halaman kosong setelah login**
→ Cek apakah SQL schema sudah dijalankan dengan benar

**Notifikasi tidak muncul real-time**
→ Di Supabase → **Database** → **Replication** → aktifkan tabel `notifikasi`

**RLS error / permission denied**
→ Pastikan semua policy sudah dibuat (cek di Authentication → Policies)

---

*Dibuat untuk HafalanKu — Monitoring Hafalan Al-Qur'an Digital*
