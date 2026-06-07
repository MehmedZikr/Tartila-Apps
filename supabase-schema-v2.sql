-- ============================================
-- HAFALANKU - Supabase Schema (Update v2)
-- Tambahan kolom untuk fitur Import CSV
-- Jalankan di: Supabase > SQL Editor
-- ============================================

-- Tambah kolom baru ke tabel profiles
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS nis TEXT,
  ADD COLUMN IF NOT EXISTS alamat TEXT,
  ADD COLUMN IF NOT EXISTS no_hp TEXT;

-- Index untuk pencarian cepat by NIS
CREATE INDEX IF NOT EXISTS idx_profiles_nis ON profiles(nis);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- ============================================
-- Kalau belum jalankan schema awal (v1),
-- jalankan ini dari awal (schema lengkap):
-- ============================================

-- CREATE TABLE profiles (
--   id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
--   nama TEXT NOT NULL,
--   role TEXT NOT NULL CHECK (role IN ('guru', 'siswa', 'ortu')),
--   kelas TEXT,
--   nis TEXT,
--   alamat TEXT,
--   no_hp TEXT,
--   ortu_id UUID REFERENCES profiles(id),
--   anak_id UUID REFERENCES profiles(id),
--   created_at TIMESTAMPTZ DEFAULT NOW()
-- );
