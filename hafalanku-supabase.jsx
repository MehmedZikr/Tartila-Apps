import { useState, useEffect, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from "recharts";

// ─── SUPABASE CONFIG ──────────────────────────────────────────────────────────
// Ganti dengan URL dan KEY dari Supabase project kamu
// Settings > API > Project URL & anon/public key
const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_ANON_KEY";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ─── DATA ─────────────────────────────────────────────────────────────────────
const SURAH_LIST = [
  { no: 1, nama: "Al-Fatihah", ayat: 7 },
  { no: 36, nama: "Ya-Sin", ayat: 83 },
  { no: 67, nama: "Al-Mulk", ayat: 30 },
  { no: 78, nama: "An-Naba", ayat: 40 },
  { no: 87, nama: "Al-A'la", ayat: 19 },
  { no: 93, nama: "Ad-Duha", ayat: 11 },
  { no: 94, nama: "Ash-Sharh", ayat: 8 },
  { no: 99, nama: "Az-Zalzalah", ayat: 8 },
  { no: 103, nama: "Al-Asr", ayat: 3 },
  { no: 105, nama: "Al-Fil", ayat: 5 },
  { no: 106, nama: "Quraisy", ayat: 4 },
  { no: 107, nama: "Al-Ma'un", ayat: 7 },
  { no: 108, nama: "Al-Kautsar", ayat: 3 },
  { no: 109, nama: "Al-Kafirun", ayat: 6 },
  { no: 110, nama: "An-Nasr", ayat: 3 },
  { no: 111, nama: "Al-Masad", ayat: 5 },
  { no: 112, nama: "Al-Ikhlas", ayat: 4 },
  { no: 113, nama: "Al-Falaq", ayat: 5 },
  { no: 114, nama: "An-Nas", ayat: 6 },
];

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const icons = {
    book: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
    star: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    bell: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    chart: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    user: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    plus: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    check: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>,
    logout: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
    home: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    list: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
    award: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>,
    eye: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
    loader: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={{animation:"spin 1s linear infinite"}}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
  };
  return icons[name] || null;
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --emerald:#0d7a55; --emerald-light:#10a372; --emerald-dark:#085c3e;
    --gold:#c9a84c; --gold-light:#f0d080;
    --cream:#fdf8ee; --cream-dark:#f5edd8;
    --ink:#1a2e1e; --ink-soft:#3d5246; --ink-muted:#7a9186;
    --white:#ffffff; --card-bg:rgba(255,255,255,0.95);
    --shadow:0 4px 24px rgba(13,122,85,0.10); --shadow-lg:0 8px 40px rgba(13,122,85,0.16);
    --radius:16px; --radius-sm:10px;
  }
  body { font-family:'Plus Jakarta Sans',sans-serif; background:var(--cream); color:var(--ink); }
  .app-wrap { min-height:100vh; }

  /* LOGIN */
  .login-screen {
    min-height:100vh; display:flex; align-items:center; justify-content:center;
    background:linear-gradient(135deg,var(--emerald-dark) 0%,var(--emerald) 50%,#1a6b4a 100%);
  }
  .login-bg-deco { position:absolute; inset:0; pointer-events:none;
    background-image:radial-gradient(circle at 20% 20%,rgba(201,168,76,.15) 0%,transparent 50%),
      radial-gradient(circle at 80% 80%,rgba(255,255,255,.07) 0%,transparent 50%); }
  .login-card {
    background:var(--card-bg); border-radius:24px; padding:48px 40px;
    width:100%; max-width:420px; box-shadow:var(--shadow-lg);
    position:relative; z-index:1; border:1px solid rgba(201,168,76,.2);
    animation:fadeIn .4s ease;
  }
  .login-logo { text-align:center; margin-bottom:32px; }
  .login-logo-icon {
    width:72px; height:72px; background:linear-gradient(135deg,var(--emerald),var(--emerald-light));
    border-radius:20px; display:flex; align-items:center; justify-content:center;
    margin:0 auto 16px; box-shadow:0 8px 24px rgba(13,122,85,.3);
  }
  .login-logo h1 { font-family:'Amiri',serif; font-size:28px; color:var(--emerald-dark); }
  .login-logo p { color:var(--ink-muted); font-size:13px; margin-top:4px; }
  .login-tabs { display:flex; gap:6px; background:var(--cream-dark); border-radius:10px; padding:4px; margin-bottom:24px; }
  .login-tab {
    flex:1; padding:8px; border:none; border-radius:8px; font-family:'Plus Jakarta Sans',sans-serif;
    font-size:13px; font-weight:600; cursor:pointer; transition:all .2s; background:transparent; color:var(--ink-muted);
  }
  .login-tab.active { background:var(--emerald); color:white; box-shadow:0 2px 8px rgba(13,122,85,.3); }
  .input-group { margin-bottom:16px; }
  .input-group label { display:block; font-size:13px; font-weight:600; color:var(--ink-soft); margin-bottom:6px; }
  .input-group input {
    width:100%; padding:12px 16px; border:1.5px solid var(--cream-dark); border-radius:var(--radius-sm);
    font-family:'Plus Jakarta Sans',sans-serif; font-size:14px; color:var(--ink);
    background:var(--cream); outline:none; transition:border-color .2s;
  }
  .input-group input:focus { border-color:var(--emerald); background:white; }
  .btn-primary {
    width:100%; padding:13px; background:linear-gradient(135deg,var(--emerald),var(--emerald-light));
    color:white; border:none; border-radius:var(--radius-sm); font-family:'Plus Jakarta Sans',sans-serif;
    font-size:15px; font-weight:700; cursor:pointer; transition:all .2s;
    box-shadow:0 4px 16px rgba(13,122,85,.3); display:flex; align-items:center; justify-content:center; gap:8px;
  }
  .btn-primary:hover { transform:translateY(-1px); box-shadow:0 6px 20px rgba(13,122,85,.4); }
  .btn-primary:disabled { opacity:.6; cursor:not-allowed; transform:none; }
  .auth-switch { font-size:13px; color:var(--ink-muted); text-align:center; margin-top:16px; }
  .auth-switch a { color:var(--emerald); font-weight:600; cursor:pointer; }
  .err-msg { padding:10px 14px; background:rgba(220,38,38,.08); border:1px solid rgba(220,38,38,.2);
    border-radius:8px; color:#dc2626; font-size:13px; margin-bottom:12px; }

  /* LAYOUT */
  .main-layout { display:flex; min-height:100vh; }
  .sidebar {
    width:240px; background:linear-gradient(180deg,var(--emerald-dark) 0%,var(--emerald) 100%);
    display:flex; flex-direction:column; position:fixed; height:100vh; z-index:100;
  }
  .sidebar-header { padding:24px 20px; border-bottom:1px solid rgba(255,255,255,.1); }
  .sidebar-logo { display:flex; align-items:center; gap:12px; }
  .sidebar-logo-icon { width:40px; height:40px; background:rgba(255,255,255,.15); border-radius:10px; display:flex; align-items:center; justify-content:center; }
  .sidebar-logo h2 { font-family:'Amiri',serif; color:white; font-size:20px; }
  .sidebar-user { padding:16px 20px; background:rgba(255,255,255,.08); border-bottom:1px solid rgba(255,255,255,.1); }
  .sidebar-user-name { color:white; font-weight:600; font-size:14px; }
  .sidebar-user-role { display:inline-block; margin-top:4px; padding:2px 10px; background:var(--gold); color:var(--ink); border-radius:20px; font-size:11px; font-weight:700; text-transform:uppercase; }
  .sidebar-nav { flex:1; padding:16px 12px; overflow-y:auto; }
  .nav-item {
    display:flex; align-items:center; gap:12px; padding:10px 12px; border-radius:10px;
    cursor:pointer; transition:all .2s; margin-bottom:4px; color:rgba(255,255,255,.7);
    font-size:14px; font-weight:500; border:none; background:transparent; width:100%; text-align:left;
  }
  .nav-item:hover { background:rgba(255,255,255,.1); color:white; }
  .nav-item.active { background:rgba(255,255,255,.18); color:white; font-weight:600; }
  .nav-item .badge { margin-left:auto; background:#ef4444; color:white; border-radius:10px; font-size:10px; font-weight:700; padding:1px 7px; }
  .sidebar-footer { padding:16px 12px; border-top:1px solid rgba(255,255,255,.1); }
  .btn-logout {
    display:flex; align-items:center; gap:10px; width:100%; padding:10px 12px;
    background:rgba(255,255,255,.08); border:none; border-radius:10px;
    color:rgba(255,255,255,.8); font-size:14px; cursor:pointer; transition:all .2s; font-family:'Plus Jakarta Sans',sans-serif;
  }
  .btn-logout:hover { background:rgba(255,100,100,.2); color:white; }
  .main-content { flex:1; margin-left:240px; padding:32px; min-height:100vh; animation:fadeIn .3s ease; }
  .page-header { margin-bottom:28px; }
  .page-title { font-size:26px; font-weight:700; color:var(--ink); }
  .page-subtitle { color:var(--ink-muted); font-size:14px; margin-top:4px; }

  /* CARDS */
  .card { background:var(--card-bg); border-radius:var(--radius); padding:24px; box-shadow:var(--shadow); border:1px solid rgba(13,122,85,.07); }
  .card-title { font-size:15px; font-weight:700; color:var(--ink); margin-bottom:20px; display:flex; align-items:center; gap:8px; }
  .grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:20px; }
  .grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:20px; }
  .grid-4 { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; }
  .stat-card { background:var(--card-bg); border-radius:var(--radius); padding:20px; box-shadow:var(--shadow); border:1px solid rgba(13,122,85,.07); display:flex; align-items:center; gap:16px; }
  .stat-icon { width:52px; height:52px; border-radius:14px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .stat-icon.emerald { background:linear-gradient(135deg,var(--emerald),var(--emerald-light)); }
  .stat-icon.gold { background:linear-gradient(135deg,#b8862a,var(--gold)); }
  .stat-icon.blue { background:linear-gradient(135deg,#1d6fa4,#3b9fd8); }
  .stat-icon.purple { background:linear-gradient(135deg,#6b21a8,#a855f7); }
  .stat-value { font-size:28px; font-weight:800; color:var(--ink); line-height:1; }
  .stat-label { font-size:12px; color:var(--ink-muted); font-weight:500; margin-top:4px; }

  /* TABLE */
  .table-wrap { overflow-x:auto; border-radius:var(--radius-sm); }
  table { width:100%; border-collapse:collapse; font-size:13px; }
  th { padding:10px 14px; background:var(--cream-dark); color:var(--ink-soft); font-weight:700; text-align:left; }
  td { padding:12px 14px; border-bottom:1px solid var(--cream-dark); color:var(--ink); }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:rgba(13,122,85,.03); }
  .badge-jenis { display:inline-block; padding:3px 10px; border-radius:20px; font-size:11px; font-weight:700; }
  .badge-ziyadah { background:rgba(13,122,85,.12); color:var(--emerald-dark); }
  .badge-murojaah { background:rgba(201,168,76,.2); color:#8a6a1a; }
  .badge-nilai { display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; border-radius:50%; font-weight:800; font-size:13px; }
  .nilai-90 { background:rgba(13,122,85,.15); color:var(--emerald-dark); }
  .nilai-80 { background:rgba(201,168,76,.2); color:#8a6a1a; }
  .nilai-70 { background:rgba(239,68,68,.15); color:#991b1b; }

  /* FORM */
  .form-row { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:16px; }
  .form-group { margin-bottom:16px; }
  .form-group label { display:block; font-size:13px; font-weight:600; color:var(--ink-soft); margin-bottom:6px; }
  .form-group select,.form-group input,.form-group textarea {
    width:100%; padding:11px 14px; border:1.5px solid var(--cream-dark); border-radius:var(--radius-sm);
    font-family:'Plus Jakarta Sans',sans-serif; font-size:14px; color:var(--ink);
    background:var(--cream); outline:none; transition:border-color .2s;
  }
  .form-group select:focus,.form-group input:focus,.form-group textarea:focus { border-color:var(--emerald); background:white; }
  .btn-submit {
    padding:11px 28px; background:linear-gradient(135deg,var(--emerald),var(--emerald-light));
    color:white; border:none; border-radius:var(--radius-sm); font-family:'Plus Jakarta Sans',sans-serif;
    font-size:14px; font-weight:700; cursor:pointer; transition:all .2s;
    box-shadow:0 3px 12px rgba(13,122,85,.3); display:inline-flex; align-items:center; gap:8px;
  }
  .btn-submit:hover { transform:translateY(-1px); }
  .btn-submit:disabled { opacity:.6; cursor:not-allowed; transform:none; }
  .success-msg { padding:12px 16px; background:rgba(13,122,85,.1); border:1px solid rgba(13,122,85,.2); border-radius:var(--radius-sm); color:var(--emerald-dark); font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; margin-bottom:16px; }

  /* MISC */
  .progress-bar-wrap { background:var(--cream-dark); border-radius:10px; height:8px; overflow:hidden; }
  .progress-bar-fill { height:100%; border-radius:10px; background:linear-gradient(90deg,var(--emerald),var(--emerald-light)); transition:width .6s; }
  .notif-item { display:flex; gap:14px; padding:14px 0; border-bottom:1px solid var(--cream-dark); }
  .notif-item:last-child { border-bottom:none; }
  .notif-dot { width:10px; height:10px; border-radius:50%; flex-shrink:0; margin-top:5px; background:var(--emerald); }
  .notif-dot.read { background:var(--cream-dark); }
  .notif-msg { font-size:14px; color:var(--ink); }
  .notif-time { font-size:12px; color:var(--ink-muted); margin-top:3px; }
  .arabic-header { text-align:center; padding:12px; background:linear-gradient(90deg,transparent,rgba(201,168,76,.1),transparent); border-radius:8px; margin-bottom:20px; }
  .arabic-text { font-family:'Amiri',serif; font-size:22px; color:var(--emerald-dark); }
  .arabic-sub { font-size:11px; color:var(--ink-muted); margin-top:4px; font-style:italic; }
  .student-card { background:var(--card-bg); border-radius:var(--radius); padding:20px; box-shadow:var(--shadow); border:1px solid rgba(13,122,85,.07); display:flex; flex-direction:column; gap:14px; }
  .student-avatar { width:48px; height:48px; background:linear-gradient(135deg,var(--emerald),var(--emerald-light)); border-radius:12px; display:flex; align-items:center; justify-content:center; color:white; font-weight:800; font-size:18px; }
  .empty-state { text-align:center; padding:48px 20px; color:var(--ink-muted); }
  .tab-bar { display:inline-flex; gap:4px; background:var(--cream-dark); padding:4px; border-radius:10px; margin-bottom:20px; }
  .tab-btn { padding:8px 18px; border:none; border-radius:8px; font-family:'Plus Jakarta Sans',sans-serif; font-size:13px; font-weight:600; cursor:pointer; transition:all .2s; background:transparent; color:var(--ink-muted); }
  .tab-btn.active { background:var(--emerald); color:white; box-shadow:0 2px 8px rgba(13,122,85,.25); }
  .loading-screen { display:flex; align-items:center; justify-content:center; min-height:100vh; flex-direction:column; gap:16px; color:var(--emerald); }
  .register-link { color:var(--emerald); font-weight:700; cursor:pointer; }

  @media(max-width:768px){
    .sidebar{width:200px}
    .main-content{margin-left:200px;padding:20px}
    .grid-4{grid-template-columns:1fr 1fr}
    .grid-3{grid-template-columns:1fr 1fr}
    .grid-2{grid-template-columns:1fr}
    .form-row{grid-template-columns:1fr}
  }
`;

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const getNilaiClass = (n) => n >= 90 ? "nilai-90" : n >= 80 ? "nilai-80" : "nilai-70";
const formatDate = (d) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
const formatTime = (d) => new Date(d).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

// ─── AUTH SCREEN ──────────────────────────────────────────────────────────────
function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login"); // login | register
  const [role, setRole] = useState("guru");
  const [form, setForm] = useState({ nama: "", email: "", password: "", kelas: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setLoading(true); setError("");
    const { data, error: err } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password });
    if (err) { setError(err.message); setLoading(false); return; }
    // Fetch profile
    const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single();
    onLogin({ ...data.user, ...profile });
    setLoading(false);
  };

  const handleRegister = async () => {
    if (!form.nama || !form.email || !form.password) { setError("Semua field wajib diisi"); return; }
    setLoading(true); setError("");
    const { data, error: err } = await supabase.auth.signUp({
      email: form.email, password: form.password,
      options: { data: { nama: form.nama, role } }
    });
    if (err) { setError(err.message); setLoading(false); return; }
    // Update kelas if siswa
    if (role === "siswa" && form.kelas) {
      await supabase.from("profiles").update({ kelas: form.kelas }).eq("id", data.user.id);
    }
    setError(""); setMode("login");
    alert("Akun berhasil dibuat! Silakan login.");
    setLoading(false);
  };

  return (
    <div className="login-screen" style={{ position: "relative" }}>
      <div className="login-bg-deco" />
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon"><Icon name="book" size={32} color="white" /></div>
          <h1>HafalanKu</h1>
          <p>Monitoring Hafalan Al-Qur'an Digital</p>
        </div>

        {mode === "login" ? (
          <>
            <div className="login-tabs">
              {["guru", "siswa", "ortu"].map(r => (
                <button key={r} className={`login-tab ${role === r ? "active" : ""}`} onClick={() => setRole(r)}>
                  {r === "guru" ? "Guru" : r === "siswa" ? "Siswa" : "Orang Tua"}
                </button>
              ))}
            </div>
            <div className="input-group"><label>Email</label>
              <input type="email" placeholder="Masukkan email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="input-group"><label>Password</label>
              <input type="password" placeholder="Masukkan password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                onKeyDown={e => e.key === "Enter" && handleLogin()} />
            </div>
            {error && <div className="err-msg">{error}</div>}
            <button className="btn-primary" onClick={handleLogin} disabled={loading}>
              {loading ? <><Icon name="loader" size={16} /> Memuat...</> : "Masuk"}
            </button>
            <p className="auth-switch">Belum punya akun? <a onClick={() => { setMode("register"); setError(""); }}>Daftar</a></p>
          </>
        ) : (
          <>
            <div className="login-tabs">
              {["guru", "siswa", "ortu"].map(r => (
                <button key={r} className={`login-tab ${role === r ? "active" : ""}`} onClick={() => setRole(r)}>
                  {r === "guru" ? "Guru" : r === "siswa" ? "Siswa" : "Orang Tua"}
                </button>
              ))}
            </div>
            <div className="input-group"><label>Nama Lengkap</label>
              <input type="text" placeholder="Nama lengkap" value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} />
            </div>
            <div className="input-group"><label>Email</label>
              <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="input-group"><label>Password</label>
              <input type="password" placeholder="Min. 6 karakter" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
            {role === "siswa" && (
              <div className="input-group"><label>Kelas</label>
                <input type="text" placeholder="Contoh: 5A" value={form.kelas} onChange={e => setForm({ ...form, kelas: e.target.value })} />
              </div>
            )}
            {error && <div className="err-msg">{error}</div>}
            <button className="btn-primary" onClick={handleRegister} disabled={loading}>
              {loading ? <><Icon name="loader" size={16} /> Mendaftar...</> : "Daftar"}
            </button>
            <p className="auth-switch">Sudah punya akun? <a onClick={() => { setMode("login"); setError(""); }}>Login</a></p>
          </>
        )}
      </div>
    </div>
  );
}

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
function Sidebar({ user, activePage, setActivePage, onLogout, notifCount }) {
  const navGuru = [
    { id: "dashboard", label: "Dashboard", icon: "home" },
    { id: "setoran", label: "Input Setoran", icon: "plus" },
    { id: "siswa", label: "Data Siswa", icon: "user" },
    { id: "laporan", label: "Laporan", icon: "list" },
    { id: "notifikasi", label: "Notifikasi", icon: "bell", badge: notifCount },
  ];
  const navSiswa = [
    { id: "dashboard", label: "Dashboard", icon: "home" },
    { id: "progress", label: "Progress Saya", icon: "chart" },
    { id: "riwayat", label: "Riwayat Setoran", icon: "list" },
    { id: "notifikasi", label: "Notifikasi", icon: "bell", badge: notifCount },
  ];
  const navOrtu = [
    { id: "dashboard", label: "Dashboard", icon: "home" },
    { id: "progress", label: "Progress Anak", icon: "chart" },
    { id: "riwayat", label: "Riwayat Setoran", icon: "list" },
    { id: "notifikasi", label: "Notifikasi", icon: "bell", badge: notifCount },
  ];
  const nav = user.role === "guru" ? navGuru : user.role === "siswa" ? navSiswa : navOrtu;
  const roleLabel = { guru: "Guru", siswa: "Siswa", ortu: "Orang Tua" }[user.role];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon"><Icon name="book" size={20} color="white" /></div>
          <h2>HafalanKu</h2>
        </div>
      </div>
      <div className="sidebar-user">
        <div className="sidebar-user-name">{user.nama}</div>
        <span className="sidebar-user-role">{roleLabel}</span>
      </div>
      <nav className="sidebar-nav">
        {nav.map(item => (
          <button key={item.id} className={`nav-item ${activePage === item.id ? "active" : ""}`} onClick={() => setActivePage(item.id)}>
            <Icon name={item.icon} size={18} />{item.label}
            {item.badge > 0 && <span className="badge">{item.badge}</span>}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button className="btn-logout" onClick={onLogout}><Icon name="logout" size={16} /><span>Keluar</span></button>
      </div>
    </div>
  );
}

// ─── DASHBOARD GURU ──────────────────────────────────────────────────────────
function DashboardGuru({ user }) {
  const [stats, setStats] = useState({ totalSiswa: 0, totalSetoran: 0, avgNilai: 0, ziyadah: 0 });
  const [recentSetoran, setRecentSetoran] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [{ count: totalSiswa }, { data: allSetoran }] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "siswa"),
        supabase.from("setoran").select("*, profiles!setoran_siswa_id_fkey(nama)").order("created_at", { ascending: false }),
      ]);
      const setoran = allSetoran || [];
      const avg = setoran.length ? Math.round(setoran.reduce((a, s) => a + s.nilai, 0) / setoran.length) : 0;
      const ziyadah = setoran.filter(s => s.jenis === "Ziyadah").length;
      setStats({ totalSiswa: totalSiswa || 0, totalSetoran: setoran.length, avgNilai: avg, ziyadah });
      setRecentSetoran(setoran.slice(0, 5));
      // Chart
      const surahCount = {};
      setoran.forEach(s => { surahCount[s.surah] = (surahCount[s.surah] || 0) + 1; });
      setChartData(Object.entries(surahCount).slice(0, 6).map(([surah, count]) => ({ surah: surah.slice(0, 8), count })));
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="loading-screen"><Icon name="loader" size={32} /><p>Memuat data...</p></div>;

  return (
    <div>
      <div className="arabic-header">
        <div className="arabic-text">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</div>
        <div className="arabic-sub">Bismillahirrahmanirrahim</div>
      </div>
      <div className="page-header">
        <div className="page-title">Dashboard Guru</div>
        <div className="page-subtitle">Selamat datang, {user.nama}! Pantau perkembangan hafalan santri.</div>
      </div>
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card"><div className="stat-icon emerald"><Icon name="user" size={22} color="white" /></div>
          <div><div className="stat-value">{stats.totalSiswa}</div><div className="stat-label">Total Siswa</div></div></div>
        <div className="stat-card"><div className="stat-icon gold"><Icon name="book" size={22} color="white" /></div>
          <div><div className="stat-value">{stats.totalSetoran}</div><div className="stat-label">Total Setoran</div></div></div>
        <div className="stat-card"><div className="stat-icon blue"><Icon name="star" size={22} color="white" /></div>
          <div><div className="stat-value">{stats.avgNilai}</div><div className="stat-label">Rata-rata Nilai</div></div></div>
        <div className="stat-card"><div className="stat-icon purple"><Icon name="award" size={22} color="white" /></div>
          <div><div className="stat-value">{stats.ziyadah}</div><div className="stat-label">Hafalan Baru</div></div></div>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-title"><Icon name="chart" size={16} color="var(--emerald)" /> Setoran per Surah</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <XAxis dataKey="surah" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip />
              <Bar dataKey="count" fill="var(--emerald)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-title"><Icon name="list" size={16} color="var(--emerald)" /> Setoran Terbaru</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Siswa</th><th>Surah</th><th>Jenis</th><th>Nilai</th></tr></thead>
              <tbody>
                {recentSetoran.map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.profiles?.nama || "-"}</strong></td>
                    <td>{s.surah}</td>
                    <td><span className={`badge-jenis ${s.jenis === "Ziyadah" ? "badge-ziyadah" : "badge-murojaah"}`}>{s.jenis}</span></td>
                    <td><span className={`badge-nilai ${getNilaiClass(s.nilai)}`}>{s.nilai}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── INPUT SETORAN (GURU) ────────────────────────────────────────────────────
function InputSetoran({ user }) {
  const [siswaList, setSiswaList] = useState([]);
  const [form, setForm] = useState({ siswaId: "", surah: "", jenis: "Ziyadah", nilai: "", catatan: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    supabase.from("profiles").select("id,nama,kelas,ortu_id").eq("role", "siswa").then(({ data }) => setSiswaList(data || []));
  }, []);

  const handleSubmit = async () => {
    if (!form.siswaId || !form.surah || !form.nilai) return;
    setLoading(true);
    // Insert setoran
    await supabase.from("setoran").insert({
      siswa_id: form.siswaId, guru_id: user.id,
      surah: form.surah, jenis: form.jenis,
      nilai: parseInt(form.nilai), catatan: form.catatan,
    });
    // Notif ke orang tua
    const siswa = siswaList.find(s => s.id === form.siswaId);
    if (siswa?.ortu_id) {
      await supabase.from("notifikasi").insert({
        user_id: siswa.ortu_id,
        pesan: `${siswa.nama} berhasil setor ${form.surah} (${form.jenis}) dengan nilai ${form.nilai}`,
      });
    }
    // Notif ke siswa
    await supabase.from("notifikasi").insert({
      user_id: form.siswaId,
      pesan: `Setoran ${form.surah} (${form.jenis}) dicatat. Nilai: ${form.nilai}. ${form.catatan ? `Catatan: ${form.catatan}` : ""}`,
    });
    setForm({ siswaId: "", surah: "", jenis: "Ziyadah", nilai: "", catatan: "" });
    setSuccess(true); setTimeout(() => setSuccess(false), 3000);
    setLoading(false);
  };

  return (
    <div>
      <div className="page-header"><div className="page-title">Input Setoran</div><div className="page-subtitle">Catat setoran hafalan siswa (Ziyadah & Murojaah)</div></div>
      <div className="card" style={{ maxWidth: 600 }}>
        {success && <div className="success-msg"><Icon name="check" size={16} /> Setoran berhasil disimpan ke database!</div>}
        <div className="form-row">
          <div className="form-group"><label>Pilih Siswa</label>
            <select value={form.siswaId} onChange={e => setForm({ ...form, siswaId: e.target.value })}>
              <option value="">-- Pilih Siswa --</option>
              {siswaList.map(s => <option key={s.id} value={s.id}>{s.nama} {s.kelas ? `(${s.kelas})` : ""}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Jenis Setoran</label>
            <select value={form.jenis} onChange={e => setForm({ ...form, jenis: e.target.value })}>
              <option value="Ziyadah">Ziyadah (Hafalan Baru)</option>
              <option value="Murojaah">Murojaah (Mengulang)</option>
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Surah</label>
            <select value={form.surah} onChange={e => setForm({ ...form, surah: e.target.value })}>
              <option value="">-- Pilih Surah --</option>
              {SURAH_LIST.map(s => <option key={s.no} value={s.nama}>{s.nama} ({s.ayat} ayat)</option>)}
            </select>
          </div>
          <div className="form-group"><label>Nilai (0-100)</label>
            <input type="number" min="0" max="100" placeholder="Contoh: 85" value={form.nilai} onChange={e => setForm({ ...form, nilai: e.target.value })} />
          </div>
        </div>
        <div className="form-group"><label>Catatan Guru</label>
          <textarea rows={3} placeholder="Catatan untuk orang tua dan siswa..." value={form.catatan} onChange={e => setForm({ ...form, catatan: e.target.value })} />
        </div>
        <button className="btn-submit" onClick={handleSubmit} disabled={loading}>
          {loading ? <><Icon name="loader" size={14} /> Menyimpan...</> : <><Icon name="check" size={14} /> Simpan Setoran</>}
        </button>
      </div>
    </div>
  );
}

// ─── DATA SISWA (GURU) ───────────────────────────────────────────────────────
function DataSiswa() {
  const [siswaList, setSiswaList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [setoranMap, setSetoranMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data: siswa } = await supabase.from("profiles").select("*").eq("role", "siswa");
      const { data: setoranAll } = await supabase.from("setoran").select("*");
      const map = {};
      (setoranAll || []).forEach(s => { if (!map[s.siswa_id]) map[s.siswa_id] = []; map[s.siswa_id].push(s); });
      setSiswaList(siswa || []); setSetoranMap(map); setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="loading-screen"><Icon name="loader" size={32} /></div>;

  if (selected) {
    const setoran = setoranMap[selected.id] || [];
    const chartData = setoran.map((s, i) => ({ ke: `#${i + 1}`, nilai: s.nilai }));
    const surahUnik = [...new Set(setoran.filter(s => s.jenis === "Ziyadah").map(s => s.surah))];
    return (
      <div>
        <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--emerald)", fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6, marginBottom: 20 }}>← Kembali</button>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
          <div className="student-avatar" style={{ width: 60, height: 60, fontSize: 22 }}>{selected.nama[0]}</div>
          <div><div style={{ fontWeight: 800, fontSize: 20 }}>{selected.nama}</div><div style={{ color: "var(--ink-muted)" }}>Kelas {selected.kelas || "-"}</div></div>
        </div>
        <div className="grid-2">
          <div className="card">
            <div className="card-title"><Icon name="chart" size={16} color="var(--emerald)" /> Tren Nilai</div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--cream-dark)" />
                <XAxis dataKey="ke" tick={{ fontSize: 11 }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11 }} /><Tooltip />
                <Line type="monotone" dataKey="nilai" stroke="var(--emerald)" strokeWidth={2} dot={{ fill: "var(--emerald)" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <div className="card-title"><Icon name="book" size={16} color="var(--gold)" /> Surah Dihafal ({surahUnik.length})</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {surahUnik.map(s => <span key={s} style={{ padding: "5px 12px", background: "rgba(13,122,85,.1)", borderRadius: 20, fontSize: 13, color: "var(--emerald-dark)", fontWeight: 600 }}>{s}</span>)}
            </div>
          </div>
        </div>
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-title"><Icon name="list" size={16} color="var(--emerald)" /> Riwayat Setoran</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Surah</th><th>Jenis</th><th>Nilai</th><th>Catatan</th><th>Tanggal</th></tr></thead>
              <tbody>
                {[...setoran].reverse().map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.surah}</strong></td>
                    <td><span className={`badge-jenis ${s.jenis === "Ziyadah" ? "badge-ziyadah" : "badge-murojaah"}`}>{s.jenis}</span></td>
                    <td><span className={`badge-nilai ${getNilaiClass(s.nilai)}`}>{s.nilai}</span></td>
                    <td style={{ fontSize: 12, color: "var(--ink-muted)" }}>{s.catatan || "-"}</td>
                    <td>{formatDate(s.tanggal || s.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header"><div className="page-title">Data Siswa</div><div className="page-subtitle">Klik siswa untuk lihat detail hafalan</div></div>
      <div className="grid-3">
        {siswaList.map(s => {
          const setoran = setoranMap[s.id] || [];
          const avg = setoran.length ? Math.round(setoran.reduce((a, x) => a + x.nilai, 0) / setoran.length) : 0;
          const surahUnik = [...new Set(setoran.filter(x => x.jenis === "Ziyadah").map(x => x.surah))].length;
          return (
            <div key={s.id} className="student-card">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div className="student-avatar">{s.nama[0]}</div>
                <div><div style={{ fontWeight: 700, fontSize: 15 }}>{s.nama}</div><div style={{ fontSize: 12, color: "var(--ink-muted)" }}>Kelas {s.kelas || "-"}</div></div>
              </div>
              <div style={{ display: "flex", gap: 16 }}>
                <div style={{ textAlign: "center" }}><div style={{ fontWeight: 800, fontSize: 20, color: "var(--emerald)" }}>{surahUnik}</div><div style={{ fontSize: 11, color: "var(--ink-muted)" }}>Surah</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontWeight: 800, fontSize: 20, color: "var(--gold)" }}>{avg}</div><div style={{ fontSize: 11, color: "var(--ink-muted)" }}>Rata Nilai</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontWeight: 800, fontSize: 20, color: "#6b21a8" }}>{setoran.length}</div><div style={{ fontSize: 11, color: "var(--ink-muted)" }}>Setoran</div></div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: "var(--ink-muted)", marginBottom: 6 }}>Progress ({surahUnik}/114 Surah)</div>
                <div className="progress-bar-wrap"><div className="progress-bar-fill" style={{ width: `${Math.min((surahUnik / 114) * 100, 100)}%` }} /></div>
              </div>
              <button className="btn-submit" style={{ width: "100%", justifyContent: "center" }} onClick={() => setSelected(s)}>
                <Icon name="eye" size={14} /> Lihat Detail
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── LAPORAN ─────────────────────────────────────────────────────────────────
function Laporan() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data: siswa } = await supabase.from("profiles").select("*").eq("role", "siswa");
      const { data: setoranAll } = await supabase.from("setoran").select("*");
      const rows = (siswa || []).map(s => {
        const st = (setoranAll || []).filter(x => x.siswa_id === s.id);
        const ziyadah = st.filter(x => x.jenis === "Ziyadah").length;
        const murojaah = st.filter(x => x.jenis === "Murojaah").length;
        const avg = st.length ? Math.round(st.reduce((a, x) => a + x.nilai, 0) / st.length) : 0;
        const surahUnik = [...new Set(st.filter(x => x.jenis === "Ziyadah").map(x => x.surah))];
        return { ...s, ziyadah, murojaah, avg, surahUnik, total: st.length };
      });
      setData(rows); setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="loading-screen"><Icon name="loader" size={32} /></div>;

  return (
    <div>
      <div className="page-header"><div className="page-title">Laporan Hafalan</div><div className="page-subtitle">Rekap lengkap perkembangan hafalan semua siswa</div></div>
      <div className="card">
        <div className="card-title"><Icon name="award" size={16} color="var(--emerald)" /> Rekap Per Siswa</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Nama</th><th>Kelas</th><th>Ziyadah</th><th>Murojaah</th><th>Total</th><th>Rata Nilai</th><th>Surah Dihafal</th></tr></thead>
            <tbody>
              {data.map(s => (
                <tr key={s.id}>
                  <td><strong>{s.nama}</strong></td><td>{s.kelas || "-"}</td>
                  <td><span className="badge-jenis badge-ziyadah">{s.ziyadah}x</span></td>
                  <td><span className="badge-jenis badge-murojaah">{s.murojaah}x</span></td>
                  <td>{s.total}</td>
                  <td><span className={`badge-nilai ${getNilaiClass(s.avg)}`}>{s.avg}</span></td>
                  <td style={{ fontSize: 12, color: "var(--ink-muted)" }}>{s.surahUnik.join(", ") || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── PROGRESS (SISWA / ORTU) ─────────────────────────────────────────────────
function ProgressPage({ user }) {
  const [setoran, setSetoran] = useState([]);
  const [anakProfile, setAnakProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const siswaId = user.role === "siswa" ? user.id : user.anak_id;

  useEffect(() => {
    const load = async () => {
      if (user.role === "ortu" && user.anak_id) {
        const { data } = await supabase.from("profiles").select("*").eq("id", user.anak_id).single();
        setAnakProfile(data);
      }
      const { data } = await supabase.from("setoran").select("*").eq("siswa_id", siswaId).order("created_at");
      setSetoran(data || []); setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="loading-screen"><Icon name="loader" size={32} /></div>;

  const surahDihafal = [...new Set(setoran.filter(s => s.jenis === "Ziyadah").map(s => s.surah))];
  const avg = setoran.length ? Math.round(setoran.reduce((a, s) => a + s.nilai, 0) / setoran.length) : 0;
  const nilaiData = setoran.map((s, i) => ({ ke: `#${i + 1}`, nilai: s.nilai }));
  const title = user.role === "siswa" ? "Progress Saya" : `Progress ${anakProfile?.nama || "Anak"}`;

  return (
    <div>
      <div className="page-header"><div className="page-title">{title}</div><div className="page-subtitle">Perkembangan hafalan Al-Qur'an</div></div>
      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="stat-card"><div className="stat-icon emerald"><Icon name="book" size={22} color="white" /></div>
          <div><div className="stat-value">{surahDihafal.length}</div><div className="stat-label">Surah Dihafal</div></div></div>
        <div className="stat-card"><div className="stat-icon gold"><Icon name="star" size={22} color="white" /></div>
          <div><div className="stat-value">{avg}</div><div className="stat-label">Rata-rata Nilai</div></div></div>
        <div className="stat-card"><div className="stat-icon blue"><Icon name="award" size={22} color="white" /></div>
          <div><div className="stat-value">{setoran.length}</div><div className="stat-label">Total Setoran</div></div></div>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-title"><Icon name="chart" size={16} color="var(--emerald)" /> Tren Nilai</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={nilaiData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--cream-dark)" />
              <XAxis dataKey="ke" tick={{ fontSize: 11 }} /><YAxis domain={[60, 100]} tick={{ fontSize: 11 }} /><Tooltip />
              <Line type="monotone" dataKey="nilai" stroke="var(--emerald)" strokeWidth={2} dot={{ fill: "var(--emerald)" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-title"><Icon name="book" size={16} color="var(--gold)" /> Surah yang Dihafal</div>
          {surahDihafal.length === 0 ? <div className="empty-state"><p>Belum ada hafalan</p></div> : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {surahDihafal.map(s => <span key={s} style={{ padding: "5px 12px", background: "rgba(13,122,85,.1)", borderRadius: 20, fontSize: 13, color: "var(--emerald-dark)", fontWeight: 600 }}>{s}</span>)}
            </div>
          )}
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 13, color: "var(--ink-muted)", marginBottom: 8 }}>Progress ({surahDihafal.length}/114 Surah)</div>
            <div className="progress-bar-wrap" style={{ height: 12 }}><div className="progress-bar-fill" style={{ width: `${Math.min((surahDihafal.length / 114) * 100, 100)}%` }} /></div>
            <div style={{ fontSize: 12, color: "var(--emerald)", fontWeight: 700, marginTop: 6 }}>{Math.round((surahDihafal.length / 114) * 100)}%</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── RIWAYAT ─────────────────────────────────────────────────────────────────
function RiwayatSetoran({ user }) {
  const [setoran, setSetoran] = useState([]);
  const [filter, setFilter] = useState("semua");
  const [loading, setLoading] = useState(true);
  const siswaId = user.role === "siswa" ? user.id : user.anak_id;

  useEffect(() => {
    supabase.from("setoran").select("*").eq("siswa_id", siswaId).order("created_at", { ascending: false })
      .then(({ data }) => { setSetoran(data || []); setLoading(false); });
  }, []);

  const filtered = filter === "semua" ? setoran : setoran.filter(s => s.jenis === filter);
  if (loading) return <div className="loading-screen"><Icon name="loader" size={32} /></div>;

  return (
    <div>
      <div className="page-header"><div className="page-title">Riwayat Setoran</div><div className="page-subtitle">Semua catatan setoran hafalan</div></div>
      <div className="tab-bar">
        {["semua", "Ziyadah", "Murojaah"].map(f => (
          <button key={f} className={`tab-btn ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f === "semua" ? "Semua" : f}</button>
        ))}
      </div>
      <div className="card">
        {filtered.length === 0 ? <div className="empty-state"><p>Belum ada setoran</p></div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Surah</th><th>Jenis</th><th>Nilai</th><th>Catatan Guru</th><th>Tanggal</th></tr></thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.surah}</strong></td>
                    <td><span className={`badge-jenis ${s.jenis === "Ziyadah" ? "badge-ziyadah" : "badge-murojaah"}`}>{s.jenis}</span></td>
                    <td><span className={`badge-nilai ${getNilaiClass(s.nilai)}`}>{s.nilai}</span></td>
                    <td style={{ fontSize: 12, color: "var(--ink-muted)" }}>{s.catatan || "-"}</td>
                    <td>{formatDate(s.tanggal || s.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── NOTIFIKASI ───────────────────────────────────────────────────────────────
function NotifikasiPage({ user, onRead }) {
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("notifikasi").select("*").eq("user_id", user.id).order("created_at", { ascending: false })
      .then(({ data }) => { setNotifs(data || []); setLoading(false); });
  }, []);

  const markAllRead = async () => {
    await supabase.from("notifikasi").update({ dibaca: true }).eq("user_id", user.id);
    setNotifs(notifs.map(n => ({ ...n, dibaca: true })));
    onRead();
  };

  if (loading) return <div className="loading-screen"><Icon name="loader" size={32} /></div>;

  return (
    <div>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div><div className="page-title">Notifikasi</div><div className="page-subtitle">Pemberitahuan terbaru</div></div>
        {notifs.some(n => !n.dibaca) && (
          <button className="btn-submit" onClick={markAllRead}><Icon name="check" size={14} /> Tandai Dibaca</button>
        )}
      </div>
      <div className="card">
        {notifs.length === 0 ? <div className="empty-state"><p>Belum ada notifikasi</p></div> :
          notifs.map(n => (
            <div key={n.id} className="notif-item">
              <div className={`notif-dot ${n.dibaca ? "read" : ""}`} />
              <div>
                <div className="notif-msg" style={{ fontWeight: n.dibaca ? 400 : 600 }}>{n.pesan}</div>
                <div className="notif-time">{formatDate(n.created_at)} · {formatTime(n.created_at)}</div>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");
  const [notifCount, setNotifCount] = useState(0);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    // Check existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        const { data: profile } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();
        if (profile) setUser({ ...session.user, ...profile });
      }
      setAuthLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    // Load notif count
    const loadCount = () => {
      supabase.from("notifikasi").select("*", { count: "exact", head: true }).eq("user_id", user.id).eq("dibaca", false)
        .then(({ count }) => setNotifCount(count || 0));
    };
    loadCount();
    // Realtime subscription for new notifs
    const channel = supabase.channel("notif-" + user.id)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifikasi", filter: `user_id=eq.${user.id}` },
        () => loadCount())
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [user]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null); setActivePage("dashboard");
  };

  const renderPage = () => {
    if (user.role === "guru") {
      if (activePage === "dashboard") return <DashboardGuru user={user} />;
      if (activePage === "setoran") return <InputSetoran user={user} />;
      if (activePage === "siswa") return <DataSiswa />;
      if (activePage === "laporan") return <Laporan />;
      if (activePage === "notifikasi") return <NotifikasiPage user={user} onRead={() => setNotifCount(0)} />;
    }
    if (user.role === "siswa" || user.role === "ortu") {
      if (activePage === "dashboard" || activePage === "progress") return <ProgressPage user={user} />;
      if (activePage === "riwayat") return <RiwayatSetoran user={user} />;
      if (activePage === "notifikasi") return <NotifikasiPage user={user} onRead={() => setNotifCount(0)} />;
    }
  };

  if (authLoading) return (
    <>
      <style>{styles}</style>
      <div className="loading-screen"><Icon name="loader" size={40} color="var(--emerald)" /><p style={{ color: "var(--emerald)", fontWeight: 600 }}>Memuat HafalanKu...</p></div>
    </>
  );

  return (
    <>
      <style>{styles}</style>
      <div className="app-wrap">
        {!user ? (
          <AuthScreen onLogin={(u) => { setUser(u); setActivePage("dashboard"); }} />
        ) : (
          <div className="main-layout">
            <Sidebar user={user} activePage={activePage} setActivePage={setActivePage} onLogout={handleLogout} notifCount={notifCount} />
            <main className="main-content">{renderPage()}</main>
          </div>
        )}
      </div>
    </>
  );
}
