-- ============================================
-- HAFALANKU - Supabase Database Schema
-- Jalankan ini di: Supabase > SQL Editor
-- ============================================

-- 1. TABEL PROFILES (data user tambahan)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  nama TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('guru', 'siswa', 'ortu')),
  kelas TEXT,
  ortu_id UUID REFERENCES profiles(id),
  anak_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABEL SETORAN
CREATE TABLE setoran (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  siswa_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  guru_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  surah TEXT NOT NULL,
  jenis TEXT NOT NULL CHECK (jenis IN ('Ziyadah', 'Murojaah')),
  nilai INTEGER NOT NULL CHECK (nilai >= 0 AND nilai <= 100),
  catatan TEXT,
  tanggal DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABEL NOTIFIKASI
CREATE TABLE notifikasi (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  pesan TEXT NOT NULL,
  dibaca BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ROW LEVEL SECURITY (RLS) - Keamanan Data
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE setoran ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifikasi ENABLE ROW LEVEL SECURITY;

-- PROFILES: User hanya bisa lihat profil yang relevan
CREATE POLICY "profiles_select" ON profiles FOR SELECT
  USING (
    auth.uid() = id OR
    auth.uid() = ortu_id OR
    auth.uid() = anak_id OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'guru')
  );

CREATE POLICY "profiles_insert" ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update" ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- SETORAN: Guru bisa insert, semua bisa select yang relevan
CREATE POLICY "setoran_select" ON setoran FOR SELECT
  USING (
    siswa_id = auth.uid() OR
    guru_id = auth.uid() OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND anak_id = setoran.siswa_id) OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'guru')
  );

CREATE POLICY "setoran_insert" ON setoran FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'guru')
  );

-- NOTIFIKASI: User hanya bisa lihat notifikasi miliknya
CREATE POLICY "notifikasi_select" ON notifikasi FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "notifikasi_update" ON notifikasi FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "notifikasi_insert" ON notifikasi FOR INSERT
  WITH CHECK (true); -- guru bisa insert notif untuk user lain via server

-- ============================================
-- FUNCTION: Auto-create profile setelah signup
-- ============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, nama, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nama', 'User Baru'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'siswa')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- DATA DEMO (opsional, untuk testing)
-- Jalankan SETELAH membuat akun lewat aplikasi
-- ============================================

-- Contoh insert setoran (ganti UUID dengan ID asli dari tabel profiles):
-- INSERT INTO setoran (siswa_id, guru_id, surah, jenis, nilai, catatan)
-- VALUES ('uuid-siswa', 'uuid-guru', 'Al-Ikhlas', 'Ziyadah', 90, 'Lancar dan tajwid bagus');
