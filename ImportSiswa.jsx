import { useState, useRef } from "react";
import * as Papa from "papaparse";

// ─── STYLES ───────────────────────────────────────────────────────────────────
const importStyles = `
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
  @keyframes slideIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes spin { to{transform:rotate(360deg)} }

  .import-wrap { max-width: 860px; }

  /* STEP INDICATOR */
  .steps { display:flex; align-items:center; gap:0; margin-bottom:32px; }
  .step { display:flex; align-items:center; gap:10px; flex:1; }
  .step-circle {
    width:36px; height:36px; border-radius:50%; display:flex; align-items:center;
    justify-content:center; font-weight:800; font-size:14px; flex-shrink:0;
    border:2px solid var(--cream-dark); background:white; color:var(--ink-muted);
    transition:all .3s;
  }
  .step-circle.active { background:var(--emerald); border-color:var(--emerald); color:white; box-shadow:0 4px 12px rgba(13,122,85,.3); }
  .step-circle.done { background:var(--emerald-dark); border-color:var(--emerald-dark); color:white; }
  .step-label { font-size:13px; font-weight:600; color:var(--ink-muted); }
  .step-label.active { color:var(--emerald-dark); }
  .step-divider { flex:1; height:2px; background:var(--cream-dark); margin:0 8px; }
  .step-divider.done { background:var(--emerald); }

  /* UPLOAD ZONE */
  .upload-zone {
    border:2.5px dashed var(--cream-dark); border-radius:var(--radius);
    padding:48px 32px; text-align:center; cursor:pointer; transition:all .25s;
    background:var(--cream);
  }
  .upload-zone:hover,.upload-zone.drag { border-color:var(--emerald); background:rgba(13,122,85,.04); }
  .upload-icon { width:64px; height:64px; background:linear-gradient(135deg,var(--emerald),var(--emerald-light)); border-radius:18px; display:flex; align-items:center; justify-content:center; margin:0 auto 16px; box-shadow:0 6px 20px rgba(13,122,85,.25); }
  .upload-title { font-size:18px; font-weight:700; color:var(--ink); margin-bottom:8px; }
  .upload-sub { font-size:13px; color:var(--ink-muted); margin-bottom:20px; }
  .btn-choose { padding:10px 24px; background:linear-gradient(135deg,var(--emerald),var(--emerald-light)); color:white; border:none; border-radius:var(--radius-sm); font-family:'Plus Jakarta Sans',sans-serif; font-size:14px; font-weight:700; cursor:pointer; box-shadow:0 3px 12px rgba(13,122,85,.3); }

  /* TEMPLATE */
  .template-info { background:rgba(201,168,76,.08); border:1px solid rgba(201,168,76,.25); border-radius:var(--radius-sm); padding:16px 20px; margin-bottom:24px; }
  .template-info-title { font-weight:700; font-size:14px; color:#7a5a10; margin-bottom:10px; display:flex; align-items:center; gap:8px; }
  .template-cols { display:flex; flex-wrap:wrap; gap:8px; }
  .col-badge { padding:4px 12px; background:white; border:1px solid rgba(201,168,76,.3); border-radius:20px; font-size:12px; font-weight:600; color:#7a5a10; }
  .col-badge.required { background:rgba(13,122,85,.1); border-color:rgba(13,122,85,.2); color:var(--emerald-dark); }
  .btn-download-template { margin-top:12px; padding:8px 18px; background:transparent; border:1.5px solid var(--gold); color:#7a5a10; border-radius:var(--radius-sm); font-size:13px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:6px; font-family:'Plus Jakarta Sans',sans-serif; transition:all .2s; }
  .btn-download-template:hover { background:rgba(201,168,76,.1); }

  /* PREVIEW TABLE */
  .preview-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; }
  .preview-count { font-size:14px; color:var(--ink-muted); }
  .preview-count strong { color:var(--emerald-dark); font-size:20px; }
  .preview-table-wrap { max-height:360px; overflow-y:auto; border-radius:var(--radius-sm); border:1px solid var(--cream-dark); }
  .preview-table-wrap::-webkit-scrollbar { width:6px; }
  .preview-table-wrap::-webkit-scrollbar-track { background:var(--cream); }
  .preview-table-wrap::-webkit-scrollbar-thumb { background:var(--emerald-light); border-radius:3px; }
  .row-valid td { background:white; }
  .row-error td { background:rgba(239,68,68,.04); }
  .row-error td:first-child { border-left:3px solid #ef4444; }
  .error-tag { font-size:10px; color:#dc2626; background:rgba(220,38,38,.1); padding:2px 8px; border-radius:10px; display:inline-block; margin-top:3px; }

  /* SUMMARY */
  .summary-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:24px; }
  .summary-card { padding:18px; border-radius:var(--radius-sm); display:flex; align-items:center; gap:14px; }
  .summary-card.valid { background:rgba(13,122,85,.07); border:1px solid rgba(13,122,85,.15); }
  .summary-card.error { background:rgba(239,68,68,.06); border:1px solid rgba(239,68,68,.15); }
  .summary-card.info { background:rgba(59,159,216,.07); border:1px solid rgba(59,159,216,.2); }
  .summary-card.warn { background:rgba(201,168,76,.1); border:1px solid rgba(201,168,76,.25); }
  .summary-num { font-size:32px; font-weight:800; }
  .summary-num.green { color:var(--emerald-dark); }
  .summary-num.red { color:#dc2626; }
  .summary-num.blue { color:#1d6fa4; }
  .summary-num.gold { color:#8a6a1a; }
  .summary-label { font-size:13px; font-weight:600; color:var(--ink-soft); margin-top:2px; }

  /* PROGRESS */
  .import-progress { animation:slideIn .3s ease; }
  .progress-item { display:flex; align-items:center; gap:12px; padding:10px 0; border-bottom:1px solid var(--cream-dark); }
  .progress-item:last-child { border-bottom:none; }
  .progress-status { width:24px; height:24px; border-radius:50%; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .progress-status.done { background:rgba(13,122,85,.15); }
  .progress-status.loading { background:rgba(201,168,76,.15); }
  .progress-status.pending { background:var(--cream-dark); }
  .progress-status.error { background:rgba(239,68,68,.15); }
  .progress-name { font-size:14px; font-weight:500; flex:1; }
  .progress-info { font-size:12px; color:var(--ink-muted); }
  .spinner { animation:spin 1s linear infinite; }

  /* RESULT */
  .result-banner { text-align:center; padding:32px; animation:slideIn .4s ease; }
  .result-icon { width:80px; height:80px; border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto 16px; }
  .result-icon.success { background:linear-gradient(135deg,var(--emerald),var(--emerald-light)); box-shadow:0 8px 24px rgba(13,122,85,.3); }
  .result-title { font-size:22px; font-weight:800; color:var(--ink); margin-bottom:8px; }
  .result-sub { font-size:14px; color:var(--ink-muted); }
  .credential-list { max-height:280px; overflow-y:auto; margin-top:20px; border-radius:var(--radius-sm); border:1px solid var(--cream-dark); }
  .credential-item { display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px; padding:10px 14px; border-bottom:1px solid var(--cream-dark); font-size:12px; align-items:center; }
  .credential-item:last-child { border-bottom:none; }
  .credential-item:hover { background:rgba(13,122,85,.03); }
  .credential-header { background:var(--cream-dark); font-weight:700; color:var(--ink-soft); font-size:11px; text-transform:uppercase; letter-spacing:.5px; }
  .copy-cred { padding:3px 10px; background:rgba(13,122,85,.1); color:var(--emerald-dark); border:none; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer; }
`;

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Ico = ({ d, size = 20, color = "currentColor", fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth="2">
    <path d={d} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CheckIcon = ({ size = 16, color = "white" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
    <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SpinnerIcon = ({ size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" className="spinner">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round" />
  </svg>
);

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const slugify = (nama) => nama.toLowerCase().replace(/\s+/g, ".").replace(/[^a-z0-9.]/g, "");
const generateEmail = (nis, domain = "hafalanku.sch.id") => `${nis}@${domain}`;
const cleanPhone = (hp) => hp?.toString().replace(/\D/g, "").replace(/^0/, "62").replace(/^62/, "62");
const REQUIRED_COLS = ["nama", "kelas", "nis", "nama_orang_tua", "no_hp_ortu"];

const validateRow = (row, idx) => {
  const errors = [];
  if (!row.nama?.trim()) errors.push("Nama kosong");
  if (!row.kelas?.trim()) errors.push("Kelas kosong");
  if (!row.nis?.toString().trim()) errors.push("NIS kosong");
  if (!row.no_hp_ortu?.toString().trim()) errors.push("No HP kosong");
  const phone = cleanPhone(row.no_hp_ortu?.toString() || "");
  if (phone && phone.length < 10) errors.push("No HP tidak valid");
  return errors;
};

const normalizeHeaders = (headers) => {
  const map = {
    "nama siswa": "nama", "nama": "nama",
    "kelas": "kelas", "kls": "kelas",
    "nis": "nis", "nisn": "nis", "no induk": "nis", "nomor induk": "nis",
    "alamat": "alamat",
    "nama orang tua": "nama_orang_tua", "nama ortu": "nama_orang_tua", "orang tua": "nama_orang_tua",
    "no hp ortu": "no_hp_ortu", "no hp": "no_hp_ortu", "nomor hp": "no_hp_ortu",
    "hp orang tua": "no_hp_ortu", "telp": "no_hp_ortu", "telepon": "no_hp_ortu",
    "no telepon": "no_hp_ortu", "nomor telepon orang tua": "no_hp_ortu",
  };
  return headers.map(h => map[h.toLowerCase().trim()] || h.toLowerCase().trim());
};

const downloadTemplate = () => {
  const csv = [
    "nama,kelas,nis,alamat,nama_orang_tua,no_hp_ortu",
    "Muhammad Farhan,5A,2024001,Jl. Mawar No.1,Bapak Hasan,081234567890",
    "Aisyah Putri,5B,2024002,Jl. Melati No.5,Ibu Sari,082345678901",
    "Ahmad Rizki,6A,2024003,Jl. Kenanga No.3,Bapak Andi,083456789012",
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "template_siswa_hafalanku.csv"; a.click();
  URL.revokeObjectURL(url);
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function ImportSiswa({ supabase, onDone }) {
  const [step, setStep] = useState(1); // 1=upload, 2=preview, 3=importing, 4=done
  const [rows, setRows] = useState([]);
  const [validRows, setValidRows] = useState([]);
  const [errorRows, setErrorRows] = useState([]);
  const [drag, setDrag] = useState(false);
  const [importLog, setImportLog] = useState([]);
  const [credentials, setCredentials] = useState([]);
  const [importStats, setImportStats] = useState({ success: 0, failed: 0 });
  const fileRef = useRef();

  // ── Parse CSV ──
  const parseFile = (file) => {
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h,
      complete: (result) => {
        // Normalize headers
        const normalized = result.data.map(row => {
          const newRow = {};
          const headers = Object.keys(row);
          const normHeaders = normalizeHeaders(headers);
          headers.forEach((h, i) => { newRow[normHeaders[i]] = row[h]; });
          return newRow;
        });
        const valid = [], errors = [];
        normalized.forEach((row, idx) => {
          const errs = validateRow(row, idx);
          if (errs.length === 0) valid.push({ ...row, _idx: idx + 2 });
          else errors.push({ ...row, _idx: idx + 2, _errors: errs });
        });
        setRows(normalized);
        setValidRows(valid);
        setErrorRows(errors);
        setStep(2);
      },
      error: () => alert("Gagal membaca file. Pastikan format CSV yang benar."),
    });
  };

  const handleFile = (file) => {
    if (file && (file.name.endsWith(".csv") || file.name.endsWith(".xlsx"))) parseFile(file);
    else alert("Gunakan file .csv atau export Excel ke .csv terlebih dahulu.");
  };

  // ── Import to Supabase ──
  const startImport = async () => {
    setStep(3);
    const log = validRows.map(r => ({ nama: r.nama, status: "pending", info: "" }));
    setImportLog([...log]);

    const creds = [];
    let successCount = 0, failCount = 0;

    for (let i = 0; i < validRows.length; i++) {
      const row = validRows[i];
      const nis = row.nis?.toString().trim();
      const email = generateEmail(nis);
      const phone = cleanPhone(row.no_hp_ortu?.toString() || "");
      const password = phone || "hafalan123";
      const emailOrtu = `ortu.${slugify(row.nama_orang_tua || "ortu")}.${nis}@hafalanku.sch.id`;

      // Update log: loading
      setImportLog(prev => prev.map((l, idx) => idx === i ? { ...l, status: "loading" } : l));

      try {
        // 1. Buat akun siswa
        const { data: siswaAuth, error: e1 } = await supabase.auth.admin
          ? supabase.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { nama: row.nama.trim(), role: "siswa" } })
          : await supabase.auth.signUp({ email, password, options: { data: { nama: row.nama.trim(), role: "siswa" } } });

        if (e1) throw new Error(e1.message);

        const siswaId = siswaAuth?.user?.id || siswaAuth?.id;

        // 2. Update profile siswa (kelas, nis, alamat)
        await supabase.from("profiles").upsert({
          id: siswaId, nama: row.nama.trim(), role: "siswa",
          kelas: row.kelas?.trim(), nis: nis, alamat: row.alamat?.trim() || null,
        });

        // 3. Buat akun orang tua
        const { data: ortuAuth } = await supabase.auth.signUp({
          email: emailOrtu, password,
          options: { data: { nama: row.nama_orang_tua?.trim() || "Orang Tua", role: "ortu" } }
        });
        const ortuId = ortuAuth?.user?.id;

        // 4. Update profile orang tua + link ke siswa
        if (ortuId) {
          await supabase.from("profiles").upsert({
            id: ortuId, nama: row.nama_orang_tua?.trim() || "Orang Tua",
            role: "ortu", anak_id: siswaId, no_hp: phone,
          });
          // Link balik siswa ke ortu
          await supabase.from("profiles").update({ ortu_id: ortuId }).eq("id", siswaId);
        }

        creds.push({ nama: row.nama.trim(), emailSiswa: email, emailOrtu, password, kelas: row.kelas?.trim() });
        setImportLog(prev => prev.map((l, idx) => idx === i ? { ...l, status: "done", info: email } : l));
        successCount++;

      } catch (err) {
        setImportLog(prev => prev.map((l, idx) => idx === i ? { ...l, status: "error", info: err.message } : l));
        failCount++;
      }

      setCredentials([...creds]);
      setImportStats({ success: successCount, failed: failCount });

      // Delay kecil supaya tidak rate-limited
      await new Promise(r => setTimeout(r, 300));
    }

    setStep(4);
  };

  const copyAllCSV = () => {
    const header = "Nama,Kelas,Email Siswa,Email Ortu,Password Awal\n";
    const body = credentials.map(c => `${c.nama},${c.kelas},${c.emailSiswa},${c.emailOrtu},${c.password}`).join("\n");
    navigator.clipboard.writeText(header + body);
    alert("Data kredensial berhasil dicopy!");
  };

  // ── RENDER ──
  return (
    <>
      <style>{importStyles}</style>
      <div className="import-wrap">
        <div className="page-header">
          <div className="page-title">Import Data Siswa</div>
          <div className="page-subtitle">Upload file Excel/CSV untuk membuat akun 264 siswa sekaligus</div>
        </div>

        {/* STEP INDICATOR */}
        <div className="steps" style={{ marginBottom: 28 }}>
          {[["1", "Upload File"], ["2", "Preview & Validasi"], ["3", "Proses Import"], ["4", "Selesai"]].map(([num, label], i) => (
            <>
              <div className="step" key={num}>
                <div className={`step-circle ${step > i + 1 ? "done" : step === i + 1 ? "active" : ""}`}>
                  {step > i + 1 ? <CheckIcon size={14} /> : num}
                </div>
                <div className={`step-label ${step === i + 1 ? "active" : ""}`}>{label}</div>
              </div>
              {i < 3 && <div className={`step-divider ${step > i + 1 ? "done" : ""}`} key={`d${i}`} />}
            </>
          ))}
        </div>

        {/* ── STEP 1: UPLOAD ── */}
        {step === 1 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div className="template-info">
              <div className="template-info-title">
                <span>📋</span> Format Kolom yang Dibutuhkan
              </div>
              <div className="template-cols">
                {[["nama", true], ["kelas", true], ["nis", true], ["no_hp_ortu", true], ["nama_orang_tua", false], ["alamat", false]].map(([col, req]) => (
                  <span key={col} className={`col-badge ${req ? "required" : ""}`}>
                    {col} {req ? "✓" : "(opsional)"}
                  </span>
                ))}
              </div>
              <button className="btn-download-template" onClick={downloadTemplate}>
                ⬇ Download Template CSV
              </button>
            </div>

            <div
              className={`upload-zone ${drag ? "drag" : ""}`}
              onDragOver={e => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
              onClick={() => fileRef.current.click()}
            >
              <div className="upload-icon">
                <Ico d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8" size={28} color="white" />
              </div>
              <div className="upload-title">Drag & drop file CSV di sini</div>
              <div className="upload-sub">atau klik untuk pilih file dari komputer</div>
              <button className="btn-choose" onClick={e => { e.stopPropagation(); fileRef.current.click(); }}>
                Pilih File CSV
              </button>
              <input ref={fileRef} type="file" accept=".csv" style={{ display: "none" }} onChange={e => handleFile(e.target.files[0])} />
            </div>
            <p style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 12, textAlign: "center" }}>
              💡 Tip: Export data siswa dari Excel sebagai .CSV (Comma delimited) sebelum upload
            </p>
          </div>
        )}

        {/* ── STEP 2: PREVIEW ── */}
        {step === 2 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div className="summary-grid">
              <div className="summary-card valid">
                <div><div className="summary-num green">{validRows.length}</div><div className="summary-label">Siap diimport</div></div>
              </div>
              <div className="summary-card error">
                <div><div className="summary-num red">{errorRows.length}</div><div className="summary-label">Ada error (perlu diperbaiki)</div></div>
              </div>
              <div className="summary-card info">
                <div><div className="summary-num blue">{validRows.length * 2}</div><div className="summary-label">Total akun dibuat (siswa + ortu)</div></div>
              </div>
              <div className="summary-card warn">
                <div><div className="summary-num gold">{[...new Set(validRows.map(r => r.kelas))].length}</div><div className="summary-label">Kelas terdeteksi</div></div>
              </div>
            </div>

            {errorRows.length > 0 && (
              <div style={{ background: "rgba(239,68,68,.06)", border: "1px solid rgba(239,68,68,.2)", borderRadius: "var(--radius-sm)", padding: "14px 18px", marginBottom: 20 }}>
                <div style={{ fontWeight: 700, color: "#dc2626", fontSize: 14, marginBottom: 8 }}>⚠️ {errorRows.length} baris ada masalah — tidak akan diimport</div>
                {errorRows.map((r, i) => (
                  <div key={i} style={{ fontSize: 12, color: "#991b1b", marginTop: 4 }}>
                    Baris {r._idx}: <strong>{r.nama || "(nama kosong)"}</strong> — {r._errors.join(", ")}
                  </div>
                ))}
              </div>
            )}

            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-title">Preview Data ({rows.length} baris)</div>
              <div className="preview-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>#</th><th>Nama</th><th>Kelas</th><th>NIS</th>
                      <th>Nama Ortu</th><th>No HP Ortu</th><th>Email Login (auto)</th><th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => {
                      const errs = validateRow(row, i);
                      const isValid = errs.length === 0;
                      const email = generateEmail(row.nis?.toString().trim() || "?");
                      return (
                        <tr key={i} className={isValid ? "row-valid" : "row-error"}>
                          <td style={{ color: "var(--ink-muted)", fontSize: 12 }}>{i + 2}</td>
                          <td><strong>{row.nama || <span style={{ color: "#dc2626" }}>-</span>}</strong></td>
                          <td>{row.kelas || "-"}</td>
                          <td style={{ fontFamily: "monospace", fontSize: 12 }}>{row.nis || "-"}</td>
                          <td>{row.nama_orang_tua || "-"}</td>
                          <td style={{ fontFamily: "monospace", fontSize: 12 }}>{row.no_hp_ortu || "-"}</td>
                          <td style={{ fontFamily: "monospace", fontSize: 11, color: "var(--emerald-dark)" }}>{email}</td>
                          <td>
                            {isValid
                              ? <span style={{ color: "var(--emerald)", fontSize: 12, fontWeight: 700 }}>✓ OK</span>
                              : <div>{errs.map((e, j) => <div key={j} className="error-tag">{e}</div>)}</div>
                            }
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => { setStep(1); setRows([]); setValidRows([]); setErrorRows([]); }}
                style={{ padding: "11px 24px", background: "none", border: "1.5px solid var(--cream-dark)", borderRadius: "var(--radius-sm)", cursor: "pointer", fontSize: 14, fontWeight: 600, color: "var(--ink-muted)", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                ← Ganti File
              </button>
              {validRows.length > 0 && (
                <button className="btn-submit" onClick={startImport}>
                  <CheckIcon size={14} /> Import {validRows.length} Siswa Sekarang
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── STEP 3: IMPORTING ── */}
        {step === 3 && (
          <div className="card import-progress">
            <div className="card-title">
              <SpinnerIcon size={18} color="var(--emerald)" />
              Sedang mengimport... ({importStats.success + importStats.failed}/{validRows.length})
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--ink-muted)", marginBottom: 6 }}>
                <span>{importStats.success} berhasil</span>
                <span>{Math.round(((importStats.success + importStats.failed) / validRows.length) * 100)}%</span>
              </div>
              <div className="progress-bar-wrap" style={{ height: 10 }}>
                <div className="progress-bar-fill" style={{ width: `${((importStats.success + importStats.failed) / validRows.length) * 100}%` }} />
              </div>
            </div>
            <div style={{ maxHeight: 360, overflowY: "auto" }}>
              {importLog.map((item, i) => (
                <div key={i} className="progress-item">
                  <div className={`progress-status ${item.status}`}>
                    {item.status === "done" && <CheckIcon size={12} color="var(--emerald)" />}
                    {item.status === "loading" && <SpinnerIcon size={12} color="#b8862a" />}
                    {item.status === "error" && <span style={{ fontSize: 10, color: "#dc2626", fontWeight: 800 }}>✕</span>}
                    {item.status === "pending" && <span style={{ width: 8, height: 8, background: "var(--cream-dark)", borderRadius: "50%", display: "block" }} />}
                  </div>
                  <div className="progress-name">{item.nama}</div>
                  <div className="progress-info" style={{ color: item.status === "error" ? "#dc2626" : "var(--ink-muted)" }}>{item.info}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── STEP 4: DONE ── */}
        {step === 4 && (
          <div style={{ animation: "slideIn .4s ease" }}>
            <div className="card result-banner">
              <div className="result-icon success">
                <CheckIcon size={36} />
              </div>
              <div className="result-title">
                {importStats.success} Akun Berhasil Dibuat! 🎉
              </div>
              <div className="result-sub">
                {importStats.failed > 0 && <span style={{ color: "#dc2626" }}>{importStats.failed} gagal. </span>}
                Simpan data login di bawah ini sebelum menutup halaman.
              </div>
            </div>

            <div className="card" style={{ marginTop: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div className="card-title" style={{ marginBottom: 0 }}>📋 Data Login Siswa & Orang Tua</div>
                <button className="btn-submit" onClick={copyAllCSV} style={{ fontSize: 13 }}>
                  📋 Copy Semua (CSV)
                </button>
              </div>
              <div className="credential-list">
                <div className="credential-item credential-header">
                  <span>Nama Siswa (Kelas)</span><span>Email Login Siswa</span><span>Password Awal</span>
                </div>
                {credentials.map((c, i) => (
                  <div key={i} className="credential-item">
                    <span><strong>{c.nama}</strong> <span style={{ fontSize: 11, color: "var(--ink-muted)" }}>({c.kelas})</span></span>
                    <span style={{ fontFamily: "monospace", fontSize: 11 }}>{c.emailSiswa}</span>
                    <span style={{ fontFamily: "monospace", fontSize: 11 }}>{c.password}</span>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 12 }}>
                💡 Password awal = Nomor HP orang tua. Sarankan siswa/ortu ganti password setelah login pertama.
              </p>
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
              <button className="btn-submit" onClick={() => { setStep(1); setRows([]); setValidRows([]); setErrorRows([]); setImportLog([]); setCredentials([]); }}>
                + Import Batch Baru
              </button>
              {onDone && <button onClick={onDone} style={{ padding: "11px 24px", background: "none", border: "1.5px solid var(--emerald)", borderRadius: "var(--radius-sm)", cursor: "pointer", fontSize: 14, fontWeight: 600, color: "var(--emerald)", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                Ke Dashboard →
              </button>}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
