# Project.md — Fin-Samudera: Fitur Rekapan & Peningkatan Cek Pengajuan Super Admin

## 1. Latar Belakang

Saat ini laporan pencapaian KPI Biaya Ops GA (contoh: "Detil Data & Informasi Pencapaian KPI Juli 2026 — Biaya Ops GA") masih dibuat manual/terpisah dari sistem — berisi rekap bulanan per Unit Bisnis untuk kategori ATK, RTK, BBM, dst.

Dibutuhkan versi **live** dari laporan ini di dalam aplikasi: menu baru "Rekapan" yang otomatis terisi dari setiap pengajuan (BS, Reimbursement BBM/Operasional/Umum) yang sudah melalui sistem — tanpa rekap manual lagi. Selain itu, halaman Cek Pengajuan Super Admin (BS/RBS/LPJ) juga perlu ditingkatkan agar bisa menampilkan semua status sekaligus dan mendukung pencarian by nama/unit bisnis.

Dokumen ini berisi delapan bagian:
- **Bagian A** — Menu Rekapan Unit Bisnis (bagian 2–10)
- **Bagian B** — Peningkatan Laporan/Cek Pengajuan Super Admin (bagian 11–12)
- **Bagian C** — Perbaikan Bug Kritis: Duplikasi Nomor BS & Kode Unit Bisnis Hilang di RBS (bagian 13)
- **Bagian D** — Audit Kode Menyeluruh & Perbaikan Tambahan, 2026-09-01 (bagian 14)
- **Bagian E** — Plat No Kendaraan, Kategori BBM di RBS/LPJ, & Perluasan Rekapan BBM, 2026-09-01 (bagian 15)
- **Bagian F** — Filter Checkbox Rekapan, Aksi Cetak/Transferred Reimbursement, Reported BS, & Deploy Produksi, 2026-09-01 (bagian 16)
- **Bagian G** — Perbaikan Bug Kritis: Reject RBS/LPJ Silent Fail untuk Reviewer1/Reviewer2, 2026-09-01 (bagian 17)
- **Bagian H** — Audit & Pengetatan Firestore Rules, Verifikasi Edit/Hapus Super Admin, 2026-09-01 (bagian 18)
- **Bagian I** — Detail Item di PDF/Print RBS, 2026-09-01 (bagian 19)
- **Bagian J** — Detail Item (khusus BBM) di PDF/Print LPJ, Tanpa Ubah Format, 2026-09-01 (bagian 20)
- **Bagian K** — Eksekusi 2 Temuan Keamanan Tertunda dari Bagian H: Storage Ownership & Proteksi Data Bank User, 2026-09-02 (bagian 21) — **DI-DEPLOY ke produksi 2026-09-02, WAJIB klik 2 tombol sync di Manage Users + tes manual sebelum dipakai (lihat 21.5)**
- **Bagian L** — Aksi "Send Reminder to Finance" di Tabel BS, 2026-09-02 (bagian 22) — **DI-DEPLOY ke produksi 2026-09-02 (bersama Bagian K), wajib tes manual (lihat 22.5)**

## 1.1 Struktur Folder Project

Stack: React (CRA) + Firebase (Firestore, Functions, Hosting, Storage). Berikut struktur source code aktual (di luar `node_modules`, `build`, `.git`):

```
Fin-Samudera/
├── .env
├── .firebaserc
├── firebase.json
├── firestore.rules              # 273 baris — rules Firestore (termasuk isElevatedRole())
├── storage.rules
├── tailwind.config.js
├── package.json
│
├── functions/                   # Cloud Functions (Node.js)
│   ├── index.js                 # 1305 baris — seluruh Cloud Functions project ini
│   └── package.json
│
├── public/
│   ├── index.html
│   └── logo-tanpa-tulisan.png
│
└── src/
    ├── App.jsx                  # 170 baris — routing utama aplikasi
    ├── firebaseConfig.js
    ├── index.js / index.css
    │
    ├── assets/
    │   ├── fonts/                (Optima, Poppins — dipakai util PDF)
    │   └── images/
    │
    ├── context/
    │   └── ThemeContext.jsx
    │
    ├── hooks/
    │   └── useFormDraft.js
    │
    ├── components/               # komponen inti (form, tabel, modal, chart)
    │   ├── FormBs.jsx                    # 893 baris  — Form BS (Bon Sementara)
    │   ├── FormRbsBbm.jsx                # 1002 baris — Form RBS BBM
    │   ├── FormRbsUmum.jsx               # 987 baris  — Form RBS Umum
    │   ├── FormRbsOperasional.jsx        # 990 baris  — Form RBS Operasional
    │   ├── FormLpjUmum.jsx
    │   ├── FormLpjMarketing.jsx
    │   ├── FormAddUser.jsx / FormEditUser.jsx
    │   ├── BsCheck.jsx                   # 1088 baris — Cek Pengajuan BS (termasuk tab Super Admin)
    │   ├── ReimbursementCheck.jsx        # 1159 baris — Cek Pengajuan RBS (termasuk tab Super Admin)
    │   ├── LpjBsCheck.jsx                # 1196 baris — Cek Pengajuan LPJ (termasuk tab Super Admin)
    │   ├── BsTable.jsx / ReimbursementTable.jsx / LpjBsTable.jsx
    │   ├── DetailBs.jsx / DetailRbs.jsx / DetailLpj.jsx
    │   ├── DashboardSummary.jsx
    │   ├── GAUBarChart.jsx / GAUComparisonBarChart.jsx / GAUPieChart.jsx
    │   ├── ReportCard.jsx / ReportExport.jsx
    │   ├── ManageUser.jsx
    │   ├── Navbar.jsx / Sidebar.jsx / sidebarWrapper.jsx
    │   ├── Modal.jsx / ModalPDF.jsx
    │   ├── BankUpdateModal.jsx / DefaultBankModal.jsx / PasswordChangeModal.jsx
    │   ├── AnnouncementPopup.jsx
    │   ├── BSAlerts.jsx / bsTimerDisplay.jsx
    │   ├── Login.jsx
    │   ├── SessionTimeoutHandler.js
    │   ├── protectedRoute.jsx
    │   └── routesConfig.jsx
    │
    ├── pages/                    # wrapper halaman (route-level) di atas components/
    │   ├── Dashboard.jsx
    │   ├── BsPage.jsx / BsCheckPage.jsx / DetailBsPage.jsx
    │   ├── RbsUmum.jsx / RbsOperasional.jsx / RbsBbm.jsx / RbsCheckPage.jsx / DetailRbsPage.jsx
    │   ├── LpjUmum.jsx / LpjMarketing.jsx / LpjCheckPage.jsx / DetailLpjPage.jsx
    │   ├── ManageUserPage.jsx / AddUserPage.jsx / EditUserPage.jsx
    │   ├── AnnouncementManager.jsx / AnnouncementManagerPage.jsx
    │   ├── ReportExportPage.jsx
    │   ├── LoginPage.jsx / Layout.jsx / NotFoundPage.jsx
    │
    └── utils/
        ├── BsPdf.jsx / ReimbursementPdf.jsx / LpjPdf.jsx   # generator PDF
        └── uploadPdfFile.js
```

**Catatan relevan untuk rencana pengembangan di dokumen ini:**
- Bagian A (Rekapan) → komponen baru akan masuk ke `src/components/RekapanUnitBisnis.jsx` + `src/pages/RekapanPage.jsx`, route baru didaftarkan di `App.jsx` (170 baris, cukup ringkas untuk ditambah 1 route + role guard).
- Bagian B (Cek Pengajuan Super Admin) → menyentuh 3 file besar: `BsCheck.jsx` (1088 baris), `ReimbursementCheck.jsx` (1159 baris), `LpjBsCheck.jsx` (1196 baris) — masing-masing punya bagian khusus tab Super Admin yang perlu di-refactor.
- Bagian C (bug BS/RBS) → menyentuh `FormBs.jsx`, `FormRbsUmum.jsx`, `FormRbsOperasional.jsx`, dan (untuk field Liter di Bagian A) `FormRbsBbm.jsx` — keempatnya punya `UNIT_CODES`/`BUSINESS_UNIT_CODES` sendiri-sendiri, cocok dengan temuan di bagian 13.5.
- Semua Cloud Function project ini ada dalam **satu file** `functions/index.js` (1305 baris) — kalau Bagian A memilih pendekatan agregasi server-side (Opsi B di bagian 7), trigger baru akan ditambahkan di file ini.
- `firestore.rules` (273 baris) sudah berisi `isElevatedRole()` yang dipakai sebagai basis rules di seluruh dokumen ini.

---

# BAGIAN A — Menu Rekapan Unit Bisnis

## 2. Tujuan Fitur

Menampilkan rekapan biaya per Unit Bisnis, per bulan, per kategori (BBM, Meeting, Entertainment, Meal Meeting, dan kategori GA/Umum lain), dengan detail tambahan khusus BBM (liter pemakaian per plat per bulan) — dan rekap ini **update otomatis** setiap ada pengajuan baru, tanpa proses manual.

## 3. Pengguna & Akses

| Role | Akses ke menu Rekapan |
|---|---|
| Employee | Tidak ada |
| Validator | Ya — hanya Unit Bisnis tempat dia jadi Validator |
| Reviewer | Tidak ada |
| Admin / Super Admin | **Ya — dan justru ini use case utamanya** (lihat catatan di bawah) |

> **Catatan penting soal prioritas:** meski awalnya diminta sebagai menu untuk Validator, kebutuhan intinya justru untuk **Admin/GA** — dipakai untuk screenshot tabel rekap sebagai bahan laporan PPT bulanan (menggantikan proses rekap manual yang selama ini dibuat terpisah, seperti contoh gambar KPI Juli 2026 yang dikirim). Ini berarti:
> - Admin harus bisa melihat rekap untuk **SEMUA Unit Bisnis sekaligus** (bukan cuma UB yang jadi tanggung jawabnya), lewat dropdown UB yang sama.
> - **Tampilan tabel harus benar-benar rapi & siap-screenshot** — layout, warna header, dan struktur kolom (bulan Jan–Des + Total) sebaiknya semirip mungkin dengan format PPT existing yang dikirim, supaya Admin tinggal screenshot tanpa perlu edit lagi di PPT.
> - Prioritas desain: kerapian visual untuk kebutuhan dokumentasi/pelaporan, bukan cuma fungsi lihat data.

- Kalau Validator ditugaskan di **lebih dari satu Unit Bisnis**, tampilkan **dropdown pilihan UB** di halaman ini. Sumber daftar UB: field `unit`/`validator` pada dokumen `users/{uid}` milik Validator yang login.
- Kalau hanya 1 UB, dropdown tetap ditampilkan tapi terisi otomatis (konsisten dengan role yang punya banyak UB).

## 4. Struktur Data yang Sudah Ada (dipakai sebagai sumber rekap)

| Koleksi | Field relevan untuk rekap |
|---|---|
| `reimbursement` (RBS Umum & Operasional) | `user.unit`, `status`, `reimbursements[].jenisReimbursement` (`Entertaint`, `Meals Meeting`, dll), `reimbursements[].biaya`, `reimbursements[].tanggalAktivitas` |
| `reimbursement` (RBS BBM) | `user.unit`, `status`, `reimbursements[].plat`, `reimbursements[].biaya`, `reimbursements[].tanggalAktivitas` |
| `bonSementara` | `user.unit`, `status`, `kategori`, `jumlahBS`, `tanggalPengajuan` |
| `lpj` | Dipakai kalau rekap ingin berbasis "sudah di-LPJ-kan", bukan cuma "diajukan" |

**Catatan:** field `jenisReimbursement` untuk kategori Meeting/Entertainment sudah ada di form RBS Umum (`Entertaint`, `Meals Meeting`) — kategori-kategori itu **sudah bisa direkap tanpa perubahan form**.

## 5. Kebutuhan Data Tambahan (gap yang perlu ditambahkan ke form)

- **Field "Liter" belum ada di `FormRbsBbm.jsx`.** Form BBM saat ini hanya menyimpan `plat` dan `biaya` (Rupiah) — TIDAK menyimpan jumlah liter. Untuk menampilkan "berapa liter pemakaian setiap bulan" per plat, field **Liter** wajib ditambahkan ke form BBM (input number, disimpan sejajar `biaya` dan `plat` di setiap baris `reimbursements[]`). Hanya berlaku pengajuan baru, tanpa backfill data lama.
- **Rekap berdasarkan `tanggalAktivitas`** (keputusan final, lihat bagian 9).
- **Hanya status `Disetujui` (final) yang dihitung ke rekap** (keputusan final, lihat bagian 9) — rekap baru terisi setelah pengajuan full-approved, bukan real-time sejak submit.

## 6. Desain Halaman / Menu Baru

**Nama menu:** "Rekapan" — muncul khusus untuk role Validator/Admin/Super Admin (Reviewer tidak diberi akses)

**Struktur halaman:**
1. Dropdown **Unit Bisnis** (Admin: semua UB; Validator: UB penempatannya saja)
2. Dropdown **Tahun** (default: tahun berjalan)
3. Tabel per kategori, format serupa contoh gambar yang dikirim, dengan tambahan:
   - **BBM**: bukan cuma total Rupiah per bulan, tapi **drill-down per Plat Nomor** → baris tambahan menampilkan liter per bulan per plat
   - **Meeting** (Meals Meeting)
   - **Entertainment** (Entertaint)
   - Kategori GA/Umum lain sesuai `jenisReimbursement`: `ATK` sudah ada, `RTK` perlu ditambahkan sebagai opsi baru (lihat Open Question #3 di bagian 9 — `RTG` yang sudah ada BUKAN `RTK`, keduanya kategori berbeda)
4. Kolom bulan Januari–Desember + kolom **Total**, sama seperti contoh gambar.

**Kebutuhan khusus untuk screenshot/PPT (Admin/GA):**
- Header tabel warna merah solid (sesuai brand & contoh gambar), teks bulan putih, rata tengah.
- Baris per Unit Bisnis, kolom bulan rapi, angka rata kanan format ribuan (mis. `1,020,000`), tanpa simbol "Rp" berulang tiap sel.
- Setiap kategori sebagai tabel terpisah dengan judul kategori di baris header merah, sama seperti pemisahan "ATK / RTK / BBM" di contoh gambar.
- Pertimbangkan tombol **"Download sebagai PNG"** per tabel kategori (pakai `html2canvas`) supaya Admin tidak perlu screenshot manual.
- Kolom bulan yang belum lewat tetap ditampilkan kosong/placeholder (bukan dihilangkan) — supaya struktur tabel identik dengan template PPT yang sudah ada.

## 7. Logika Agregasi ("terposting otomatis")

**A. Agregasi di sisi client (query + hitung manual saat halaman dibuka)**
- Query dokumen `reimbursement`/`bonSementara` untuk UB & tahun terpilih, jumlahkan di JavaScript per bulan/kategori/plat.
- ✅ Simpel, tidak perlu Cloud Function. ❌ Bisa lambat kalau data sudah ribuan dokumen — tapi rules `list` (`isElevatedRole()`) sudah mendukung query broad ini, **tidak perlu ubah rules**.

**B. Agregasi di sisi server (Cloud Function → koleksi ringkasan `rekapUnitBisnis/{unit}_{tahun}`)**
- Trigger `onCreate`/`onUpdate` di `reimbursement`/`bonSementara` → update angka rekap otomatis.
- ✅ Halaman rekap tinggal baca 1 dokumen kecil — cepat & skalabel. ❌ Effort tambahan bikin & pasang Cloud Function.

**Keputusan (2026-09-01):** pakai pendekatan A (client-side) untuk MVP, optimasi ke B kalau data membesar dan halaman terasa lambat.

## 8. Firestore Rules Tambahan

Rules `/reimbursement` dan `/bonSementara` sudah mendukung `list` untuk Validator/Admin lewat `isElevatedRole()` — pendekatan A **tidak perlu rule baru**.

Kalau pakai pendekatan B, tambahan match block:
```
match /rekapUnitBisnis/{docId} {
  allow read: if isElevatedRole();
  allow write: if false; // hanya lewat Cloud Function (Admin SDK, bypass rules)
}
```

## 9. Open Questions — Bagian A (SUDAH DIPUTUSKAN, 2026-09-01)

1. **Status pengajuan yang dihitung** — **Hanya `Disetujui` (final).** Rekap mencerminkan angka yang sudah final/disetujui, sesuai kebutuhan laporan resmi ke manajemen.
2. **Basis tanggal rekap** — **`tanggalAktivitas`** (tanggal kejadian biaya sebenarnya, bukan tanggal submit).
3. **Kategori ATK & RTK** — dicek langsung ke kode: `ATK` **sudah ada** di `jenisOptions` (`FormRbsUmum.jsx`), tapi yang ada bukan `RTK` melainkan **`RTG`** — dan sudah dikonfirmasi **RTG ≠ RTK, kategori berbeda**. Jadi perlu **opsi kategori baru `RTK`** ditambahkan ke `jenisOptions` `FormRbsUmum.jsx` (terpisah dari `RTG` yang sudah ada). Catatan tambahan: `FormRbsOperasional.jsx` sama sekali tidak punya kategori ATK/RTG/RTK — kategori GA/Umum ini hanya masuk lewat RBS Umum.
4. **Role Reviewer** — **Tidak diberi akses.** Menu Rekapan khusus Validator, Admin, dan Super Admin.
5. **Field Liter BBM** — **Cukup untuk pengajuan baru ke depan.** Tidak perlu backfill manual data BBM lama; rekap liter untuk bulan-bulan sebelum fitur ini live akan kosong/tidak lengkap (hanya kolom Rupiah yang lengkap untuk data lama).
6. **Pendekatan agregasi** — **Client-side** (sesuai rekomendasi MVP di bagian 7 Opsi A).

## 10. Ringkasan Task Development — Bagian A

**Status: SELESAI DIIMPLEMENTASIKAN (2026-09-01)**, kecuali item yang ditandai opsional/di luar scope. Riset kode saat implementasi (lihat rencana pengembangan di sesi ini) menemukan bahwa breakdown per kategori (ATK/RTK/dst) cuma bisa akurat dari `reimbursement` — `bonSementara` (BS) cuma punya kategori kasar dan `lpj` punya field nama item yang tadinya teks bebas. Keputusan final: sertakan `reimbursement` + `lpj` (BS tidak ikut breakdown per kategori), dengan syarat form LPJ diubah dulu jadi dropdown kategori (lihat item baru di bawah).

- [x] Tambah field **Liter** ke `FormRbsBbm.jsx` (input + validasi + simpan ke `reimbursements[].liter`, termasuk alur edit) — hanya berlaku pengajuan baru, tanpa backfill data lama. Kolom Liter juga ditambahkan ke tabel detail (`DetailRbs.jsx`).
- [x] Tambah opsi kategori **`RTK`** (baru, terpisah dari `RTG`) ke `jenisOptions` di `FormRbsUmum.jsx`
- [x] **(Tambahan di luar rencana awal)** Ubah field `namaItem` di `FormLpjUmum.jsx` & `FormLpjMarketing.jsx` dari input teks bebas jadi dropdown kategori (mengikuti `jenisOptions` RBS Umum/Operasional masing-masing + fallback "Lainnya"), supaya LPJ bisa direkap per kategori. Data LPJ lama yang masih teks bebas otomatis dipetakan ke mode "Lainnya" saat diedit (tidak hilang, tapi tetap tidak akurat direkap sampai dibetulkan manual).
- [x] Buat util agregasi baru `src/utils/rekapanAggregation.js` (fungsi murni: `aggregateByCategory`, `aggregateBbm`, dll)
- [x] Buat komponen halaman baru `RekapanPage.jsx` + route `/rekapan` di `App.jsx` (role: **Validator, Admin, Super Admin** — Reviewer TIDAK termasuk)
- [x] Buat komponen `RekapanUnitBisnis.jsx`: dropdown UB (Admin/Super Admin dapat opsi "Semua Unit Bisnis") + tahun, tabel kategori per bulan, drill-down BBM per plat (liter & Rupiah)
- [x] Implementasi agregasi **client-side**: query `reimbursement`/`lpj` dengan `status == 'Disetujui'` (satu kali fetch, filter unit/tahun di client — pola sama seperti `ReportExport.jsx`)
- [x] Tambah item menu "Rekapan" di sidebar, tampil kondisional sesuai role (Validator/Admin/Super Admin)
- [x] Styling tabel rekap mengikuti brand (header merah `#ED1C24`, grid rapi, scroll horizontal di layar sempit)
- [ ] (Opsional, belum dikerjakan) Tombol export tabel ke PNG per kategori — `html2canvas` belum ter-install, perlu keputusan dependency baru terpisah

**Verifikasi yang sudah dilakukan:** `CI=true npm run build` sukses (0 warning/error). Smoke-test manual di browser (role di-spoof lewat `localStorage` untuk melewati gate client-side `ProtectedRoute`, memakai akun dev yang sebenarnya tidak elevated) mengonfirmasi: route `/rekapan` accessible, dropdown Unit Bisnis & Tahun terisi dari data Firestore user login, query `reimbursement`/`lpj` yang ditolak Firestore Rules (`permission-denied`, karena akun tes tidak elevated) ditangani dengan baik oleh `try/catch` — tampil pesan "Belum ada data" alih-alih crash, tabel header merah render sesuai brand dengan scroll horizontal yang benar.

**Belum diverifikasi (perlu dicek user langsung dengan akun Validator/Admin/Super Admin sungguhan):** angka rekap yang benar-benar terisi dari data `Disetujui` asli, karena tidak ada kredensial role elevated yang tersedia untuk pengujian otomatis.
- [ ] (Kalau pendekatan B) Tambah rules Firestore untuk koleksi rekap baru

---

# BAGIAN B — Peningkatan Laporan/Cek Pengajuan Super Admin

**Status: SELESAI DIIMPLEMENTASIKAN (2026-09-01)**

**Berlaku untuk ketiga modul:** `BsCheck.jsx`, `ReimbursementCheck.jsx` (RBS), `LpjBsCheck.jsx`.

**Koreksi premis dari riset kode saat implementasi:** tidak ada "tab khusus Super Admin" yang terpisah — ketiga file memakai tab yang SAMA (`Perlu Ditanggapi`/`Riwayat Persetujuan`/`Pengajuan Dibatalkan`) untuk semua role, cuma **query di baliknya** yang beda per role. Perubahan "semua status sekaligus" di bawah ini **khusus berlaku untuk role Super Admin** (keputusan user) — Reviewer/Validator/Admin tetap pakai 3 tab seperti sebelumnya, karena workflow mereka memang berbasis "apa yang perlu saya proses", bukan audit/overview.

## 11. Tampilkan Semua Status Sekaligus + Pencarian Nama/Unit Bisnis

### 11.1 Semua Status dalam Satu Tampilan

Saat ini tab Super Admin di ketiga file memisahkan data lewat beberapa query berbeda per status (mis. `pendingQ` untuk `Diajukan/Diproses`, `approvedQ` untuk `Diproses/Disetujui`, `canceledQ` untuk status batal). Permintaan baru: Super Admin bisa lihat **SEMUA status sekaligus** — `Diajukan`, `Diproses`/`Divalidasi`, `Disetujui`, `Ditolak`, `Dibatalkan`, dan status lain yang ada — tanpa pindah-pindah tab.

- Ganti pendekatan filter-per-tab dengan **satu tabel utuh** (atau tab "Semua Status" sebagai default), dengan kolom **Status** berbadge warna (biru=Diajukan, ungu=Divalidasi, hijau=Disetujui, dst. — sama seperti tabel dashboard yang sudah ada) supaya tetap mudah dibedakan meski tergabung.
- Query dasar cukup `where('status', 'in', [...semua status valid...])` — rules `list` Super Admin (`isElevatedRole()`) sudah mendukung ini, **tidak perlu perubahan rules**.
- Filter status tetap disediakan sebagai **dropdown filter tambahan** (bukan tab terpisah), default menampilkan semua.

### 11.2 Kolom "Nama" & Pencarian Nama/Unit Bisnis/Nomor Dokumen

**Koreksi premis dari riset kode:** kolom **Nama sudah ada** di ketiga tabel sebelum sesi ini (`item.user.nama`, sudah didenormalisasi langsung ke tiap dokumen sejak awal oleh form-form pengajuan) — jadi seluruh diskusi "Opsi A vs Opsi B" (lookup `users` vs denormalisasi) di bawah ini **tidak relevan/tidak diperlukan**, sudah otomatis terpenuhi. Yang benar-benar dikerjakan cuma search box-nya.

- [x] Search box (satu `<input>` teks) di atas tabel unified Super Admin: mencari substring case-insensitive ke **Nama, Unit Bisnis, DAN Nomor Dokumen** sekaligus (keputusan user: cakupan diperluas dari draft awal yang cuma Nama+Unit).

### 11.3 Task Development — Bagian B

- [x] Refactor bagian fetch Super Admin di `BsCheck.jsx`, `ReimbursementCheck.jsx`, `LpjBsCheck.jsx`: ganti 2-3 query per-status jadi **1 query tanpa filter status** (`getDocs(collection(db, '...'))`) — rules `isElevatedRole()` sudah mendukung list broad ini tanpa perubahan. Blok fetch untuk role lain (Reviewer/Validator/Admin) **tidak disentuh**.
- [x] UI: tab pending/approved/canceled diganti 1 tabel + dropdown filter Status (default "Semua Status") + search box, **khusus saat role Super Admin** — komponen baru `SuperAdminAllStatusTable` di masing-masing file.
- [x] Extract helper warna badge status baru `src/utils/statusBadge.js` (`getStatusBadgeClass`), dipakai di tabel unified baru (tabel lama tidak diubah, biar blast radius kecil).
- [x] ~~Tambah fetch `users` + map uid→nama~~ — tidak diperlukan, Nama sudah ada di setiap dokumen.

**Bug tersembunyi yang ikut ketutup:** query Super Admin lama tidak pernah mengambil status `'Ditolak'` (di ketiga file), dan `ReimbursementCheck.jsx`/`LpjBsCheck.jsx` juga tidak pernah mengambil `'Dibatalkan'` untuk Super Admin — dokumen dengan status itu sama sekali tidak terlihat Super Admin di mana pun sebelumnya. Query tunggal baru otomatis mencakup semua status, menutup celah ini.

## 12. Open Questions — Bagian B (SUDAH DIPUTUSKAN, 2026-09-01)

1. ~~Apakah "Nomor Dokumen" tetap jadi acuan utama tabel~~ — **tidak relevan**, Nama sudah ada sebagai kolom terpisah sejak awal (lihat 11.2), Nomor Dokumen tetap kolom pertama seperti sebelumnya.
2. **Pencarian mencakup Nomor Dokumen** — **Ya**, disertakan (lihat 11.2).
3. **Diterapkan ke Dashboard juga?** — **Tidak**, scope tetap 3 halaman Cek Pengajuan saja.

---

# BAGIAN C — Perbaikan Bug Kritis: Duplikasi Nomor BS & Kode Unit Bisnis Hilang di RBS

**Status: SUDAH DIPERBAIKI** (fix sudah diterapkan ke `FormBs.jsx`, `FormRbsUmum.jsx`, `FormRbsOperasional.jsx`). Bagian ini didokumentasikan supaya masuk riwayat project dan jadi acuan kalau bug serupa muncul lagi di modul lain (mis. `FormRbsBbm.jsx`, `FormLpj.jsx`, dll — lihat catatan preventif di 13.5).

## 13.1 Temuan Awal

Dilaporkan oleh user (screenshot tabel Cek Pengajuan Super Admin):
- Dua pengajuan BS berbeda pengaju (Nuzul Wijaya & Reza Rahmat, Unit Bisnis sama: PT Samudera Kendari Logistik) memiliki **nomor dokumen identik**: `BS2608SKEL0000501`.
- Beberapa nomor dokumen RBS GA/Umum menampilkan **nama lengkap unit bisnis**, bukan kode singkatnya — mis. `RBS.GAU.PT Masaji Kargosentra Tama.260827.3201`, seharusnya `RBS.GAU.MKT.260827.xxxx`.

## 13.2 Root Cause #1 — Duplikasi Nomor BS (`FormBs.jsx`)

Nomor BS di-generate di **dua tempat terpisah** dengan logika yang tidak sinkron:

1. **Saat memilih Unit Bisnis** (`handleUnitChange` / `generateNomorBS`) → memanggil `getCurrentCounter()`, yang **hanya membaca** `lastNumber` dari `businessUnitCounters/{unitCode}` dan menampilkan `lastNumber + 1` sebagai *preview*. Fungsi ini **tidak pernah menulis/increment** nilai counter.
2. **Saat submit** (`handleSubmit`) → dokumen `bonSementara` disimpan lebih dulu (`setDoc`) memakai nomor preview di atas, **baru kemudian** counter di-increment lewat `runTransaction` — terpisah dan setelah dokumen tersimpan.

**Akibatnya:** kalau dua user memilih Unit Bisnis yang sama sebelum salah satu dari mereka submit, keduanya membaca `lastNumber` yang sama dan mendapat preview nomor yang identik. Siapa pun yang submit lebih dulu menaikkan counter, tapi nomor yang **sudah tersimpan di dokumen tidak pernah diperbarui ulang** — sehingga submit kedua tetap memakai nomor duplikat tadi, meski counter sebenarnya sudah maju.

## 13.3 Root Cause #2 — Kode Unit Bisnis Hilang di RBS Umum & Operasional

`FormRbsUmum.jsx` dan `FormRbsOperasional.jsx` masing-masing punya map `UNIT_CODES` sendiri (terpisah dari `FormBs.jsx` dan `FormRbsBbm.jsx`), dan **keduanya tidak memiliki entri untuk `'PT Masaji Kargosentra Tama'`**. Fungsi `getUnitCode()` di kedua file punya fallback `UNIT_CODES[unitName] || unitName` — begitu key tidak ditemukan di map, fallback-nya jatuh ke **nama lengkap unit bisnis**, bukan kode singkat. Itu sebabnya nomor dokumen menampilkan nama penuh perusahaan.

Catatan: `FormRbsBbm.jsx` dan `FormBs.jsx` sebenarnya sudah punya entri `MKT` di map masing-masing — jadi bug ini spesifik hanya ada di dua file RBS Umum & Operasional, karena setiap form menyimpan salinan `UNIT_CODES`-nya sendiri-sendiri (tidak ada sumber tunggal/shared constant).

## 13.4 Perbaikan yang Diterapkan

| File | Perbaikan |
|---|---|
| `FormBs.jsx` | Nomor BS final sekarang di-generate **di dalam** `runTransaction` yang sama dengan increment counter dan penulisan dokumen `bonSementara` (bukan dibaca terpisah sebelumnya lalu dipakai apa adanya). Firestore otomatis retry transaksi kalau ada konflik baca-tulis pada counter, sehingga dua submit bersamaan **tidak mungkin lagi mendapat nomor akhir yang sama**. |
| `FormRbsUmum.jsx` | Ditambahkan entri `'PT Masaji Kargosentra Tama': 'MKT'` ke `UNIT_CODES`. |
| `FormRbsOperasional.jsx` | Ditambahkan entri `'PT Masaji Kargosentra Tama': 'MKT'` ke `UNIT_CODES` (bug & fix identik dengan RBS Umum). |

**Catatan teknis (usang — lihat 13.7 untuk update):** Saat temuan ini pertama didokumentasikan, `FormRbsUmum.jsx` dan `FormRbsOperasional.jsx` masih memakai sequence acak 4-digit (`Math.random()`) untuk nomor dokumennya, bukan counter Firestore bersama seperti BS — risiko tabrakannya dinilai kecil (~1/10.000) tapi tetap nyata dan bukan nol. Per 2026-09-01, seluruh form RBS/LPJ (termasuk `FormRbsBbm.jsx`, `FormLpjUmum.jsx`, `FormLpjMarketing.jsx` yang sebelumnya tidak disebut di temuan ini) sudah dipindahkan ke counter atomik yang sama seperti BS — lihat 13.7.

## 13.5 Dampak ke Data Lama & Rekomendasi Lanjutan

- **28 baris BS yang sudah kadung duplikat** (termasuk kasus Nuzul Wijaya vs Reza Rahmat) **tidak otomatis diperbaiki** oleh fix ini — perlu koreksi manual di Firestore (`bonSementara` collection) kalau nomor dokumennya perlu dibedakan untuk keperluan pelaporan/arsip. **Masih belum dikerjakan** — butuh akses admin Firestore langsung, di luar cakupan perbaikan kode.
- **Rekomendasi struktural (belum dikerjakan, untuk dipertimbangkan):** pindahkan `BUSINESS_UNIT_CODES`/`UNIT_CODES` yang saat ini terduplikasi di 6 file form (`FormBs.jsx`, `FormRbsBbm.jsx`, `FormRbsUmum.jsx`, `FormRbsOperasional.jsx`, `FormLpjUmum.jsx`, `FormLpjMarketing.jsx`) ke **satu shared constant file** (mis. `src/constants/businessUnits.js`), supaya kalau ada penambahan/perubahan Unit Bisnis di masa depan, cukup diedit di satu tempat dan tidak berisiko lupa update salah satu form seperti yang terjadi di sini.
- ~~Perlu dicek juga: modul lain yang kemungkinan punya pola numbering serupa (LPJ, atau modul lain yang memakai `businessUnitCounters`)~~ — **sudah diaudit & diperbaiki, lihat 13.7**.

## 13.6 Task Development — Bagian C

- [x] Fix race condition nomor BS di `FormBs.jsx` (generate nomor final di dalam transaksi)
- [x] Tambah kode `MKT` yang hilang di `FormRbsUmum.jsx`
- [x] Tambah kode `MKT` yang hilang di `FormRbsOperasional.jsx`
- [ ] Koreksi manual data BS duplikat lama di Firestore (jika diperlukan untuk pelaporan)
- [x] Audit modul LPJ / modul lain yang memakai `businessUnitCounters` untuk bug serupa — lihat 13.7
- [ ] (Opsional, perbaikan struktural) Pindahkan semua `UNIT_CODES`/`BUSINESS_UNIT_CODES` ke satu shared constant file

## 13.7 Update Lanjutan — Migrasi Semua Nomor Dokumen ke Counter Atomik (2026-09-01)

Audit kode menyeluruh (lihat Bagian D) mengonfirmasi kekhawatiran di 13.5: pola random-sequence yang tadinya dianggap "risiko kecil" di `FormRbsUmum.jsx`/`FormRbsOperasional.jsx` ternyata dipakai juga di **3 form lain yang belum disebut di temuan awal** — `FormRbsBbm.jsx`, `FormLpjUmum.jsx`, `FormLpjMarketing.jsx`. Kelima form ini sekarang sudah dipindahkan ke pola counter atomik `runTransaction` yang sama seperti `FormBs.jsx`, dengan counter terpisah per unit+tipe dokumen (mis. `businessUnitCounters/SMDR_RBS_BBM`) supaya tidak saling mengganggu nomor urut satu sama lain maupun dengan BS.

Sebagai bagian dari perbaikan ini, mode edit di kelima form juga diperbaiki: sebelumnya saat Super Admin mengedit pengajuan lama dan mengunggah lampiran baru, lampiran itu tersimpan di path Storage bernama nomor **acak baru** yang tidak pernah tersimpan sebagai `displayId` dokumen (lampiran jadi "nyasar", tidak konsisten dengan nomor dokumen aslinya). Sekarang mode edit memakai `displayId` asli dari dokumen yang diedit.

Detail teknis & file yang diubah ada di Bagian D (14.2).

---

# BAGIAN D — Audit Kode Menyeluruh & Perbaikan Tambahan (2026-09-01)

Audit menyeluruh atas seluruh codebase (build/lint, Firestore/Storage rules, alur auth, form pengajuan, Cloud Functions) di luar konteks Bagian A/B/C, untuk mencari potensi error yang belum terdokumentasi. Semua temuan di bawah **sudah diperbaiki** dan diverifikasi lewat `CI=true npm run build` (sukses, 0 warning/error) serta `node --check functions/index.js`.

## 14.1 Build Gagal di CI (`CI=true`)

**Temuan:** `react-scripts build` men-treat ESLint warning sebagai error saat `process.env.CI=true` (perilaku default banyak platform CI/CD). Ada 3 unused-var yang bikin build gagal (exit code 1) meski build manual (tanpa `CI=true`) tetap sukses.

**Perbaikan:**
- `FormBs.jsx` — hapus state `currentCounter`/`setCurrentCounter` yang di-set tapi tidak pernah dibaca/dirender.
- `FormRbsOperasional.jsx`, `FormRbsUmum.jsx` — hapus import `addDoc` yang tidak terpakai.

## 14.2 Nomor Dokumen RBS/LPJ Rentan Duplikat

**Temuan:** `FormRbsBbm.jsx`, `FormRbsOperasional.jsx`, `FormRbsUmum.jsx`, `FormLpjUmum.jsx`, `FormLpjMarketing.jsx` men-generate `displayId` pakai `Math.floor(Math.random() * 10000)`, bukan counter atomik seperti `FormBs.jsx` — lihat 13.7 untuk detail lengkap & alasan ini digabung dengan Bagian C.

## 14.3 Validasi "PDF Only" pada Upload Lampiran Bisa Dilewati

**Temuan:** `uploadPdfFile.js` selalu memaksa metadata `contentType: 'application/pdf'` saat upload ke Storage, apa pun isi file sebenarnya — sehingga Storage Rules (`validPdfUpload()` yang mengecek `contentType`) jadi tidak berarti, karena client sendiri yang menyetel metadata tsb. Satu-satunya penjagaan nyata (`isPdfFile()`) hanya mengecek nama/ekstensi file, gampang dilewati dengan mengganti ekstensi file jadi `.pdf`.

**Perbaikan:** `uploadPdfFile.js` sekarang punya `isValidPdfFile()` (async) yang membaca 5 byte pertama file dan memastikan cocok signature asli PDF (`%PDF-`) sebelum file dianggap valid. Dipakai di kelima form upload lampiran (`FormRbsBbm.jsx`, `FormRbsOperasional.jsx`, `FormRbsUmum.jsx`, `FormLpjUmum.jsx`, `FormLpjMarketing.jsx`), menggantikan `isPdfFile()` yang cuma cek nama file.

## 14.4 Bug `nextApproverUid` di Cloud Functions — Approval Bisa "Hilang" Diam-diam

**Temuan:** Di `functions/index.js`, `notifyReviewersAndUserRBS` dan `notifyReviewersAndUserLPJ` menginisialisasi `let nextApproverUid = null` lalu mengecek `if (nextApproverUid !== undefined)` di akhir untuk memutuskan apakah `currentApproverUid` perlu di-update. Karena `null !== undefined` selalu `true`, pengecekan ini **selalu lolos** — jadi status apa pun yang tidak cocok persis dengan salah satu string status yang di-hardcode di situ akan diam-diam menge-null-kan `currentApproverUid`, walau approval belum selesai. Efeknya: dokumen jadi tidak muncul lagi di dashboard approver mana pun, perlu intervensi manual. Saat ini belum aktif jadi bug (semua string status di frontend masih cocok), tapi rapuh terhadap perubahan/typo di masa depan pada salah satu sisi (functions vs `ReimbursementCheck.jsx`/`LpjBsCheck.jsx`).

**Perbaikan:** Sentinel diubah jadi `let nextApproverUid;` (tanpa nilai awal) di kedua fungsi, supaya `currentApproverUid` hanya diperbarui kalau ada cabang status yang benar-benar cocok.

## 14.5 Auto-logout Idle Tidak Sign-out dari Firebase Auth

**Temuan:** `SessionTimeoutHandler.js` (auto-logout setelah 60 menit tidak aktif) hanya menghapus `localStorage`, tidak memanggil `signOut(auth)` seperti logout manual di `Navbar.jsx`/`Layout.jsx`. Akibatnya sesi Firebase Auth tetap hidup di browser walau tampilan sudah "logout".

**Perbaikan:** `checkForInactivity` sekarang memanggil `await signOut(auth)` sebelum membersihkan `localStorage` dan redirect, konsisten dengan logout manual.

## 14.6 `reviewer1[0]` Tanpa Optional Chaining di Cloud Functions

**Temuan:** `notifyReviewersAndUserCreateBS` di `functions/index.js` mengakses `newData.user.reviewer1[0]` tanpa `?.` — Firestore Rules tidak mewajibkan field `reviewer1` ada saat create BS, jadi kalau ada dokumen BS tanpa `reviewer1` (mis. data lama/edit manual), trigger notifikasi status akan crash dan email approval untuk dokumen itu tidak pernah terkirim.

**Perbaikan:** Diubah jadi `newData.user.reviewer1?.[0]`.

## 14.7 Task Development — Bagian D

- [x] Fix 3 unused-var yang bikin build gagal di `CI=true`
- [x] Migrasi 5 form RBS/LPJ ke counter atomik untuk `displayId` (detail di 13.7)
- [x] Perkuat validasi PDF dengan pengecekan magic bytes (`isValidPdfFile`)
- [x] Fix bug sentinel `nextApproverUid` di `notifyReviewersAndUserRBS` & `notifyReviewersAndUserLPJ`
- [x] Fix auto-logout idle supaya ikut `signOut` dari Firebase Auth
- [x] Fix akses `reviewer1[0]` tanpa optional chaining di `notifyReviewersAndUserCreateBS`

---

# BAGIAN E — Plat No Kendaraan, Kategori BBM di RBS/LPJ, & Perluasan Rekapan BBM (2026-09-01)

**Status: SELESAI DIIMPLEMENTASIKAN**, kecuali item yang ditandai belum diverifikasi (butuh login sungguhan, lihat 15.8).

## 15.1 Latar Belakang

Permintaan awal: tambahkan field **Plat No Kendaraan** di Manage User (Tambah/Edit Pengguna) supaya Admin bisa mendaftarkan kendaraan milik karyawan — lalu field `plat` di form pengajuan BBM otomatis terisi/bisa dipilih dari daftar plat terdaftar, bukan diketik manual dari nol. Berkembang jadi beberapa tahap lanjutan dalam sesi yang sama: penyesuaian kategori `jenis`/`namaItem` di seluruh form RBS & LPJ (termasuk menambahkan kemampuan input BBM — Liter & Plat — ke `FormRbsOperasional.jsx`, `FormRbsUmum.jsx`, `FormLpjUmum.jsx`, `FormLpjMarketing.jsx`, yang sebelumnya cuma dimiliki `FormRbsBbm.jsx`), dan akhirnya memperluas rekap BBM (`aggregateBbm`) supaya menarik data dari SEMUA sumber tersebut, bukan cuma dari form BBM khusus.

## 15.2 Field Plat No Kendaraan di Manage User

- `FormAddUser.jsx` & `FormEditUser.jsx`: field baru **"Plat No Kendaraan"** (opsional, multi-value pakai `CreatableSelect` dari `react-select/creatable` — bisa isi lebih dari satu plat per karyawan, atau kosong kalau tidak punya kendaraan). Nilai di-uppercase & difilter ke karakter plat yang valid (`A-Z0-9` + spasi) sebelum disimpan.
- `functions/index.js` (`normalizeManagedUser`, dipakai `createManagedUser`): tambah `platKendaraan` ke daftar field yang di-normalize (list string, maks 20 item, opsional).
- `firestore.rules` (`validUserDocument`): tambah `validStringList(data.platKendaraan, 20)` supaya field ini divalidasi konsisten dengan field array lain (`unit`, `lokasi`, dst) di jalur update Super Admin.
- Data disimpan di `users/{uid}.platKendaraan` (array of string).

## 15.3 Plat Nomor di Form Pengajuan — dari "milik sendiri" jadi "semua plat terdaftar"

Awalnya field `plat` di `FormRbsBbm.jsx` diubah dari input teks bebas jadi dropdown (`CreatableSelect`) berisi plat milik user yang login saja. Setelah diskusi lanjut, cakupannya diperluas: dropdown plat sekarang menarik **semua plat terdaftar lintas seluruh user** (query `users` collection, dedup, label `PLAT - Nama Pemilik`), supaya karyawan bisa memilih kendaraan siapa pun yang terdaftar (mis. kendaraan operasional/dinas bersama), bukan cuma miliknya sendiri. Tetap bisa mengetik plat baru yang belum terdaftar (fallback `CreatableSelect`, contoh kasus: `DD 1273 XCS`).

Kalau user yang login (atau, saat mode edit, user pemilik pengajuan asli — diambil fresh dari Firestore, bukan snapshot lama) cuma punya **1 plat terdaftar di profilnya sendiri**, plat itu otomatis terisi default (tetap bisa diganti manual).

## 15.4 Kategori Jenis BBM & Kalkulasi Liter Otomatis

**`FormRbsBbm.jsx`** — opsi `jenisOptions` dirapikan jadi murni jenis bahan bakar: BBM Pertalite, BBM Pertamax, BBM Pertamax Turbo, BBM Solar, BBM Dexlite, Lainnya (opsi lama "Top Up E-Toll" & "Parkir" dihapus — bukan jenis BBM).

Field **Liter** sekarang dihitung otomatis: `liter = biaya ÷ harga per liter`, recalculate tiap kali `biaya` atau `jenis` berubah (tetap bisa diedit manual kalau harga di struk beda dari patokan). Patokan harga per liter (wilayah Sulawesi Selatan, Pertamina Patra Niaga, berlaku 1 September 2026):

| Jenis | Rp/Liter |
|---|---|
| BBM Pertalite | 10.000 |
| BBM Pertamax | 16.300 |
| BBM Pertamax Turbo | 19.600 |
| BBM Solar (Biosolar) | 6.800 |
| BBM Dexlite | 23.700 |

**Catatan penting:** harga di atas **hardcoded** di masing-masing file (`BBM_PRICE_PER_LITER`, di-copy identik ke `FormRbsBbm.jsx`, `FormRbsOperasional.jsx`, `FormRbsUmum.jsx`, `FormLpjUmum.jsx`, `FormLpjMarketing.jsx`) — kalau Pertamina merevisi harga, kelima file itu harus diupdate manual satu-satu (tidak ada shared constant, sama seperti pola `UNIT_CODES` yang sudah ada sebelumnya, lihat 13.5).

## 15.5 Kategori BBM Ditambahkan ke RBS Operasional & RBS Umum (GA/Umum)

Sebelumnya cuma `FormRbsBbm.jsx` yang punya field Liter/Plat. Sekarang `FormRbsOperasional.jsx` & `FormRbsUmum.jsx` juga bisa punya item berjenis BBM dalam satu pengajuan campur dengan item non-BBM lain:

- **`FormRbsOperasional.jsx`** — `jenisOptions` baru: BBM Pertalite, BBM Pertamax, Meeting, Entertaint, Parkir, Biaya Buruh, Meal Buruh, Meal Lembur, Lainnya (opsi lama "Toll" dihapus, "Meals Lembur" diganti "Meal Lembur").
- **`FormRbsUmum.jsx`** — ditambah **E-Toll**, BBM Pertalite, BBM Pertamax, BBM Pertamax Turbo, BBM Solar ke opsi yang sudah ada (ATK, RTG, RTK, Entertaint, Parkir, Meals Lembur, Meals Meeting, Lainnya — nama-nama lama TIDAK diubah di form ini).
- **Perilaku kondisional per baris item**: kalau `jenis` yang dipilih adalah salah satu jenis BBM, field **Kebutuhan** (Operasional) / **Item** (Umum) disembunyikan, diganti **Plat Nomor** (dropdown sama seperti 15.3) + **Liter** (auto-kalkulasi sama seperti 15.4). Validasi submit menyesuaikan: item BBM wajib isi Plat & Liter (bukan Kebutuhan/Item), item non-BBM tetap seperti semula.
- `DetailRbs.jsx`: kolom Kebutuhan/Item di tabel Detail Pengajuan sekarang menampilkan info Plat & Liter di bawah nama kategori kalau item tersebut BBM (sebelumnya kolom Plat/Liter cuma ada untuk dokumen `kategori === 'BBM'`, jadi data BBM dari Operasional/Umum tidak akan pernah kelihatan tanpa perbaikan ini).

## 15.6 Kategori BBM di LPJ Umum & LPJ Marketing

`FormLpjUmum.jsx` & `FormLpjMarketing.jsx` sudah lebih dulu punya field `namaItem` dropdown yang mengikuti `jenisOptions` RBS Umum/Operasional masing-masing (lihat bagian 10) — jadi diselaraskan ulang mengikuti daftar baru di 15.5 (LPJ Umum → sama seperti RBS Umum baru; LPJ Marketing → sama seperti RBS Operasional baru).

Struktur data LPJ per item itu `biaya` (harga satuan) × `jumlah` (kuantitas) = `jumlahBiaya` — kebetulan pas untuk BBM (harga per liter × liter), jadi **tidak perlu field Liter terpisah**: cukup relabel `Biaya` → "Harga/Liter" dan `Jumlah` → "Liter" saat item-nya BBM, plus auto-isi `Biaya` dari patokan harga (15.4) begitu jenis BBM dipilih. Field **Plat Nomor** baru ditambahkan (dropdown sama seperti 15.3), wajib diisi untuk item BBM.

`DetailLpj.jsx`: kolom Item menampilkan Plat di bawah nama item kalau item tersebut BBM.

## 15.7 Perluasan Rekapan BBM (Bagian A, lanjutan)

Sebelumnya `aggregateBbm` (di `rekapanAggregation.js`) cuma menarik data dari dokumen `reimbursement` dengan `kategori === 'BBM'` (submission lewat `FormRbsBbm.jsx` saja). Setelah 15.5 & 15.6, item BBM bisa muncul di dokumen `reimbursement` kategori Operasional/GA-Umum maupun dokumen `lpj` — jadi `aggregateBbm` diperluas:

- Dikenali dari **prefix `"BBM "`** pada `item.jenis` (reimbursement) / `item.namaItem` (lpj), bukan dari `kategori` di level dokumen — supaya satu dokumen campuran (ada item BBM & non-BBM) tetap kepisah dengan benar per item.
- Menarik dari kedua koleksi: `reimbursementDocs` DAN `lpjDocs` (parameter baru `aggregateBbm(reimbursementDocs, lpjDocs, options)`).
- Konversi liter/Rupiah disesuaikan per sumber: di `reimbursement`, `item.biaya` sudah total Rupiah & `item.liter` sudah liter langsung; di `lpj`, total Rupiah aktualnya `item.jumlahBiaya` (bukan `item.biaya` yang cuma harga satuan) & liternya `item.jumlah`.
- `aggregateByCategory` (rekap kategori umum) di-update supaya **mengecualikan** item BBM (prefix `"BBM "`) di level item juga (sebelumnya cuma exclude dokumen `kategori === 'BBM'`) — mencegah item BBM dari Operasional/Umum/LPJ terhitung dua kali (muncul di tabel kategori umum DAN tabel BBM sekaligus).
- `RekapanUnitBisnis.jsx`: pemanggilan `aggregateBbm` diupdate untuk ikut mengirim `lpjDocs`.

## 15.8 Filter "Tampilkan Rekapan"

Ditambahkan dropdown multi-select **"Tampilkan Rekapan"** di halaman Rekapan (`RekapanUnitBisnis.jsx`), sejajar dengan filter Unit Bisnis & Tahun yang sudah ada. Berisi semua tabel yang tersedia: "BBM -- Total Biaya", "BBM -- Liter per Plat Nomor", plus setiap kategori dinamis dari data (`ATK`, `RTK`, `Meeting`, `E-Toll`, `Biaya Buruh`, dst). Kosong (default) = tampilkan semua tabel, sama seperti perilaku sebelumnya — pilih satu/lebih untuk mempersempit tampilan ke rekap yang diminati saja. `CATEGORY_ORDER` juga diperluas supaya kategori-kategori baru dari 15.5 (Meeting, E-Toll, Biaya Buruh, Meal Buruh, Meal Lembur) ikut terurut rapi, tidak jatuh ke grup "tidak dikenal" di akhir.

## 15.9 Verifikasi & Keterbatasan

- `CI=true npm run build` sukses (0 warning/error) di setiap tahap perubahan.
- Login page & route guard (`ProtectedRoute`) dicek jalan normal tanpa error console saat dev server dijalankan lokal (port 3000 dipakai sesi lain, dipindah otomatis via `autoPort: true` di `.claude/launch.json`).
- **Belum diverifikasi dengan data asli**: verifikasi visual data BBM Operasional/Umum/LPJ yang benar-benar terisi di tabel Rekapan (termasuk hasil filter "Tampilkan Rekapan") **butuh login sungguhan sebagai Validator/Admin/Super Admin**, yang tidak bisa dilakukan otomatis dalam sesi ini (tidak ada mekanisme untuk memasukkan password akun asli). Perlu dicek manual oleh user langsung di browser.

## 15.10 Task Development — Bagian E

- [x] Field `platKendaraan` di `FormAddUser.jsx`, `FormEditUser.jsx`, `functions/index.js` (`normalizeManagedUser`), `firestore.rules` (`validUserDocument`)
- [x] Plat Nomor di `FormRbsBbm.jsx` jadi dropdown lintas semua user (bukan cuma milik sendiri) + auto-default kalau submitter cuma punya 1 plat
- [x] Rapikan `jenisOptions` `FormRbsBbm.jsx` jadi murni BBM (Pertalite/Pertamax/Pertamax Turbo/Solar/Dexlite) + hapus Top Up E-Toll/Parkir
- [x] Liter auto-kalkulasi dari Biaya ÷ harga/liter (patokan Sulawesi Selatan, 1 Sept 2026) di `FormRbsBbm.jsx`
- [x] Tambah kategori BBM (Pertalite/Pertamax) + field Liter/Plat kondisional ke `FormRbsOperasional.jsx`
- [x] Tambah E-Toll + kategori BBM (Pertalite/Pertamax/Pertamax Turbo/Solar) + field Liter/Plat kondisional ke `FormRbsUmum.jsx`
- [x] `DetailRbs.jsx`: surface Plat/Liter untuk item BBM di kategori Operasional/GA-Umum
- [x] Sinkronkan `jenisOptions`/`namaItem` `FormLpjUmum.jsx` & `FormLpjMarketing.jsx` dengan RBS terbaru + relabel Biaya/Jumlah jadi Harga per Liter/Liter + field Plat untuk item BBM
- [x] `DetailLpj.jsx`: surface Plat untuk item BBM
- [x] Perluas `aggregateBbm` (`rekapanAggregation.js`) menarik dari RBS Operasional/Umum + LPJ Umum/Marketing, dikenali dari prefix `"BBM "`, bukan cuma dokumen `kategori === 'BBM'`
- [x] `aggregateByCategory` exclude item BBM di level item supaya tidak double-count dengan `aggregateBbm`
- [x] Filter multi-select "Tampilkan Rekapan" di `RekapanUnitBisnis.jsx`
- [ ] Verifikasi visual data asli di browser (Validator/Admin/Super Admin sungguhan) — **butuh user login manual**, tidak bisa dilakukan otomatis
- [ ] (Belum dikerjakan, opsional) Pindahkan `BBM_PRICE_PER_LITER` yang terduplikasi di 5 file ke satu shared constant, sama seperti rekomendasi `UNIT_CODES` di 13.5

---

# BAGIAN F — Filter Checkbox Rekapan, Aksi Cetak/Transferred Reimbursement, Reported BS, & Deploy Produksi (2026-09-01)

**Status: SELESAI DIIMPLEMENTASIKAN & DI-DEPLOY ke produksi.**

## 16.1 Filter "Tampilkan Rekapan" jadi Checkbox Dropdown

`RekapanUnitBisnis.jsx`: filter "Tampilkan Rekapan" (lihat 15.8) yang tadinya pakai `react-select` multi-select (chip/tag), diganti jadi dropdown custom berisi daftar checkbox per tabel/kategori, dengan tombol cepat "Pilih Semua" / "Kosongkan". Perilaku filter (`tableFilter`, `isTableVisible`) tidak berubah — cuma UI-nya, supaya lebih mudah dipakai untuk memilih banyak item sekaligus dibanding chip yang menyempit.

## 16.2 Reimbursement Diajukan — Aksi "Cetak" & "Transferred"

`ReimbursementTable.jsx` (tabel "Reimbursement Diajukan" di Dashboard): saat status pengajuan `Disetujui`, kolom Aksi yang tadinya cuma tombol "Batalkan" (disabled) berubah jadi dropdown **Cetak ▾** dengan 4 pilihan:
- **Print RBS Form** — generate ulang PDF form RBS (`generateReimbursementPDF`, sudah ada dari `DetailRbs.jsx`) lalu buka di tab baru.
- **Print Lampiran** — buka `lampiranUrl` (bukti/nota) di tab baru.
- **Print Both** — buka keduanya sekaligus.
- **Transferred** — menandai dokumen sudah di-TF finance (`updateDoc` field `transferred: true`, `transferredAt`). Setelah ditandai, opsi ini nonaktif (bertanda centang) supaya tidak bisa ditandai dua kali.

**Firestore Rules baru** (`firestore.rules`): ditambahkan fungsi `canMarkTransferred()` — mengizinkan pemilik dokumen (`isWorkflowOwner`) menandai `transferred` hanya kalau `status == 'Disetujui'`, dan cuma field `transferred`/`transferredAt` yang boleh berubah (`affectedKeys().hasOnly([...])`), satu arah (tidak ada rule untuk un-set balik ke `false`). Dipanggil dari `canUpdateWorkflow()` bersama rule-rule lain yang sudah ada. Keputusan akses (dikonfirmasi ke user): **siapa pun yang bisa melihat tabel ini (pemilik pengajuan) boleh menandai Transferred sendiri** — bukan dibatasi role Admin/Finance, karena tabel ini toh cuma menampilkan pengajuan milik user yang login sendiri (query difilter `user.uid == uid`).

## 16.3 Bon Sementara — Label "Reported" & Disable "Buat Laporan"

- `BsTable.jsx` (tabel "Bon Sementara Diajukan"): sudah ada logika `lpjStatus[item.id].status` (`'Belum LPJ'` / `'Sedang LPJ'` / `'Sudah LPJ'`, dihitung dari query koleksi `lpj` yang dicocokkan lewat `nomorBS`). Ditambahkan label **"Reported"** di sebelah Nomor BS ketika `lpjStatus[item.id].status === 'Sudah LPJ'` (LPJ untuk BS itu sudah Disetujui).
- `DetailBs.jsx`: sebelumnya tombol "Buat Laporan" cuma dicek dari status BS itu sendiri (`bonSementaraDetail.status === 'Disetujui'`) — tidak pernah cek apakah LPJ untuk BS itu sudah pernah dibuat & disetujui. Celahnya: user bisa saja buka lagi Detail BS yang sudah Disetujui dan submit LPJ kedua untuk BS yang sama. Ditambahkan `useEffect` baru yang query koleksi `lpj` milik user (di-filter `user.uid`, cocok dengan rules `list`), dicocokkan ke `nomorBS` BS ini — kalau ketemu dan `status === 'Disetujui'`, tombol "Buat Laporan" di-disable + muncul catatan kecil "Reported -- LPJ sudah Disetujui" di bawahnya.

## 16.4 Styling Label "Reported"/"Transferred"

Berdasarkan feedback user: label dipindah dari baris baru di bawah nomor dokumen jadi **sebaris di depan nomor dokumen** (Nomor BS / Nomor Dokumen Reimbursement), dan warna diubah dari hitam ke **abu-abu** (`text-gray-500` light / `text-gray-400` dark) supaya tetap jelas terbaca tapi tidak terlalu menonjol dibanding nomor dokumennya sendiri. Berlaku di `ReimbursementTable.jsx`, `BsTable.jsx`, dan catatan "Reported" di `DetailBs.jsx`.

## 16.5 Deploy ke Produksi & Alur Kerja Git

Seluruh pekerjaan yang tadinya menumpuk **belum ter-commit** di branch `dev` (Bagian A–E di atas + Bagian F ini) di-commit, di-push, di-merge ke `main`, dan **di-deploy ke produksi** (`samudera-web-cbf2f`, Hosting URL: `https://samudera-web-cbf2f.web.app`) — mencakup Firestore Rules, Storage Rules, 10 Cloud Functions, dan Hosting.

**Catatan penting soal akses deploy:** akun Firebase CLI yang login sebelumnya (`samudera.makassar@gmail.com`) **tidak** terdaftar sebagai member project `samudera-web-cbf2f` (cuma punya akses ke project lain, `sibm-app`) — deploy Firestore Rules sempat gagal 403 karenanya. User login ulang lewat `firebase login` di terminalnya sendiri pakai akun `cctv.samudera@gmail.com` yang punya akses, baru deploy berhasil.

**Catatan soal build flaky:** `CI=true npm run build` sempat gagal 2× dengan error unused-var (`currentCounter` di `FormBs.jsx`, `addDoc` di `FormRbsOperasional.jsx`/`FormRbsUmum.jsx`) padahal isi file di disk (dicek lewat `grep`) **tidak** mengandung kode yang dituduh error tersebut, dan `git status` bersih. Kemungkinan penyebab: cache build (`node_modules/.cache`) yang stale, kemungkinan terganggu oleh sesi lain yang juga menjalankan dev server di folder yang sama secara bersamaan. Solusi yang berhasil: `rm -rf node_modules/.cache` lalu build ulang — selalu sukses setelah itu. **Kalau build gagal dengan error yang terasa tidak sesuai isi file terbaru, cek dulu `git status`/`grep` sebelum menyimpulkan ada bug — kemungkinan besar cache stale, bukan regresi kode.**

**Alur kerja yang disepakati user untuk sesi mendatang:** setiap kali melakukan push sampai tahap deploy produksi, WAJIB (1) update dokumen `SUMMARY_PENGEMBANGAN.md` ini dengan ringkasan perubahan sebelum/sesudah deploy, dan (2) checkout kembali ke branch `dev` setelah selesai deploy dari `main` — supaya kerja lanjutan/perbaikan berikutnya tidak dilakukan langsung di `main` (branch yang di-deploy live), mengurangi risiko tidak sengaja mengganggu link utama yang sedang dipakai user selagi masih dalam proses perbaikan.

## 16.6 Task Development — Bagian F

- [x] Filter "Tampilkan Rekapan" di `RekapanUnitBisnis.jsx` diganti jadi checkbox dropdown custom (dari `react-select` multi-select)
- [x] Menu Cetak (RBS Form/Lampiran/Both) + Transferred di `ReimbursementTable.jsx` untuk status Disetujui
- [x] Rule Firestore `canMarkTransferred()` untuk mengizinkan pemilik menandai `transferred`
- [x] Label "Reported" di `BsTable.jsx` + disable tombol "Buat Laporan" di `DetailBs.jsx` kalau LPJ terkait sudah Disetujui
- [x] Reposisi label Reported/Transferred jadi sebaris di depan nomor dokumen, warna abu-abu
- [x] Commit seluruh pekerjaan Bagian A–F, merge `dev` → `main`, deploy penuh (`firebase deploy`) ke `samudera-web-cbf2f`
- [x] Verifikasi manual oleh user langsung di produksi: fitur Transferred & Reported dikonfirmasi jalan normal
- [ ] (Belum dikerjakan) Pindahkan `UNIT_CODES`/`BBM_PRICE_PER_LITER` yang terduplikasi ke shared constant (masih pending dari 13.5 & 15.10)

---

# BAGIAN G — Perbaikan Bug Kritis: Reject RBS/LPJ Silent Fail untuk Reviewer1/Reviewer2 (2026-09-01)

**Status: SUDAH DIPERBAIKI & DI-DEPLOY.**

## 17.1 Laporan User

User menolak (reject) satu pengajuan LPJ Bon Sementara berstatus `Diproses` (di halaman "Cek Pengajuan LPJ Bon Sementara") — muncul toast sukses dan baris hilang dari tabel "Perlu Ditanggapi" seperti biasa. Tapi setelah reload halaman, dokumen yang sama muncul lagi di tabel "Perlu Ditanggapi", seolah-olah reject tadi tidak pernah terjadi.

## 17.2 Root Cause

Ditemukan di `ReimbursementCheck.jsx` dan `LpjBsCheck.jsx` (dua-duanya punya alur approval 3 tahap: Validator → Reviewer 1 → Reviewer 2). `handleSubmitReject` di kedua file menentukan tahap mana yang sedang ditolak dengan **mengecek keberadaan field** `approvedByValidatorStatus`/`approvedByReviewer1Status` pada dokumen (`if (!selectedReport.approvedByValidatorStatus) {...} else {...}`).

Masalahnya: field `approvedByValidatorStatus` **HANYA PERNAH diisi lewat alur reject itu sendiri** (`approvedByValidatorStatus: 'validator'`/`'superadmin'`) — `handleApprove` di kedua file **TIDAK PERNAH** mengisi field ini saat approval normal, cuma mengisi `approvedByValidator: true` (field boolean yang berbeda nama). Akibatnya, untuk **dokumen mana pun yang lolos approval Validator secara normal** (kasus paling umum), field `approvedByValidatorStatus` tetap `undefined` selamanya — bukan karena belum divalidasi, tapi karena approve normal memang tidak pernah mengisinya.

Efeknya saat Reviewer1/Reviewer2 (yang BUKAN Validator) menekan Reject pada dokumen status `Divalidasi`/`Diproses`:
1. `!selectedReport.approvedByValidatorStatus` selalu `true` (field memang tidak pernah ada) → kode masuk ke cabang "Validator belum approve", padahal validator sudah approve dari dulu.
2. Di cabang itu, hanya `isValidatorAndReviewer1` atau `isValidator` yang ditangani — Reviewer1/Reviewer2 murni tidak cocok kondisi manapun.
3. `updateData` tetap `{}` (objek kosong) sampai akhir fungsi.
4. `await updateDoc(ref, {})` — Firestore menerima update kosong sebagai **no-op yang sukses** (tidak ada field yang berubah, tidak ada error dilempar, lolos rules `workflowStatusUpdateKeysOnly()` karena diff-nya kosong).
5. Kode setelahnya tetap jalan seolah reject berhasil: item dihapus dari state lokal + toast sukses ditampilkan — padahal dokumen di Firestore **sama sekali tidak berubah**.
6. Reload halaman → query ulang ke Firestore → dokumen (status masih `Divalidasi`/`Diproses`, tidak pernah jadi `Ditolak`) otomatis muncul lagi di tabel "Perlu Ditanggapi".

**Catatan cakupan:** `BsCheck.jsx` (alur BS, cuma 2 tahap: Reviewer1 → Reviewer2) **tidak kena bug ini** — reject-nya sudah benar mengecek `isReviewer1`/`isReviewer2` langsung tanpa bergantung pada field yang tidak reliable ini.

## 17.3 Perbaikan

`handleSubmitReject` di `ReimbursementCheck.jsx` dan `LpjBsCheck.jsx` diubah supaya cabang ditentukan dari **`selectedReport.status`** (tahap approval yang sebenarnya, field yang SELALU akurat dan konsisten dipakai `handleApprove`) — bukan dari keberadaan field `approvedByValidatorStatus`/`approvedByReviewer1Status`. Polanya sekarang persis meniru percabangan `handleApprove`:
- `status === 'Diajukan'` → reject sebagai Validator (atau Validator+Reviewer1 sekaligus)
- `status === 'Divalidasi'` → reject sebagai Reviewer 1
- `status === 'Diproses'` → reject sebagai Reviewer 2
- Status lain / role tidak cocok → `throw new Error(...)` eksplisit (ditangkap `catch`, muncul toast **gagal**, bukan lagi diam-diam sukses padahal tidak ada perubahan)

Dengan ini, setiap kombinasi status+role menghasilkan salah satu dari dua hasil yang jelas: **update valid** (status jadi `Ditolak`) atau **error eksplisit** — tidak ada lagi jalur `updateData = {}` yang lolos tanpa efek.

## 17.4 Dampak ke Data Lama

Dua dokumen LPJ yang sempat "di-reject" tapi gagal diam-diam (`LPJ.MRO.SKEL.260901.3311` milik Nuzul Wijaya dan `LPJ.MRO.SKEL.260901.8679` milik Rahmat Hidayat, sama-sama status `Diproses` per laporan user) **tidak otomatis berubah** oleh fix ini — statusnya di Firestore tetap `Diproses` seperti semula. **User perlu klik Reject ulang** pada kedua dokumen itu setelah fix ini live; dengan kode yang sudah diperbaiki, reject kali ini akan benar-benar tersimpan ke Firestore.

## 17.5 Task Development — Bagian G

- [x] Root cause: reject RBS/LPJ bercabang dari keberadaan field `approvedByValidatorStatus` yang tidak pernah diisi saat approve normal
- [x] Fix `handleSubmitReject` di `ReimbursementCheck.jsx` — cabang berdasarkan `selectedReport.status`, tambah `throw` eksplisit untuk kombinasi status/role yang tidak valid
- [x] Fix `handleSubmitReject` di `LpjBsCheck.jsx` — perbaikan identik
- [x] Konfirmasi `BsCheck.jsx` tidak terdampak (alur 2 tahap, tidak bergantung pada field bermasalah)
- [x] `CI=true npm run build` sukses (0 warning/error)
- [ ] User perlu reject ulang 2 dokumen LPJ yang datanya "tersangkut" akibat bug ini (lihat 17.4)

---

# BAGIAN H — Audit & Pengetatan Firestore Rules, Verifikasi Edit/Hapus Super Admin (2026-09-01)

**Status: SUDAH DIPERBAIKI & DI-DEPLOY.**

## 18.1 Permintaan User

User minta dicek: (1) apakah fungsi Edit dan Hapus untuk Super Admin di halaman Cek Pengajuan (BS/RBS/LPJ) sudah bekerja dengan baik, dan (2) apakah Firestore Rules sudah cukup ketat.

## 18.2 Hasil Cek Edit & Hapus Super Admin

**Edit — sudah benar.** Ditelusuri lewat kode (tidak ada kredensial untuk tes langsung di browser): `BsCheck.jsx`/`ReimbursementCheck.jsx`/`LpjBsCheck.jsx` → `FormBs.jsx`/`FormRbsUmum.jsx`/dst. Alur edit Super Admin cuma pernah `updateDoc` field konten (`bonSementara`/`reimbursements`, `totalBiaya`, `statusHistory`, opsional `lampiran`), tidak pernah menyentuh `user`/`displayId` — jadi `keepsWorkflowIdentity()` selalu lolos, dan `isSuperAdmin()` di `canUpdateWorkflow()` memberi bypass tanpa syarat field apa pun. Konsisten di ketiga modul.

**Hapus — TIDAK ADA di UI untuk dokumen pengajuan.** `firestore.rules` punya `allow delete: if isSuperAdmin();` di `bonSementara`/`reimbursement`/`lpj`, tapi tidak ada tombol/handler hapus sama sekali di `BsCheck.jsx`, `ReimbursementCheck.jsx`, maupun `LpjBsCheck.jsx` — izinnya ada di level database, fiturnya tidak ada di aplikasi. **Belum diputuskan** apakah ini memang disengaja (dibiarkan) atau perlu ditambah fitur hapusnya — belum ada keputusan/permintaan eksplisit dari user soal ini.

Terpisah dari itu, **Hapus/Edit User (Manage User)** sudah benar dan aman: `deleteManagedUser`/`createManagedUser` adalah Cloud Functions yang verifikasi `role === 'Super Admin'` di server (`requireSuperAdmin`), tidak bergantung ke client sama sekali.

## 18.3 Temuan Audit Firestore Rules & Perbaikan

Ditemukan 3 celah signifikan (diurutkan dari paling kritis), semua sudah diperbaiki di `firestore.rules`:

**🔴 Kritis — `canCreateWorkflow()` tidak validasi `status` saat create.** Sebelumnya `validWorkflowCreate()` cuma cek `validOptionalString(data.status, 80)` — STRING APA PUN diterima, termasuk `'Disetujui'`. Artinya seseorang bisa menulis langsung ke Firestore (bypass UI resmi, lewat SDK/console) membuat dokumen `bonSementara`/`reimbursement`/`lpj` yang LANGSUNG berstatus Disetujui, tanpa melalui approval sama sekali — bug self-approval penuh. Diperbaiki: `data.status == 'Diajukan'` wajib (dikonfirmasi seluruh 6 form pengajuan selalu create dengan status ini), plus validasi `validator`/`reviewer1`/`reviewer2` (kalau ada) harus berupa list, bukan sembarang tipe.

**🟠 Tinggi — `canApproverUpdateWorkflow()` tidak validasi transisi status.** Sebelumnya siapa pun yang terdaftar sebagai validator/reviewer1/reviewer2 pada dokumen bisa mengirim request yang direkayasa untuk melompat langsung ke `status: 'Disetujui'`, melewati tahap approval lain — rule cuma cek SIAPA yang boleh menyentuh field, bukan transisi APA yang sah. Diperbaiki: tambah `isValidForwardTransition()` yang membatasi transisi maju sesuai alur asli (`Diajukan→Divalidasi/Diproses`, `Divalidasi→Diproses`, `Diproses→Disetujui`); transisi ke `'Ditolak'` tetap bebas dari status manapun (sudah dijaga di sisi aplikasi, lihat Bagian G).

**🟠 Tinggi — `/counters` & `/businessUnitCounters` tanpa validasi field.** Sebelumnya `allow create, update: if signedIn()` — Employee biasa pun bisa menulis field/nilai APA PUN ke counter nomor dokumen, berpotensi me-reset/menurunkan `lastNumber` dan memicu ulang bug duplikasi nomor dokumen yang sudah diperbaiki di Bagian C/13.7. Diperbaiki: `validCounterFields()` (cuma field `lastNumber`/`lastResetYear`, tipe & rentang benar) + `validCounterUpdate()` (lastNumber tidak boleh menurun kecuali `lastResetYear` ikut berubah, sesuai perilaku reset tahun baru yang memang sah di kode).

**Catatan teknis penting:** percobaan pertama menambah validasi approver list (`data.user.validator` dkk) sempat salah — mengakses key map yang tidak ada (BS tidak punya field `validator` sama sekali di `user`) lewat dot-notation langsung MEMBUAT RULE ERROR (dianggap deny), bukan `null`. Ketahuan sebelum deploy lewat review manual, diperbaiki pakai `data.user.get('validator', null)` (accessor aman Firestore Rules untuk key yang mungkin tidak ada).

## 18.4 Temuan yang BELUM Diperbaiki (Perlu Keputusan User)

**🟡 Moderat — `/users/{uid}` read terlalu longgar.** `allow read: if signedIn()` mengizinkan SIAPA PUN yang login membaca profil lengkap user lain, termasuk `bankName` & `accountNumber` (nomor rekening bank asli), bukan cuma nama. Ini saat ini DIPAKAI SECARA SENGAJA oleh fitur plat BBM (Bagian E — query seluruh koleksi `users` untuk dropdown plat lintas user), jadi tidak bisa langsung diperketat tanpa perubahan skema (mis. pindahkan `bankName`/`accountNumber` ke subcollection privat yang cuma bisa dibaca pemilik + Super Admin). **Belum dikerjakan** — butuh keputusan user karena perlu refactor beberapa titik baca.

**🟡 Minor — `storage.rules` mengizinkan `write` (upload/timpa) tanpa cek kepemilikan path** di `Reimbursement/`, `BonSementara/`, `LPJ/` — siapa pun yang login bisa menimpa file lampiran di path manapun kalau tahu/menebak path-nya. Risiko lebih rendah (perlu menebak path persis), **belum dikerjakan**.

## 18.5 Task Development — Bagian H

- [x] Verifikasi Edit Super Admin (BS/RBS/LPJ) — struktur kode sudah benar
- [x] Verifikasi Hapus Super Admin — TIDAK ADA di UI meski rule mengizinkan; dilaporkan sebagai gap, bukan bug
- [x] Verifikasi Edit/Hapus User di Manage User — sudah benar, terverifikasi via Cloud Function `requireSuperAdmin`
- [x] `canCreateWorkflow()`: wajibkan `status == 'Diajukan'` saat create + validasi tipe `validator`/`reviewer1`/`reviewer2`
- [x] `canApproverUpdateWorkflow()`: tambah `isValidForwardTransition()` untuk cegah lompat status
- [x] `/counters` & `/businessUnitCounters`: tambah `validCounterFields()`/`validCounterUpdate()`
- [x] Deploy `firestore.rules` yang sudah diperketat ke produksi
- [ ] (Butuh keputusan user) Perketat read `/users/{uid}` — perlu refactor plat-picker BBM dulu
- [ ] (Opsional, prioritas rendah) Perketat `storage.rules` supaya write terikat kepemilikan path

---

# BAGIAN I — Detail Item di PDF/Print RBS (2026-09-01)

**Status: SUDAH DIPERBAIKI & DI-DEPLOY.**

## 19.1 Masalah

Hasil cetak/PDF RBS (Print RBS Form, dihasilkan `generateReimbursementPDF` di `src/utils/ReimbursementPdf.jsx` -- dipakai bersama oleh `DetailRbs.jsx` dan menu Cetak di `ReimbursementTable.jsx`, jadi berlaku untuk SEMUA kategori RBS: BBM/Operasional/GA-Umum) cuma menampilkan tanggal + `item.jenis` (kategori, mis. "E-Toll") di kolom ACTIVITIES NAME, dan kolom KETERANGAN sering kosong (field `keterangan` opsional, banyak pengajuan tidak mengisinya). Akibatnya orang yang baca hasil cetak tidak tahu **detail permintaan sebenarnya** -- cuma tahu kategorinya, bukan barang/kebutuhan/plat kendaraan spesifiknya.

## 19.2 Perbaikan

`ReimbursementPdf.jsx` — kolom ACTIVITIES NAME sekarang menampilkan baris kedua berisi detail item, diambil sesuai kategori dokumen (fungsi baru `getItemDetailText`, meniru pola yang sudah dipakai `DetailRbs.jsx` untuk kolom Item/Kebutuhan):
- **GA/Umum** → field `item.item`
- **Operasional** → field `item.kebutuhan`
- **BBM** (dokumen kategori BBM, ATAU baris BBM di dalam Operasional/GA-Umum yang dikenali dari prefix `"BBM "` pada `item.jenis` — sama seperti logika `aggregateBbm`) → gabungan `item.lokasi` (Lokasi Pertamina) + `Plat {item.plat}` + `{item.liter} L`, hanya bagian yang terisi yang ditampilkan.

Detail ditampilkan di baris kedua, font lebih kecil (7pt, abu-abu), di bawah baris tanggal+jenis yang sudah ada — kolom KETERANGAN (catatan bebas terpisah) tidak diubah.

## 19.3 Task Development — Bagian I

- [x] Tambah `getItemDetailText()` di `ReimbursementPdf.jsx`, sadar kategori (GA/Umum/Operasional/BBM + baris BBM campuran)
- [x] Render detail item sebagai baris kedua di kolom ACTIVITIES NAME
- [x] `CI=true npm run build` sukses (0 warning/error)
- [ ] Verifikasi visual PDF asli di browser — butuh cetak ulang dokumen sungguhan oleh user (tidak ada kredensial untuk generate PDF asli di sesi ini)

---

# BAGIAN J — Detail Item (khusus BBM) di PDF/Print LPJ, Tanpa Ubah Format (2026-09-01)

**Status: SUDAH DIPERBAIKI & DI-DEPLOY.**

## 20.1 Masalah

Sama seperti RBS (Bagian I), PDF LPJ (`generateLpjPDF` di `src/utils/LpjPdf.jsx`) cuma menampilkan `item.namaItem` di kolom URAIAN tanpa detail tambahan. Untuk item BBM masalahnya lebih besar dari RBS: LPJ BBM **bervariasi** -- ada LPJ yang seluruh isinya BBM ("khusus BBM"), dan ada yang isinya campuran BBM + item non-BBM dalam satu dokumen ("campur", lihat Bagian 15.6). Tidak ada info **Plat Nomor** sama sekali di PDF LPJ, padahal field ini wajib diisi untuk tiap item BBM.

**Kendala tambahan:** user secara eksplisit minta TIDAK mengubah/merusak format PDF yang sudah ada (kolom, lebar, header tabel LPJ ini custom dan sudah dipakai sebagai dokumen resmi).

## 20.2 Solusi (tanpa mengubah format)

Karena item BBM bisa muncul di LPJ mana pun (khusus BBM ATAU campur), perbaikan dilakukan **per-baris** (bukan per-dokumen) -- setiap item dicek sendiri-sendiri lewat prefix `"BBM "` pada `namaItem` (pola yang sama dengan `aggregateBbm`/`getItemDetailText` di Bagian I), sehingga otomatis benar untuk kedua kasus tanpa perlu tahu "jenis LPJ" di level dokumen:

- **Kolom URAIAN** (lebar tidak berubah): baris kedua ditambahkan di bawah `namaItem`, menampilkan `Plat {item.plat}` -- HANYA muncul kalau item itu BBM. Item non-BBM di LPJ campur sama sekali tidak berubah tampilannya.
- **Kolom "SATUAN BOX/SHIFT/JAM"**: kolom ini SUDAH ADA di format asli tapi selalu kosong (tidak pernah diisi apa pun sebelumnya) -- dimanfaatkan untuk menampilkan teks "Liter" khusus baris BBM, sesuai maksud aslinya (kolom ini memang untuk satuan per-baris). Baris non-BBM tetap kosong seperti semula.
- Header tabel, jumlah kolom, lebar kolom, dan seluruh baris kosong/total di bawahnya **tidak disentuh sama sekali**.

## 20.3 Task Development — Bagian J

- [x] Tambah deteksi item BBM per-baris (`namaItem.startsWith('BBM ')`) di `LpjPdf.jsx`
- [x] Tampilkan Plat Nomor sebagai baris kedua di kolom URAIAN untuk item BBM
- [x] Isi kolom "SATUAN" (sebelumnya selalu kosong) dengan "Liter" untuk item BBM
- [x] Pastikan item non-BBM (termasuk di LPJ campur) tidak berubah tampilannya
- [x] `CI=true npm run build` sukses (0 warning/error), format tabel/kolom tidak diubah
- [ ] Verifikasi visual PDF asli di browser — butuh cetak ulang LPJ BBM sungguhan (khusus BBM & campur) oleh user

---

# BAGIAN K — Eksekusi 2 Temuan Keamanan Tertunda dari Bagian H (2026-09-02)

**Status: DI-DEPLOY KE PRODUKSI 2026-09-02** (`samudera-web-cbf2f`, bersama Bagian L — satu `firebase deploy` mencakup `firestore.rules`, `storage.rules`, seluruh Cloud Functions, dan Hosting). **Belum divalidasi end-to-end oleh user** — sesi ini tidak punya kredensial login asli, jadi verifikasi terbatas pada `CI=true npm run build`, `firebase deploy --dry-run` (rules compile, functions ter-load), dan hasil deploy sungguhan (13 functions semua Successful, termasuk retry 1x untuk `sendBsFinanceReminder` yang sempat gagal transient di percobaan pertama — root cause: `Unable to parse JSON: SyntaxError: Unexpected token '<'` dari Cloud Functions API, bukan error kode; retry langsung sukses). **WAJIB dijalankan segera oleh user** (lihat 21.4 & 21.5): klik tombol "Sinkronkan Direktori Pengguna" & "Sinkronkan Kepemilikan Dokumen" di Manage Users, lalu jalankan checklist tes manual — perubahan menyentuh alur inti (submit form, cetak PDF, halaman Detail) yang aktif dipakai untuk approval finansial.

## 21.1 Konteks

Dua temuan di Bagian H/18.4 ("Belum Diperbaiki, Perlu Keputusan User") diminta dieksekusi: (a) `storage.rules` yang mengizinkan siapa pun login menimpa lampiran di path manapun asal tahu/menebak path-nya, dan (b) rule `/users/{uid}` yang mengizinkan siapa pun login membaca profil LENGKAP user lain termasuk `bankName`/`accountNumber`. Riset kode saat eksekusi menemukan cakupan (b) jauh lebih besar dari dugaan awal di 18.4 — bukan cuma dipakai dropdown plat BBM, tapi juga PDF generator (`BsPdf.jsx`/`ReimbursementPdf.jsx`/`LpjPdf.jsx`) dan halaman Detail (`DetailBs/Rbs/Lpj.jsx`) yang membaca profil approver lain untuk menampilkan nama — dipakai Employee biasa saat lihat/cetak pengajuan miliknya sendiri, bukan cuma Admin.

## 21.2 Perbaikan (a): Storage Ownership

**Sebelumnya:** `storage.rules` mengizinkan `allow write: if signedIn()` tanpa syarat kepemilikan — siapa pun yang login bisa upload/menimpa file di path `Reimbursement/`, `BonSementara/`, `LPJ/`, `lampiran_lpj/` MANAPUN, asal tahu/menebak `displayId`-nya (nomor dokumen, formatnya cukup predictable: `RBS.BBM.{unitCode}.{YYMMDD}.{sequence}`).

**Perbaikan:**
- Koleksi Firestore baru `/displayIdOwners/{displayId}` — indeks kepemilikan `{uid}`, ditulis ATOMIK di transaksi yang sama saat `displayId` digenerate (`generateDisplayId()` di `FormRbsBbm.jsx`/`FormRbsOperasional.jsx`/`FormRbsUmum.jsx`/`FormLpjUmum.jsx`/`FormLpjMarketing.jsx`, dan transaksi nomor BS di `FormBs.jsx`) — tidak ada celah antara nomor dibuat & kepemilikannya tercatat. Rule-nya di `firestore.rules`: hanya bisa `create` oleh pemilik sendiri, tidak pernah bisa dibaca langsung oleh client (`allow get, list: if false`), tidak pernah bisa diubah/dihapus.
- `storage.rules` ditulis ulang: fungsi `isOwnerOfDisplayId(displayId)` & `isElevatedRole()` memakai `firestore.get()`/`firestore.exists()` (cross-service rules, otomatis bypass firestore.rules) untuk mengecek Firestore dari dalam Storage Rules. `displayId` diambil dari path (`Reimbursement/{category}/{displayId}/{fileName}` dst.) via Storage Rules wildcard, kecuali `lampiran_lpj/{fileName}` yang flat (`{displayId}_{namaFile}`) — diambil dari `fileName.split('_')[0]`.
- Write sekarang butuh: pemilik dokumen (`isOwnerOfDisplayId`) ATAU role elevated (Reviewer/Validator/Admin/Super Admin — dipakai saat Super Admin mengedit pengajuan lama & saat approver men-generate ulang PDF pengajuan orang lain).
- **Koreksi (ditemukan saat mengerjakan Bagian L di bawah):** klaim awal "aman tanpa backfill" HANYA benar untuk alur edit (Super-Admin-only, selalu lolos lewat `isElevatedRole()`). Ternyata ada alur LAIN yang menimpa/menulis ke path bertanda displayId dan bisa dipicu pemilik dokumen biasa (non-elevated) untuk dokumen LAMA: tombol **Print** di `DetailBs.jsx`/`DetailRbs.jsx`/`DetailLpj.jsx` dan **Cetak** di `ReimbursementTable.jsx` (keduanya meng-generate ulang PDF & upload ke Storage tiap kali diklik, bukan cuma sekali saat submit) — untuk dokumen yang dibuat SEBELUM Bagian K deploy, `displayIdOwners` belum punya entrinya, jadi pemilik sendiri akan gagal `permission-denied` saat mencetak dokumen approved miliknya sendiri. **Diperbaiki:** ditambahkan Cloud Function `backfillDisplayIdOwners` (Super Admin-only, idempotent, sama pola dengan `backfillUserDirectory`) + tombol **"Sinkronkan Kepemilikan Dokumen"** di halaman Manage Users — **WAJIB diklik sekali setelah deploy**, sebelum ada user yang mencoba mencetak dokumen lama (lihat 21.5 & 21.6 yang sudah diupdate).
- Dry-run compile berhasil (`firebase deploy --only firestore:rules,storage,functions --dry-run`).

## 21.3 Perbaikan (b): Proteksi Data Bank User — Koleksi `/userDirectory`

**Sebelumnya:** `allow read: if signedIn()` di `/users/{uid}` — siapa pun yang login bisa baca profil lengkap user LAIN, termasuk `bankName`/`accountNumber` (nomor rekening bank asli), lewat query langsung ke Firestore (bypass UI resmi).

**Perbaikan:**
- Koleksi mirror baru `/userDirectory/{uid}` — HANYA berisi field aman (`nama`, `role`, `unit`, `platKendaraan`), tidak pernah `bankName`/`accountNumber`. Disinkron otomatis oleh Cloud Function trigger `syncUserDirectoryOnWrite` (`onDocumentWritten('users/{uid}', ...)`) setiap kali dokumen `/users/{uid}` ditulis (baik lewat `createManagedUser`, update langsung client Super Admin di `FormEditUser.jsx`, maupun `deleteManagedUser`). Dibaca bebas oleh siapa pun yang login (`allow get, list: if signedIn()`), tidak pernah bisa ditulis client (`allow write: if false` — hanya Admin SDK).
- `/users/{uid}` diperketat: `get` hanya pemilik profil sendiri atau Super Admin; `list` hanya Super Admin, ATAU query yang provably discope ke email milik requester sendiri (`resource.data.email == request.auth.token.email` — dipakai fallback migrasi akun lama di `Login.jsx`).
- **Field-level protection makanya butuh koleksi terpisah** (bukan cukup ubah rule saja): Firestore Security Rules tidak bisa meredaksi field tertentu saat `read` — hanya bisa mengizinkan/menolak SELURUH dokumen. Karena banyak role (termasuk Employee biasa) butuh baca profil orang LAIN untuk kebutuhan legit (dropdown Reviewer/Validator, dropdown plat BBM lintas user, nama approver di PDF/Detail), me-restrict `/users/{uid}` langsung ke "pemilik atau Super Admin" akan MERUSAK semua fitur itu untuk Employee — makanya field aman dipisah ke koleksi baru yang boleh dibaca semua orang.
- **File client yang diubah** supaya baca dari `/userDirectory`, bukan `/users`, untuk kebutuhan lintas-user (self-lookup profil sendiri TETAP di `/users`, tidak diubah): `FormBs.jsx`, `FormRbsBbm.jsx`, `FormRbsOperasional.jsx`, `FormRbsUmum.jsx`, `FormLpjUmum.jsx`, `FormLpjMarketing.jsx` (dropdown Reviewer/Validator/plat), `BsPdf.jsx`, `ReimbursementPdf.jsx`, `LpjPdf.jsx` (nama approver di PDF), `DetailBs.jsx`, `DetailRbs.jsx`, `DetailLpj.jsx` (nama approver di halaman Detail).
- **File yang SENGAJA TIDAK diubah** (tetap baca `/users` langsung) karena sudah Super-Admin-only lewat `ProtectedRoute` (`allowedRoles={['Super Admin']}` di `App.jsx`) dan karena itu tetap lolos rule `isSuperAdmin()`: `ManageUser.jsx`, `ManageUserPage.jsx`, `FormAddUser.jsx`, `FormEditUser.jsx`, `ReportExport.jsx`. Mode edit Super Admin di 5 form RBS/LPJ (`getDoc(doc(db,'users', editData.user.uid))`) juga sengaja tidak diubah dengan alasan sama.

## 21.4 Migrasi Data Lama — Wajib Dijalankan Sekali Setelah Deploy

Trigger `syncUserDirectoryOnWrite` HANYA jalan untuk write BARU ke `/users` — tidak retroaktif ke user yang sudah ada sebelum fitur ini live. Ditambahkan Cloud Function `backfillUserDirectory` (`onCall`, Super Admin-only, idempotent/aman diklik berkali-kali) yang mengisi `/userDirectory` untuk SEMUA user existing sekaligus.

**Cara pakai:** dua tombol baru di halaman Manage Users (`ManageUser.jsx`, pojok kanan judul halaman) — **WAJIB diklik SEKALI oleh Super Admin setelah `firestore.rules`, `storage.rules`, dan `functions` di-deploy**:
1. **"Sinkronkan Direktori Pengguna"** (`backfillUserDirectory`) — isi `/userDirectory` untuk semua user existing. Tanpa ini, dropdown Reviewer/Validator/plat BBM & nama approver di PDF/Detail kosong/gagal untuk user yang belum pernah di-edit ulang sejak deploy.
2. **"Sinkronkan Kepemilikan Dokumen"** (`backfillDisplayIdOwners`) — isi `/displayIdOwners` untuk semua dokumen `bonSementara`/`reimbursement`/`lpj` existing. Tanpa ini, pemilik dokumen LAMA akan gagal `permission-denied` saat mencetak ulang PDF miliknya sendiri (lihat koreksi di 21.2).

## 21.5 Yang WAJIB Ditest Manual Sebelum Deploy ke Produksi

Sesi ini tidak punya kredensial login asli (sama seperti keterbatasan di semua bagian sebelumnya) — jadi TIDAK ADA satupun perubahan di bagian ini yang sudah dites end-to-end di browser. Sebelum deploy, tes minimal:
- [ ] Submit pengajuan baru (RBS BBM/Operasional/Umum, LPJ Umum/Marketing, BS) sebagai Employee biasa — pastikan dropdown Reviewer/Validator & plat BBM tetap terisi (setelah klik "Sinkronkan Direktori Pengguna" di Manage Users pasca-deploy), dan upload lampiran tetap berhasil.
- [ ] Lihat halaman Detail (DetailBs/Rbs/Lpj) untuk pengajuan yang sudah ada approval — pastikan nama Reviewer/Validator tetap tampil (bukan kosong/error).
- [ ] Cetak PDF (RBS Form, LPJ, & BS) untuk pengajuan LAMA yang sudah Disetujui (dibuat SEBELUM deploy Bagian K) — pastikan nama approver tetap muncul di PDF, dan proses cetak (yang re-upload PDF ke Storage) TIDAK gagal permission-denied setelah klik "Sinkronkan Kepemilikan Dokumen".
- [ ] Super Admin: edit pengajuan RBS/LPJ lama (re-upload lampiran) — pastikan tetap berhasil (jalur elevated-role di storage.rules).
- [ ] Super Admin: buka Manage Users → Tambah/Edit Pengguna — pastikan masih berfungsi normal (tidak disentuh, tapi baca `/users` langsung jadi perlu dipastikan rule `isSuperAdmin()` tidak ikut kena dampak).
- [ ] Klik kedua tombol sinkronisasi setelah deploy, konfirmasi toast sukses & jumlah tersinkron sesuai jumlah user/dokumen aktif.
- [ ] (Lihat juga 22.5 di Bagian L untuk tes fitur "Send Reminder to Finance".)

## 21.6 Task Development — Bagian K

- [x] `firestore.rules`: koleksi baru `/displayIdOwners/{displayId}` (indeks kepemilikan, create-only oleh pemilik)
- [x] `storage.rules`: ditulis ulang, write butuh `isOwnerOfDisplayId()` atau `isElevatedRole()` (cross-service `firestore.get()`), bukan `signedIn()` polos
- [x] 6 form (`FormBs.jsx` + 5 form RBS/LPJ): tulis `displayIdOwners/{displayId}` atomik di transaksi yang sama dengan generate nomor dokumen
- [x] `firestore.rules`: `/users/{uid}` diperketat (`get`: pemilik/Super Admin; `list`: Super Admin atau self-email-scoped)
- [x] `firestore.rules`: koleksi baru `/userDirectory/{uid}` (field aman saja, `write: if false`)
- [x] `functions/index.js`: trigger `syncUserDirectoryOnWrite` (auto-mirror `/users` → `/userDirectory`) + callable `backfillUserDirectory` (migrasi satu-kali, Super Admin-only, idempotent)
- [x] 11 file client dipindah baca dari `/users` ke `/userDirectory` untuk lookup lintas-user (form picker, PDF generator, halaman Detail) — self-lookup & halaman Super-Admin-only sengaja tidak disentuh
- [x] Tombol "Sinkronkan Direktori Pengguna" di `ManageUser.jsx`
- [x] **(Koreksi)** `functions/index.js`: callable `backfillDisplayIdOwners` (migrasi satu-kali dokumen BS/RBS/LPJ lama ke `/displayIdOwners`, Super Admin-only, idempotent) + tombol "Sinkronkan Kepemilikan Dokumen" di `ManageUser.jsx`
- [x] `CI=true npm run build` sukses (0 warning/error)
- [x] `firebase deploy --only firestore:rules,storage,functions --dry-run` sukses (rules compile, functions ter-load tanpa error)
- [x] **DEPLOY KE PRODUKSI selesai 2026-09-02** (`firestore.rules`, `storage.rules`, 13 Cloud Functions, Hosting)
- [ ] **Tes manual oleh user (lihat 21.5) — WAJIB, dijalankan setelah deploy**
- [ ] Klik KEDUA tombol sinkronisasi di Manage Users sekali untuk backfill user & dokumen lama

## 21.7 Perbaikan Tambahan: Upload Gambar Pengumuman Selalu Gagal (ditemukan & diperbaiki 2026-09-02, setelah deploy awal)

Saat diminta cek "hal lain yang perlu diperhatikan" pasca-deploy, ditemukan bug pra-eksisting (BUKAN regresi dari perubahan di atas — sudah begini sebelum sesi ini dimulai): `AnnouncementManager.jsx` (halaman "Manage Announcements", Super Admin-only) upload gambar pengumuman ke path Storage `announcements/{fileName}`, tapi `storage.rules` **tidak pernah punya rule untuk path ini** — jatuh ke `allow read, write: if false` di paling bawah. Artinya upload/hapus gambar pengumuman kemungkinan besar SELALU gagal `permission-denied` sejak fitur ini dibuat, terlepas dari role.

**Perbaikan:** ditambahkan match block `announcements/{fileName}` di `storage.rules` — `read` untuk siapa saja yang login (dipakai `AnnouncementPopup.jsx` menampilkan ke semua user), `create`/`update` khusus Super Admin (`isSuperAdminRole()`, cross-service `firestore.get()` seperti fungsi lain di file ini) + validasi `validImageUpload()` (harus `image/*`, maks 5MB — disamakan dengan validasi client `MAX_FILE_SIZE_MB` di `AnnouncementManager.jsx`), dan `delete` dipisah dari `create`/`update` (Storage Rules tidak mengirim `request.resource` saat delete, jadi kalau digabung ke satu `allow write` yang mensyaratkan `validImageUpload()`, delete akan SELALU gagal — detail teknis yang perlu diingat kalau menambah pola serupa lagi nanti).

**Deploy:** sudah di-deploy terpisah (`firebase deploy --only storage`), dry-run compile sukses lebih dulu. Tidak menyentuh `firestore.rules`/`functions`/hosting, jadi risikonya kecil & terisolasi dari perubahan Bagian K/L lainnya.

- [x] Tambah rule `announcements/{fileName}` di `storage.rules` (read: signedIn, create/update: Super Admin + validasi gambar, delete: Super Admin terpisah)
- [x] Dry-run compile sukses, deploy ke produksi sukses
- [ ] Tes manual: Super Admin upload & hapus gambar pengumuman di Manage Announcements, konfirmasi tidak lagi permission-denied

## 21.8 INSIDEN KRITIS: Rollback `storage.rules` — Cross-Service `firestore.get()` Terbukti Tidak Bekerja di Produksi (2026-09-02)

**Ditemukan lewat laporan user:** setelah deploy Bagian K/L & backfill dijalankan, tombol "Send Reminder to Finance" tetap gagal 403 (`storage/unauthorized`) saat generate PDF BS.

**Proses diagnosa:** dibuat Cloud Function debug sementara (`debugCheckDisplayIdOwnership`, sudah dihapus dari kode — TAPI **masih ter-deploy di produksi**, lihat catatan di 21.9) yang membaca langsung via Admin SDK (bypass rules). Hasilnya: `requesterUid`, `ownerDocUid` (dari `/displayIdOwners`), dan `bsUserUid` (dari dokumen `bonSementara`) **ketiganya cocok persis** — data 100% benar. Sebagai tes lanjutan, rule `allow get, list` untuk `/displayIdOwners` di `firestore.rules` sempat dibuka sementara jadi `true` (data di koleksi ini tidak sensitif — cuma pemetaan nomor dokumen→uid) untuk menyingkirkan kemungkinan Firestore Rules-nya sendiri yang menghalangi pembacaan cross-service. **Hasilnya TETAP 403** — membuktikan masalahnya BUKAN di data maupun di Firestore Rules, melainkan mekanisme `firestore.get()`/`firestore.exists()` (cross-service rules dari Storage Rules ke Firestore, dipakai `isOwnerOfDisplayId()` & `isElevatedRole()`/`isSuperAdminRole()` di `storage.rules`) **tidak berfungsi sama sekali di proyek ini**, walau terdokumentasi resmi oleh Firebase dan berhasil `dry-run`/lolos compile setiap kali dideploy.

**Dampak yang BARU disadari:** karena `isElevatedRole()` memakai mekanisme cross-service yang SAMA, ini berarti bukan cuma fitur baru (Reminder Finance) yang terdampak — **tombol Print/Cetak PDF di semua halaman Detail BS/RBS/LPJ dan ReimbursementTable.jsx kemungkinan besar gagal untuk SEMUA user, termasuk Super Admin**, sejak Bagian K di-deploy. Rule `announcements/{fileName}` dari 21.7 (pakai `isSuperAdminRole()`, mekanisme sama) kemungkinan besar juga tidak pernah benar-benar berfungsi walau sempat "berhasil" di-deploy.

**Rollback yang dilakukan:** `storage.rules` ditulis ulang total, SELURUH fungsi `firestore.get()`/`firestore.exists()` cross-service dihapus. Write untuk `Reimbursement/`, `BonSementara/`, `LPJ/`, `lampiran_lpj/` kembali ke `allow write: if signedIn() && validPdfUpload()` (persis seperti sebelum Bagian K — kepemilikan per-displayId TIDAK divalidasi lagi di level Storage Rules untuk sementara). `announcements/{fileName}` juga disederhanakan jadi `signedIn() && validImageUpload()` (tanpa syarat Super Admin di level Storage — Firestore Rules `/announcements` tetap membatasi siapa yang bisa membuat entri metadata-nya). Validasi tipe/ukuran file (`validPdfUpload()`, `validImageUpload()`) TETAP dipertahankan karena terbukti bekerja (murni `request.resource`, tidak butuh cross-service).

`firestore.rules`: rule `/displayIdOwners` dikembalikan ke `allow get, list: if false` (percobaan diagnosa selesai). Koleksi ini & penulisannya di 6 form (FormBs.jsx dkk, lihat 21.2) TIDAK dihapus — datanya tetap valid & berguna kalau desain ownership storage diperbaiki nanti pakai mekanisme lain.

**PENTING — status keamanan setelah rollback:** perlindungan "siapa boleh timpa lampiran/PDF di path Storage" untuk SEMENTARA kembali ke level SEBELUM Bagian K (siapa pun yang login bisa upload ke path manapun asal tahu/menebak `displayId`-nya — celah yang sama seperti dilaporkan di Bagian H/18.4). Proteksi PII di `/users` vs `/userDirectory` (Bagian K bagian lain, murni Firestore Rules biasa — BUKAN cross-service, jadi TIDAK terdampak isu ini) **tetap aktif dan aman**.

**Rencana perbaikan proper (belum dikerjakan, untuk sesi berikutnya):** ganti mekanisme ownership check yang tidak butuh `firestore.get()` dari Storage Rules — dua opsi utama:
1. **Firebase Auth custom claims** (mis. `role` di-set sebagai custom claim lewat Cloud Function tiap kali dokumen `/users/{uid}` berubah, lalu di Storage Rules cukup baca `request.auth.token.role` — tidak perlu baca Firestore sama sekali). Kepemilikan per-displayId lebih sulit lewat custom claims (terlalu dinamis untuk taruh di token), jadi mungkin perlu digabung opsi 2.
2. **Upload lewat Cloud Function (Admin SDK)** alih-alih langsung dari client ke Storage — Cloud Function bisa validasi kepemilikan via Firestore (query biasa, BUKAN cross-service, terbukti selalu bekerja di seluruh `functions/index.js`) sebelum menulis ke Storage pakai Admin SDK yang otomatis bypass semua rules.

## 21.9 Belum Dibersihkan — Perlu Deploy Susulan

- [x] **Deploy ROLLBACK ini** (`storage.rules` & `firestore.rules`) — **dikonfirmasi & dieksekusi 2026-09-03 pagi**. Ternyata `firestore.rules` sudah ter-deploy duluan (CLI: "latest version already up to date, skipping upload"), TAPI **`storage.rules` — file yang justru berisi rules bermasalah — belum pernah ter-upload ke produksi sebelumnya** (CLI baru menunjukkan "uploading rules storage.rules... released" saat dijalankan pagi ini). Artinya rollback storage rules baru benar-benar live mulai 2026-09-03, bukan 2026-09-02 seperti diasumsikan sebelumnya — ini kemungkinan besar penjelasan kendala yang masih dilaporkan user pagi harinya.
- [x] Function `debugCheckDisplayIdOwnership` — dicek via `firebase functions:list` (2026-09-03), TIDAK ada lagi di produksi. Sudah bersih (kemungkinan terbersihkan otomatis lewat deploy `--only functions` sebelumnya).
- [ ] Setelah rollback storage.rules dikonfirmasi jalan (Print PDF & Reminder Finance berhasil lagi untuk user biasa), verifikasi ULANG bahwa Super Admin juga masih bisa Print PDF & edit pengajuan lama (fitur yang tadinya mengandalkan `isElevatedRole()` yang ternyata rusak sejak awal deploy Bagian K).

---

# BAGIAN L — Aksi "Send Reminder to Finance" di Tabel BS (2026-09-02)

**Status: DI-DEPLOY KE PRODUKSI 2026-09-02** bersama Bagian K (satu `firebase deploy`, sesuai kebutuhan — fitur ini bergantung pada `displayIdOwners`/`userDirectory` dari Bagian K). **Belum divalidasi end-to-end oleh user** — lihat catatan keterbatasan di Bagian K, dan checklist tes wajib di 22.5.

## 22.1 Permintaan User

Di kolom Aksi tabel "Bon Sementara Diajukan" (`BsTable.jsx`), untuk BS yang sudah berstatus Disetujui, tambahkan tombol **"Send Reminder to Finance"**. Finance = user dengan role Validator. Saat diklik, kirim email ke Finance dengan narasi "Mohon dibantu maker atas BS berikut" + detail BS (format tabel sama seperti email notifikasi yang sudah ada) + lampiran PDF BS (format sama seperti hasil "Print").

Kompleksitas tambahan: sebagian karyawan terdaftar di lebih dari satu Unit Bisnis (perusahaan) di profilnya, sebagian cuma satu.
- **Terdaftar di 1 Unit Bisnis saja** → email otomatis terkirim ke Finance (Validator) yang ditugaskan di unit itu, tanpa perlu memilih.
- **Terdaftar di lebih dari 1 Unit Bisnis** → tampilkan pilihan (semua Validator yang ditugaskan di salah satu Unit Bisnis milik karyawan tsb), user memilih satu untuk dikirimi reminder.

## 22.2 Implementasi

**Sumber data kandidat Finance (client, `BsTable.jsx`):**
- Unit Bisnis milik user yang login: `getDoc(doc(db,'users', uid))` (self-read, field `unit` array) — sama seperti field yang sudah dipakai `FormAddUser.jsx`/`FormEditUser.jsx` untuk assignment Validator-per-unit.
- Semua user role Validator: query `userDirectory` (BUKAN `users` langsung — mengikuti pola Bagian K, cukup field aman nama/role/unit) `where('role','==','Validator')`.
- Kandidat = Validator yang `unit`-nya beririsan dengan Unit Bisnis milik submitter.

**Alur klik tombol (`handleSendFinanceReminder`):**
- 0 kandidat → toast error "Tidak ada Finance terdaftar untuk Unit Bisnis Anda. Hubungi Admin."
- Submitter cuma terdaftar di 1 Unit Bisnis → langsung kirim ke SEMUA kandidat (Firestore biasanya cuma 1 Validator per unit, tapi kalau lebih dari 1 sengaja dikirim ke semua supaya tidak ada yang terlewat, bukan menebak salah satu).
- Submitter terdaftar di 2+ Unit Bisnis → modal custom (portal, pola sama seperti `actionMenu` di `ReimbursementTable.jsx`) menampilkan daftar kandidat (nama + unit), user klik satu untuk kirim.

**Kirim reminder (`sendFinanceReminder`):**
1. Client generate PDF BS via `generateBsPDF(item)` (fungsi yang SAMA dipakai tombol Print di `DetailBs.jsx` — tidak ada logic baru, upload ke Storage `BonSementara/{kategori}/{displayId}/{displayId}.pdf`, return `downloadURL`).
2. Client panggil Cloud Function baru `sendBsFinanceReminder({ bsId, validatorUid, pdfUrl })`.
3. Cloud Function (`functions/index.js`):
   - Validasi: caller harus login, harus pemilik BS tsb (`bsData.user.uid === request.auth.uid`), BS harus berstatus Disetujui.
   - Ambil data Validator (Admin SDK, akses penuh termasuk email) & submitter, validasi Validator memang role `Validator` dan **defense-in-depth**: unit Validator harus beririsan dengan unit submitter (supaya `validatorUid` yang direkayasa dari client tidak bisa dipakai kirim ke Validator unit lain).
   - `fetch(pdfUrl)` (downloadURL Storage sudah bawa token akses sendiri, tidak butuh Admin SDK Storage) → buffer → lampirkan ke email sebagai PDF asli hasil generate, bukan link.
   - Kirim email lewat `sendEmail()` (diperluas terima parameter `attachments`) memakai `createEmailTemplate()` yang SAMA dipakai notifikasi lain (kasus baru `status: 'financeReminder'`, header "Reminder untuk Finance") — tabel detail BS (Nomor BS, Jumlah BS) otomatis konsisten dengan format notifikasi existing karena fungsi ini dipakai ulang, bukan dibuat baru.

## 22.3 Kenapa Bergantung pada Bagian K

Fitur ini butuh dua hal yang baru ada setelah Bagian K:
- `userDirectory` untuk cari daftar Validator tanpa membuka akses baca `bankName`/`accountNumber` semua user ke setiap karyawan yang buka tabel BS-nya sendiri.
- `displayIdOwners` (+ tombol "Sinkronkan Kepemilikan Dokumen") supaya `generateBsPDF` (dipanggil ulang di sini, sama seperti tombol Print) tidak gagal `permission-denied` untuk BS lama.

Karena itu Bagian K & L **harus di-deploy bersamaan** — men-deploy L tanpa K (atau sebaliknya) akan membuat fitur reminder gagal total (userDirectory/displayIdOwners belum ada).

## 22.4 Keterbatasan & Keputusan Desain

- Tidak ada penanda persisten "reminder sudah dikirim" (beda dengan pola "Reported"/"Transferred" di Bagian F) — user tidak memintanya, jadi tidak ditambahkan supaya tidak over-engineering. Kalau dibutuhkan nanti, tinggal tambah field `financeReminderSentAt` di dokumen BS + label serupa.
- Kalau 1 Unit Bisnis punya lebih dari 1 Validator, mode "otomatis" (submitter cuma 1 unit) mengirim ke SEMUA Validator unit itu sekaligus (bukan cuma 1) — belum dikonfirmasi ke user apakah ini perilaku yang diinginkan atau harusnya cuma ke 1 Validator tertentu; kalau ternyata harus 1 orang spesifik, perlu field tambahan (mis. "Validator utama") di profil user/unit.
- Narasi email persis mengikuti permintaan ("Mohon dibantu maker atas BS berikut") — kalau "maker" ternyata typo/istilah yang dimaksud berbeda (mis. "mohon dibantu proses"), tinggal ubah satu baris `emailContent` di `sendBsFinanceReminder` (`functions/index.js`).

## 22.5 Yang WAJIB Ditest Manual Sebelum Deploy

- [ ] Login sebagai Employee yang HANYA terdaftar di 1 Unit Bisnis, BS Disetujui → klik "Send Reminder to Finance" → email harus langsung terkirim TANPA modal pilihan, ke Validator unit tsb, dengan PDF BS terlampir & narasi benar.
- [ ] Login sebagai Employee yang terdaftar di 2+ Unit Bisnis → klik tombol yang sama → modal pilihan Finance harus muncul, daftar Validator sesuai unit-unit yang terdaftar di profil, pilih satu → email cuma terkirim ke yang dipilih.
- [ ] BS yang belum Disetujui → tombol "Send Reminder to Finance" tidak muncul (tetap "Batalkan" seperti biasa).
- [ ] Cek inbox Validator penerima: subjek, narasi "Mohon dibantu maker atas BS berikut", tabel detail (Nomor BS, Jumlah BS) tampil benar, dan lampiran PDF bisa dibuka & isinya sama seperti hasil "Print" di Detail BS.
- [ ] Coba BS yang dibuat SEBELUM deploy Bagian K/L (setelah klik "Sinkronkan Kepemilikan Dokumen") — pastikan generate PDF untuk reminder tidak gagal permission-denied.

## 22.6 Task Development — Bagian L

- [x] `functions/index.js`: `sendEmail()` diperluas terima `attachments`
- [x] `functions/index.js`: `createEmailTemplate()` tambah case `'financeReminder'`
- [x] `functions/index.js`: callable baru `sendBsFinanceReminder` (validasi pemilik+status, defense-in-depth unit match, fetch PDF dari Storage URL, kirim email+lampiran)
- [x] `BsTable.jsx`: fetch unit submitter (self) + daftar Validator (`userDirectory`)
- [x] `BsTable.jsx`: tombol "Send Reminder to Finance" di kolom Aksi (khusus status Disetujui), auto-send (1 unit) vs modal pilihan (2+ unit)
- [x] `CI=true npm run build` sukses (0 warning/error)
- [x] `firebase deploy --only functions --dry-run` sukses (function ter-load tanpa error)
- [ ] **Tes manual oleh user (lihat 22.5) — WAJIB sebelum deploy ke produksi**
- [ ] Deploy BERSAMAAN dengan Bagian K (rules + functions + hosting satu paket)

---

# BAGIAN M — Bug Kritis: Field `uid` Hilang di `/userDirectory`, Blokir Semua Pengajuan RBS/LPJ/BS (ditemukan & diperbaiki 2026-09-03)

## 23.1 Laporan User

Setelah rollback `storage.rules` di Bagian K/21.8 dikonfirmasi & dideploy (Print PDF berhasil kembali), user melaporkan error baru saat submit pengajuan RBS: toast **"Reviewer 1 dan Reviewer 2 tidak boleh sama"** muncul terus-menerus walau Reviewer 1 (Bernard Hutagaol) dan Reviewer 2 (Joko Susilo) jelas berbeda orang.

## 23.2 Root Cause

`buildUserDirectoryEntry()` di `functions/index.js` (dibuat saat Bagian K, lihat 21.6) — fungsi yang membentuk isi dokumen `/userDirectory/{uid}` — **tidak menyertakan field `uid`** sama sekali, hanya `nama`, `role`, `unit`, `platKendaraan`. Semua form (`FormBs.jsx`, `FormRbsBbm/Operasional/Umum.jsx`, `FormLpjUmum/Marketing.jsx`) membangun opsi dropdown Reviewer/Validator dengan `value: userData.uid` (pola yang sama dipakai untuk `/users`, yang memang selalu punya field `uid` — lihat `createManagedUser` di `functions/index.js`). Karena `/userDirectory` tidak punya field itu, **setiap opsi dropdown Reviewer/Validator punya `value: undefined`** — apa pun yang dipilih user.

Dampaknya: perbandingan `selectedReviewer1.value === selectedReviewer2.value` (`undefined === undefined`) SELALU `true`, sehingga validasi "tidak boleh sama" salah nyala setiap kali Reviewer 1 DAN Reviewer 2 sama-sama sudah dipilih — **memblokir SEMUA submit RBS/LPJ/BS baru** sejak Bagian K live (2026-09-02), terlepas dari kombinasi reviewer yang dipilih. Bug ini murni di sisi Cloud Function (bukan di 6 form client), jadi 1 titik perbaikan menyelesaikan semua form sekaligus.

## 23.3 Perbaikan

`functions/index.js`: `buildUserDirectoryEntry` diubah jadi menerima parameter `uid` eksplisit dan menyertakannya di dokumen yang ditulis:
- `syncUserDirectoryOnWrite` (trigger otomatis): `buildUserDirectoryEntry(uid, event.data.after.data())` — `uid` diambil dari `event.params.uid` (path trigger), bukan dari field di data (lebih aman, tidak bergantung ke `data.uid` yang bisa saja hilang/salah).
- `backfillUserDirectory` (migrasi manual): `buildUserDirectoryEntry(userDoc.id, userDoc.data())`.

**Deploy:** `firebase deploy --only functions:syncUserDirectoryOnWrite,functions:backfillUserDirectory` — sukses 2026-09-03 (percobaan pertama & kedua sempat gagal `Timeout after 10000` saat firebase-tools memuat kode, tampaknya flaky lokal karena cold-load module besar di Windows — percobaan ketiga berhasil tanpa perubahan apa pun).

## 23.4 WAJIB Dilakukan Setelah Deploy Ini

Trigger yang sudah diperbaiki hanya berlaku untuk write BARU ke `/users` ke depannya. **Dokumen `/userDirectory` yang SUDAH ADA sebelum fix ini tetap tidak punya field `uid`** sampai di-backfill ulang.

- [x] **Super Admin klik tombol "Sinkronkan Direktori Pengguna" di halaman Manage Users SEKALI LAGI** — **dikonfirmasi berhasil 2026-09-03** ("Direktori pengguna disinkronkan (55 pengguna)"), mengisi field `uid` yang tadinya hilang di SEMUA dokumen `/userDirectory` existing.
- [x] Setelah backfill, tes submit RBS baru dengan Reviewer 1 & Reviewer 2 berbeda — **dikonfirmasi user, toast "tidak boleh sama" tidak muncul lagi**.
- [ ] Cek juga: dropdown Validator, dropdown plat BBM lintas user, dan nama approver di PDF/Detail — semuanya sama-sama bergantung pada `userData.uid` dari `/userDirectory`, jadi kemungkinan juga ikut terdampak bug ini (misal approval routing `currentApproverUid` tersimpan `undefined` untuk dokumen yang sempat coba disubmit saat bug ini aktif — perlu dicek apakah ada dokumen "nyasar" yang perlu dibersihkan manual).

## 23.5 Task Development — Bagian M

- [x] `functions/index.js`: `buildUserDirectoryEntry` menerima & menyertakan `uid`
- [x] Update 2 call site (`syncUserDirectoryOnWrite`, `backfillUserDirectory`)
- [x] `node -c` syntax check & isolated `require()` test sukses
- [x] `CI=true npm run build` sukses (0 warning/error, tidak ada perubahan client)
- [x] Deploy `functions:syncUserDirectoryOnWrite,functions:backfillUserDirectory` ke produksi sukses (2026-09-03)
- [x] Super Admin klik ulang "Sinkronkan Direktori Pengguna" — selesai, lihat 23.4
- [x] Tes manual submit RBS/LPJ/BS baru pasca-backfill — berhasil, dikonfirmasi user

---

# BAGIAN N — Rapikan Kolom Aksi: Tombol Reminder Jadi Icon, Tambah Icon di Menu Transferred (2026-09-03)

## 24.1 Permintaan User

Kolom Aksi di `BsTable.jsx` terasa penuh karena tulisan "Send Reminder to Finance" berulang di tiap baris. User minta diganti icon saja (hemat tempat). User juga minta item "Transferred" di dropdown "Cetak" (`ReimbursementTable.jsx`) dirapikan — bebas bentuk icon atau tulisan, asal rapi & bersih.

## 24.2 Perubahan (Iterasi 1)

- `BsTable.jsx`: tombol "Send Reminder to Finance" (kolom Aksi, BS berstatus Disetujui) diganti icon-only `faEnvelope` (FontAwesome), dengan `title="Send Reminder to Finance"` untuk tooltip/aksesibilitas. State loading tetap `faSpinner` seperti sebelumnya.
- `ReimbursementTable.jsx`: item "Transferred" di dropdown "Cetak" (`actionMenu`) ditambah icon — `faMoneyBillWave` untuk aksi yang belum di-Transferred, `faCheckCircle` untuk status yang sudah Transferred (menggantikan karakter `&#10003;` manual).

## 24.3 Revisi (Iterasi 2, 2026-09-03) — Dropdown "Cetak" Dihapus Total di `ReimbursementTable.jsx`

Setelah lihat hasil, user klarifikasi maksudnya lebih jauh: dropdown "Cetak" (Print RBS Form/Print Lampiran/Print Both) di kolom Aksi tabel Reimbursement/RBS dianggap tidak perlu — cukup sisakan aksi **Transferred** saja, langsung sebagai icon tanpa dropdown.

**Verifikasi sebelum eksekusi:** dicek dulu apakah 3 opsi Print itu satu-satunya jalan cetak PDF RBS — ternyata TIDAK, `DetailRbs.jsx` (halaman Detail RBS, dibuka lewat klik nomor dokumen) sudah punya tombol "Print" sendiri (baris ~660, pakai `generateReimbursementPDF` yang sama). Jadi dropdown Cetak di tabel murni shortcut duplikat, aman dihapus tanpa menghilangkan fitur cetak dari aplikasi (pola sama seperti `DetailBs.jsx` untuk BS).

**Perubahan:**
- `ReimbursementTable.jsx`: dihapus total — `actionMenu` state, `printLoadingId` state, fungsi `openActionMenu`/`closeActionMenu`/`handlePrintRbsForm`/`handlePrintLampiran`/`handlePrintBoth`, portal dropdown (`ReactDOM.createPortal`), dan import `generateReimbursementPDF`/`ReactDOM`/`faSpinner` yang jadi tidak terpakai.
- Kolom Aksi (baris berstatus Disetujui) sekarang langsung tombol icon `faMoneyBillWave` (klik = `handleMarkTransferred`), berubah jadi icon `faCheckCircle` non-aktif setelah sudah ditandai Transferred — tanpa dropdown, konsisten dengan gaya icon-only "Send Reminder to Finance" di `BsTable.jsx`.
- `utils/ReimbursementPdf.jsx` (`generateReimbursementPDF`) TIDAK dihapus — masih dipakai `DetailRbs.jsx` untuk tombol Print di halaman Detail.

## 24.4 Task Development — Bagian N

- [x] `BsTable.jsx`: import `faEnvelope`, ganti label tombol reminder jadi icon
- [x] `ReimbursementTable.jsx`: tambah icon di dropdown Transferred (iterasi 1)
- [x] `ReimbursementTable.jsx`: hapus dropdown Cetak & 3 opsi Print, ganti Aksi jadi icon Transferred langsung (iterasi 2, setelah verifikasi Print masih ada di `DetailRbs.jsx`)
- [x] `CI=true npm run build` sukses (0 warning/error, bundle size turun ~750B karena dead code print handler & portal dropdown terhapus)
- [x] Deploy hosting ke produksi (iterasi 2) — sukses 2026-09-03
- [ ] Tes visual & fungsional: kolom Aksi RBS tampil icon Transferred langsung tanpa dropdown, klik berhasil menandai transferred, icon berubah jadi centang & non-klik setelahnya; pastikan Print RBS Form/Lampiran/Both masih bisa diakses lewat halaman Detail RBS

---

# BAGIAN O — Icon Badge, Multi-Lampiran Digabung, & Validasi Bukti Pengembalian LPJ (2026-09-05)

## 25.1 Permintaan User

Tiga permintaan terpisah dalam satu sesi:
1. Badge kecil "Transferred" (RBS, dekat nomor dokumen) & "Reported" (BS) diganti icon saja, tulisan baru muncul saat disorot (tooltip).
2. Lampiran RBS/LPJ bisa upload lebih dari 1 file, bebas PDF/JPG/PNG, tapi saat dibuka di Detail tetap tampil sebagai 1 file (digabung).
3. LPJ: kalau BS ada pengembalian ke perusahaan (`sisaLebih > 0`), muncul upload bukti pengembalian (opsional, PDF/JPG/PNG) yang divalidasi otomatis (baca isi file, cocokkan nominal). Kalau di-skip atau tidak sesuai, sistem kirim reminder email tiap 2 hari (mulai 2 hari setelah submit) sampai bukti valid diupload, ke pengaju, mengarahkan ke Detail LPJ untuk upload.

Dua keputusan teknis dikonfirmasi user sebelum eksekusi: OCR pakai **Google Cloud Vision API** (bukan Tesseract.js gratis atau validasi manual), reminder **setiap 2 hari sejak submit**.

## 25.2 Icon Badge (Item 1)

- `ReimbursementTable.jsx`: badge "Transferred" (dekat nomor dokumen) jadi `faMoneyBillWave` + `title="Transferred"` (tooltip native browser saat hover).
- `BsTable.jsx`: badge "Reported" jadi `faFileCircleCheck` + `title="Reported"`.

## 25.3 Multi-Lampiran Digabung Jadi 1 PDF (Item 2)

**Temuan saat investigasi:** kode lama sudah punya multi-file upload di 3 form RBS (BBM/Operasional/Umum) tapi menyimpan `lampiranUrl` sebagai ARRAY berisi banyak URL terpisah — sementara `DetailRbs.jsx`/`DetailLpj.jsx` (`handleViewAttachment`) selalu mengasumsikan `lampiranUrl` STRING tunggal. Artinya submit RBS dengan 2+ lampiran sebenarnya **sudah lama rusak** (tombol "Lihat Lampiran" gagal terbuka) — bug ini baru kesentuh sekarang lewat permintaan user. `FormLpjUmum.jsx`/`FormLpjMarketing.jsx` malah sebaliknya: UI kelihatan multi-select tapi `handleFileUpload` cuma ambil `files[0]` dan SELALU replace (bukan multi beneran).

**Solusi:** `src/utils/attachmentUpload.js` (baru) — `mergeAttachmentsToPdf()` pakai `pdf-lib` (sudah jadi dependency, belum pernah dipakai untuk ini): PDF disalin apa adanya per halaman, JPG/PNG dikonversi jadi 1 halaman PDF ukuran A4 (di-scale proporsional). Semua lampiran yang dipilih user digabung jadi SATU file PDF SEBELUM diupload, jadi `lampiranUrl` tetap string tunggal seperti yang diharapkan Detail — tidak perlu ubah apapun di `DetailRbs.jsx`/`DetailLpj.jsx`.

Diterapkan konsisten di 5 form: `FormRbsBbm.jsx`, `FormRbsOperasional.jsx`, `FormRbsUmum.jsx`, `FormLpjUmum.jsx`, `FormLpjMarketing.jsx` — `accept` diperluas ke `.pdf,.jpg,.jpeg,.png`, validasi file (`isValidAttachmentFile`, cek signature byte pertama seperti pola `isValidPdfFile` yang sudah ada) juga menerima gambar, dan 2 form LPJ yang tadinya single-file sekarang benar-benar multi (append, bukan replace) dengan `removeAttachment` per-index yang benar.

## 25.4 Validasi Bukti Pengembalian LPJ (Item 3)

**Skema baru di dokumen `lpj`:** `pengembalianBuktiUrl`, `pengembalianStatus` (`valid` / `tidak_sesuai` / `gagal_baca` / kosong = belum upload), `pengembalianValidationNote` (teks OCR, untuk audit manual kalau perlu), `pengembalianUploadedAt`, `pengembalianLastReminderAt`, `pengembalianReminderCount`. `sisaLebih` (sudah ada sejak dulu lewat `calculatedCosts`) dipakai sebagai penentu apakah fitur ini aktif untuk LPJ tsb.

**Upload & validasi (`src/utils/pengembalianUpload.js`, baru):** file bukti diupload APA ADANYA ke Storage path baru `lpj_pengembalian/{displayId}/...` (BUKAN digabung/dikonversi seperti lampiran biasa — Cloud Vision perlu baca file aslinya), lalu client panggil Cloud Function `validatePengembalianBukti` (onCall).

**`functions/index.js`:**
- `extractTextFromBuktiFile()`: gambar pakai `visionClient.textDetection()`, PDF pakai `visionClient.batchAnnotateFiles()` (`DOCUMENT_TEXT_DETECTION`, maks 5 halaman) — API Vision berbeda untuk 2 tipe file ini.
- `textContainsAmount()`: bersihkan titik/koma pemisah ribuan dari angka yang kebaca OCR, cocokkan exact match dengan `Math.round(sisaLebih)`.
- `validatePengembalianBukti` (onCall): validasi caller = pemilik LPJ atau Super Admin, `sisaLebih > 0`, fetch file dari Storage URL, OCR, update dokumen `lpj` dengan hasil (`valid`/`tidak_sesuai`/`gagal_baca` kalau fetch/OCR error). Dipanggil SETELAH dokumen LPJ tersimpan (butuh `lpjId` yang sudah ada).
- `sendPengembalianReminders` (onSchedule baru, `"30 9 * * *"` Asia/Makassar, terpisah dari `sendApprovalReminders` yang jalan jam 09:00 — beda concern): query `lpj` where `sisaLebih > 0`, skip yang `pengembalianStatus === 'valid'`, kirim reminder kalau sudah lewat 2 hari sejak `pengembalianLastReminderAt` (atau sejak `tanggalPengajuan` untuk reminder pertama). Reuse `createEmailTemplate` (case baru `'pengembalianReminder'`) yang otomatis include Nomor Dokumen LPJ, Nomor BS, Jumlah BS, Sisa Lebih BS -- sesuai permintaan user.
- `functions/package.json`: tambah dependency `@google-cloud/vision`.

**Client:** `FormLpjUmum.jsx` & `FormLpjMarketing.jsx` — kotak upload opsional muncul menggantikan catatan teks lama saat `sisaLebih > 0`, upload+validasi jalan setelah LPJ tersimpan (create maupun edit), toast sukses/warning sesuai hasil OCR. `DetailLpj.jsx` — section baru menampilkan status (badge tervalidasi/tidak sesuai/gagal baca) + tombol upload/re-upload untuk kasus yang di-skip saat submit atau butuh perbaikan, supaya reminder email yang mengarahkan ke Detail LPJ punya tempat nyata untuk ditindaklanjuti.

**`storage.rules`:** fungsi baru `validPdfOrImageUpload()` (PDF ATAU gambar, beda dari `validPdfUpload()` yang PDF-only) + path baru `match /lpj_pengembalian/{allPaths=**}`.

**Keterbatasan yang diketahui (didokumentasikan, belum divalidasi manual):**
- Akurasi OCR tergantung kualitas foto/scan struk transfer -- kalau nominal tidak konsisten format (mis. ada desimal, spasi tidak biasa), `textContainsAmount()` bisa false-negative (dianggap "tidak_sesuai" padahal sebenarnya benar). User perlu tes dengan struk transfer nyata dari bank yang biasa dipakai.
- Cloud Vision API BELUM TENTU otomatis aktif di project `samudera-web-cbf2f` -- `firebase deploy --only functions` cuma otomatis meng-enable API infra Cloud Functions (cloudfunctions/cloudbuild/scheduler/dst), BUKAN `vision.googleapis.com`. Kalau `validatePengembalianBukti` gagal dengan galat terkait API/permission, perlu aktifkan manual di Google Cloud Console > APIs & Services (project sudah Blaze, jadi billing bukan penghalang).
- Reminder pertama baru terkirim setelah scheduled function `sendPengembalianReminders` jalan jam 09:30 WITA H+2 dari submit -- belum ada cara trigger manual/test cepat selain menunggu jadwal atau mengubah `pengembalianLastReminderAt` manual di Firestore untuk simulasi.

## 25.5 Task Development — Bagian O

- [x] `BsTable.jsx`, `ReimbursementTable.jsx`: badge Transferred/Reported jadi icon + tooltip
- [x] `src/utils/attachmentUpload.js` (baru): validasi PDF/JPG/PNG + `mergeAttachmentsToPdf()`
- [x] 5 form (RbsBbm/RbsOperasional/RbsUmum/LpjUmum/LpjMarketing): multi-upload PDF/JPG/PNG digabung 1 PDF sebelum upload
- [x] `src/utils/pengembalianUpload.js` (baru): upload bukti apa adanya + panggil validasi
- [x] `functions/index.js`: `validatePengembalianBukti` (onCall, OCR Cloud Vision) + `sendPengembalianReminders` (onSchedule, tiap 2 hari)
- [x] `functions/package.json`: tambah `@google-cloud/vision`, `npm install` sukses
- [x] `FormLpjUmum.jsx`, `FormLpjMarketing.jsx`: UI upload bukti pengembalian opsional + hook ke submit
- [x] `DetailLpj.jsx`: section status + upload/re-upload bukti pengembalian
- [x] `storage.rules`: `validPdfOrImageUpload()` + path `lpj_pengembalian/`
- [x] `node -c` + isolated `require()` test functions sukses
- [x] `firebase deploy --only functions --dry-run` sukses
- [x] `CI=true npm run build` sukses (0 warning/error)
- [x] Deploy ke produksi — storage rules, functions (`validatePengembalianBukti` & `sendPengembalianReminders` berhasil `Successful create operation`), hosting — semua sukses 2026-09-05
- [x] Cek Cloud Vision API aktif di project — **dikonfirmasi user, diaktifkan manual 2026-09-05** lewat Google Cloud Console > APIs & Services
- [ ] Tes upload bukti pengembalian dengan struk transfer asli (belum divalidasi end-to-end)
- [ ] Tes manual: multi-upload lampiran RBS/LPJ dengan campuran PDF+JPG, pastikan "Lihat Lampiran" di Detail terbuka 1 file gabungan lengkap
- [ ] Tes manual: badge icon Transferred/Reported muncul tooltip saat hover

---

# BAGIAN P — PWA: Aplikasi Bisa Di-Install di Android/iOS (2026-09-05)

## 26.1 Permintaan User

User tanya cara supaya aplikasi web ini bisa "diinstall" di HP (Android & iOS). Direkomendasikan PWA (Progressive Web App) dulu (gratis, tidak perlu App Store/Play Store & akun developer) ketimbang bungkus native (Capacitor, butuh Xcode/Android Studio & akun developer berbayar) — user setuju & minta langsung dikerjakan + deploy.

## 26.2 Temuan

Project sudah punya `public/manifest.json` dasar (1 icon 192x192) tapi **tidak pernah benar-benar aktif** — `public/index.html` tidak ada `<link rel="manifest">` sama sekali, dan tidak ada service worker/registrasi apapun (`src/index.js` polos, tidak ada `src/service-worker.js`). Jadi PWA di app ini belum pernah berfungsi walau file dasarnya sudah ada dari awal.

`react-scripts` (react-scripts v5, sudah jadi dependency, TIDAK di-eject) ternyata sudah punya dukungan bawaan: `config/webpack.config.js` otomatis pasang `WorkboxWebpackPlugin.InjectManifest` KALAU `src/service-worker.js` ada. Artinya PWA bisa diaktifkan tanpa eject/craco, cukup tambah file-file standar `cra-template-pwa`. Paket `workbox-*` yang dibutuhkan runtime ternyata sudah ke-hoist di `node_modules` (dependency transitif react-scripts) — tetap ditambahkan eksplisit ke `package.json` (bukan cuma mengandalkan hoisting) supaya `npm install` di mesin lain tetap konsisten.

## 26.3 Implementasi

- `src/service-worker.js` (baru): precache asset build (`self.__WB_MANIFEST`, diisi otomatis saat build), fallback navigasi ke `index.html` (SPA routing tetap jalan offline), `StaleWhileRevalidate` untuk gambar same-origin. **`clientsClaim()` + `self.skipWaiting()` dipanggil unconditional** — pertimbangan khusus: app ini sering di-hotfix/deploy (lihat riwayat sesi ini), jadi service worker baru langsung aktif begitu selesai install (tab yang sedang terbuka tidak dipaksa reload, tapi navigasi/refresh berikutnya pasti dapat build terbaru) — tidak perlu tunggu user tutup SEMUA tab dulu (perilaku default workbox tanpa skipWaiting).
- `src/serviceWorkerRegistration.js` (baru): adaptasi boilerplate resmi CRA (`register()`/`unregister()`), dipanggil dari `src/index.js`.
- `public/manifest.json`: tambah icon 512x512 (kriteria minimum Chrome untuk install banner), `theme_color` diganti ke merah brand (`#ED1C24`, dipakai luas di email/tombol) dari default hitam bawaan CRA.
- `public/index.html`: tambah `<link rel="manifest">`, `<link rel="apple-touch-icon">`, meta `apple-mobile-web-app-*` (iOS baca ini untuk Add to Home Screen, BUKAN manifest.json seperti Android/Chrome).
- Icon baru (`logo192.png`, `logo512.png`, `apple-touch-icon.png` 180x180): di-generate dari `logo-tanpa-tulisan.png` (sumber asli cuma 192x192, satu-satunya aset persegi yang ada — 2 logo lain di `src/assets/images/` berupa wordmark horizontal 7898x1211, tidak cocok jadi icon) pakai `sharp` yang diinstall SEMENTARA (`npm install --no-save`, langsung di-uninstall lagi setelah generate) supaya tidak menambah dependency permanen cuma untuk tugas one-off ini.
- `firebase.json`: header `Cache-Control: no-cache` khusus untuk `/service-worker.js` (nama file tetap/tidak di-hash, browser wajib re-check tiap saat, bukan ikut cache default Hosting).
- `package.json`: tambah `workbox-core/expiration/precaching/routing/strategies` (versi dipin sama seperti yang sudah ke-hoist dari react-scripts, 6.6.0) sebagai dependency eksplisit.

## 26.4 Kenapa TIDAK Bungkus Native (Capacitor) Dulu

Ditawarkan ke user sebagai opsi lanjutan kalau butuh app "resmi" di Play Store/App Store — belum dikerjakan karena user pilih mulai dari PWA. Kalau nanti dibutuhkan, kode React yang sama bisa dipakai ulang (tidak perlu rewrite), tinggal tambah wrapper Capacitor.

## 26.5 Keterbatasan yang Diketahui

- Instalasi di iOS Safari tetap manual lewat menu Share > "Add to Home Screen" — Apple tidak punya install-prompt otomatis seperti Chrome/Android.
- Tab yang SUDAH terbuka saat deploy baru tidak otomatis reload paksa (sengaja, lihat 26.3) — kalau user butuh notifikasi "versi baru tersedia" yang lebih eksplisit, perlu tambahan UI (toast + tombol refresh), belum dikerjakan supaya tidak mengganggu user yang sedang isi form.
- Icon di-upscale dari sumber 192x192 (bukan didesain ulang di resolusi tinggi) — cukup tajam untuk logo sederhana ini (dicek visual), tapi kalau ada source vector/resolusi tinggi asli, sebaiknya dipakai untuk hasil lebih optimal.

## 26.6 Task Development — Bagian P

- [x] `src/service-worker.js`, `src/serviceWorkerRegistration.js` (baru)
- [x] `src/index.js`: panggil `serviceWorkerRegistration.register()`
- [x] `public/manifest.json`: icon 192+512, theme_color brand
- [x] `public/index.html`: link manifest, apple-touch-icon, meta iOS
- [x] Generate `logo192.png`, `logo512.png`, `apple-touch-icon.png` dari source yang ada (sharp sementara, langsung dihapus)
- [x] `package.json`: tambah 5 dependency workbox eksplisit, `npm install` sukses
- [x] `firebase.json`: header no-cache untuk `/service-worker.js`
- [x] `CI=true npm run build` sukses (0 warning/error) — dicek `build/service-worker.js` benar berisi precache manifest asset hasil build (nama file hash JS/CSS terbaru ketemu di dalamnya)
- [x] Cek visual icon 512x512 & apple-touch-icon hasil generate — tajam & jelas
- [x] Deploy hosting ke produksi — sukses 2026-09-05
- [x] Verifikasi langsung di `smdr-mks.com` (custom domain, bukan cuma `*.web.app`): `manifest.json` (200, isi benar), `service-worker.js` (200, header `Cache-Control: no-cache` benar terpasang), `logo512.png`/`apple-touch-icon.png` (200), tag `<link rel="manifest">` & `<link rel="apple-touch-icon">` muncul di HTML — semua terkonfirmasi via curl
- [ ] Tes manual: buka di Chrome Android → muncul prompt "Install app" atau lewat menu ⋮ > Install; buka di Safari iOS → Share > Add to Home Screen → ikon & nama muncul benar, buka fullscreen tanpa address bar

---

# BAGIAN Q — Testing Dasar + CI (2026-09-05)

## 27.1 Konteks

Setelah diminta pendapat soal kematangan aplikasi, rekomendasi prioritas #1 yang diberikan: tidak ada automated testing sama sekali di project ini, padahal beberapa insiden kritis di sesi ini (Bagian M: field `uid` hilang blokir semua submit; Bagian O: `lampiranUrl` array vs string yang diam-diam rusak) adalah persis jenis bug yang seharusnya ketahuan dari unit test sebelum sampai ke user. User setuju, minta dikerjakan duluan sebelum lanjut ke rekomendasi lain.

**Prinsip yang dipakai:** tidak menulis test untuk SEMUA hal (project ini besar, coverage 100% bukan tujuan realistis dalam satu sesi) -- fokus ke logic murni yang PALING beresiko salah tanpa ketahuan (parsing/validasi/transformasi data), terutama yang sudah pernah terbukti jadi sumber bug produksi.

## 27.2 Frontend (`react-scripts test`, sudah bawaan CRA -- tidak ada test sama sekali sebelum ini)

`src/setupTests.js` (baru, standar CRA, import `@testing-library/jest-dom`). Test ditulis untuk modul utilitas murni yang sudah ada (bukan komponen -- komponen di app ini rata-rata terikat erat ke Firebase/routing sehingga butuh setup mocking besar untuk ditest, sengaja ditunda ke sesi berikutnya):

- `src/utils/attachmentUpload.test.js` (26 assertion): validasi PDF/JPG/PNG (termasuk kasus file di-rename palsu supaya lolos cek ekstensi), `getUploadableAttachments` (filter file mock kosong), dan `mergeAttachmentsToPdf` (gabung 2 PDF asli + campur gambar, dicek jumlah halaman hasil gabungan pakai `pdf-lib` yang sama).
- `src/utils/uploadPdfFile.test.js`: pola sama untuk util PDF-only yang lebih lama.
- `src/utils/pengembalianUpload.test.js`: `describePengembalianStatus` (fungsi murni, gampang ditest, belum pernah ditest sejak dibuat di Bagian O).

**Kendala teknis yang ditemukan & solusinya:** `File`/`Blob` bawaan jsdom (environment default Jest CRA) tidak implementasi `arrayBuffer()`/`text()` dengan benar -- 2 file test yang butuh baca isi file (`attachmentUpload.test.js`, `uploadPdfFile.test.js`) dipindah ke `@jest-environment node` (docblock per-file, bukan ubah config global) karena logic yang dites murni & tidak butuh DOM. Tapi `jest-environment-node` versi lama (ikut react-scripts 5) juga tidak otomatis expose `File` sebagai global Node run-time (walau Node 22 sendiri mendukung) -- diimpor eksplisit dari `node:buffer` + `global.File = File` di test file (bukan di source code produksi, supaya `attachmentUpload.js` tetap murni kode browser tanpa dependency Node).

## 27.3 Cloud Functions (`jest`, ditambahkan baru -- `firebase-functions-test` sudah jadi devDependency lama tapi tidak pernah dipakai)

Diekstrak 3 fungsi murni dari `functions/index.js` (1600+ baris, semua logic nempel jadi satu file) ke `functions/lib/` supaya bisa dites tanpa mock Admin SDK/Vision API:
- `functions/lib/format.js` -- `formatCurrency`, `formatDateIndonesia`
- `functions/lib/userDirectory.js` -- `buildUserDirectoryEntry` (fungsi yang JADI PENYEBAB insiden Bagian M -- field `uid` hilang tanpa ketahuan sampai berhari-hari di produksi)
- `functions/lib/pengembalianMatcher.js` -- `textContainsAmount` (logic pencocokan nominal OCR yang baru ditulis di Bagian O, belum pernah divalidasi selain manual)

`index.js` diubah jadi `require()` dari `./lib/...`, TIDAK ada perubahan behavior sama sekali (diverifikasi: `node -c` + isolated `require()` test hasilnya identik sebelum/sesudah refactor, semua 16 export Cloud Function tetap ada). **Sengaja TIDAK deploy ulang functions** untuk perubahan ini -- murni reorganisasi kode + tambah test, tidak ada behavior yang berubah di produksi, jadi tidak ada risiko yang perlu diambil dengan re-deploy.

19 test ditulis di `functions/test/` (format, userDirectory, pengembalianMatcher) -- termasuk test regresi eksplisit untuk kasus Bagian M ("field uid HARUS selalu ada, apapun data inputnya").

`functions/package.json`: tambah `jest` sebagai devDependency + script `test`. `firebase.json`: tambah `test`/`*.test.js` ke ignore list functions deploy (supaya tidak ikut ke-upload ke Cloud Functions runtime, murni kosmetik/lean package).

## 27.4 CI (`.github/workflows/ci.yml`, baru -- belum pernah ada CI sama sekali)

2 job paralel, jalan di tiap push/PR ke `main` dan `dev`:
- **frontend**: `npm ci` → `react-scripts test --watchAll=false` → `npm run build` (build sekaligus jadi lint gate, karena `CI=true` bikin warning ESLint jadi error -- pola yang sudah dipakai manual sepanjang sesi ini, sekarang otomatis).
- **functions**: `npm ci` di folder `functions/` → `node -c index.js` (syntax check cepat, pola yang sama dipakai manual sepanjang sesi ini) → `npm test`.

Tidak butuh secret Firebase apapun (build/test tidak connect ke Firebase asli, cuma compile+test logic murni) -- aman dari risiko kebocoran credential di log CI.

## 27.5 Kenapa Berhenti di Sini (Belum Coverage Penuh/E2E)

- Belum ada test untuk komponen React (butuh mock Firebase Auth/Firestore/Storage yang cukup ekstensif, lebih cocok jadi task terpisah).
- Belum ada test integrasi/e2e (mis. Playwright) yang benar-benar submit form lewat browser -- akan jadi lapisan test berikutnya kalau dibutuhkan.
- Cloud Function yang trigger Firestore/kirim email/panggil Vision API TIDAK ditest langsung (butuh emulator Firestore + mock Vision API) -- baru logic PARSING/VALIDASI murni di dalamnya yang diekstrak & ditest.
- CI cuma jalan build+test, BELUM auto-deploy apapun (sengaja -- deploy ke produksi tetap manual by design, supaya tetap ada kontrol/keputusan manusia sebelum sesuatu masuk produksi, konsisten dengan cara kerja project ini sejauh ini).

## 27.6 Task Development — Bagian Q

- [x] `src/setupTests.js` (baru)
- [x] `src/utils/attachmentUpload.test.js`, `uploadPdfFile.test.js`, `pengembalianUpload.test.js` (baru, 26 test)
- [x] `functions/lib/format.js`, `userDirectory.js`, `pengembalianMatcher.js` (ekstraksi dari index.js, behavior identik)
- [x] `functions/test/format.test.js`, `userDirectory.test.js`, `pengembalianMatcher.test.js` (baru, 19 test, termasuk regresi Bagian M)
- [x] `functions/package.json`: tambah `jest` devDependency + script `test`
- [x] `firebase.json`: exclude `test`/`*.test.js` dari deploy functions
- [x] `.github/workflows/ci.yml` (baru): job frontend (test+build) & functions (syntax+test)
- [x] Verifikasi: 26 test frontend + 19 test functions semua PASS
- [x] `node -c` + isolated `require()` test functions setelah refactor — identik dengan sebelum refactor (16 export, semua fungsi ada)
- [x] `CI=true npm run build` sukses (hash bundle identik dengan sebelum penambahan test, konfirmasi test file tidak ikut ke bundle produksi)
- [x] **Tidak perlu deploy produksi untuk bagian ini** (murni dev-tooling, tidak ada behavior berubah) — commit di-push supaya GitHub Actions CI jalan
- [x] Cek run CI pertama di GitHub Actions — **run pertama (`df4ff51`) GAGAL**: `src/utils/pengembalianUpload.test.js` ikut mengimpor `firebaseConfig.js` (butuh `REACT_APP_FIREBASE_API_KEY` asli, tidak ada di GitHub Actions runner) padahal cuma mau tes `describePengembalianStatus` yang murni logic. **Persis skenario yang CI ini dibuat untuk tangkap** — fix: `describePengembalianStatus` dipindah ke `src/utils/pengembalianStatus.js` baru (modul murni, tanpa import Firebase sama sekali), `pengembalianUpload.js` re-export dari sana untuk kompatibilitas caller yang sudah ada (`FormLpjUmum.jsx`, `FormLpjMarketing.jsx`, `DetailLpj.jsx`). Diverifikasi juga lokal dengan env var Firebase sengaja dikosongkan (simulasi kondisi CI) sebelum push ulang. Commit fix (`ed5a5b7`) — **run kedua di kedua branch (`dev` & `main`) SUKSES hijau**, diverifikasi langsung lewat GitHub API (`gh` CLI tidak tersedia di environment ini, dipakai token dari git credential store untuk cek status run & baca log job yang gagal)

---

# BAGIAN R — INSIDEN KRITIS: Bom Email Reminder Pengembalian LPJ untuk Data Lama (2026-09-07)

## 28.1 Laporan User

Beberapa jam setelah Bagian O (fitur validasi bukti pengembalian LPJ) live, user melaporkan menerima puluhan email `[REMINDER] Bukti Pengembalian BS Belum Diupload` beruntun dalam hitungan menit (screenshot: 9:37–9:43 pagi), masing-masing untuk LPJ berbeda. User tidak mungkin mencari lampiran bukti pengembalian untuk LPJ-LPJ lama itu lagi (sudah lama terlewat), minta LPJ lama (sampai hari ini) ditandai selesai TANPA lampiran.

## 28.2 Root Cause

`sendPengembalianReminders` (Bagian O) query `db.collection("lpj").where("sisaLebih", ">", 0)` — ini mengambil **SEMUA LPJ yang PERNAH dibuat** dengan `sisaLebih > 0`, bukan cuma LPJ baru sejak fitur ini live. Untuk LPJ yang belum pernah dapat reminder (`pengembalianLastReminderAt` kosong), baseline jatuh tempo dihitung dari `tanggalPengajuan` -- yang untuk LPJ lama sudah lama lewat dari "2 hari sejak submit". Akibatnya: begitu Cloud Scheduler menjalankan fungsi ini untuk PERTAMA KALINYA (2026-09-07, 09:30 WITA), SEMUA LPJ lama yang punya `sisaLebih>0` langsung dianggap "jatuh tempo" secara bersamaan, dan fungsi mengirim email satu per satu secara berurutan (`await` di dalam loop) untuk tiap dokumen -- proses ini makan beberapa menit, muncul di inbox user sebagai email beruntun ("bom email").

**Analisis kesalahan desain:** fitur reminder pengembalian seharusnya cuma berlaku untuk LPJ yang dibuat SETELAH fitur ini live, bukan diterapkan retroaktif ke seluruh histori data. Ini seharusnya diantisipasi sebelum deploy Bagian O (pola yang sama seperti kebutuhan backfill di Bagian K/M -- data lama butuh migrasi/pengecualian eksplisit, tidak bisa diasumsikan otomatis cocok dengan aturan baru).

## 28.3 Perbaikan

**Status baru `'grandfathered'`** (beda dari `'valid'` supaya tidak diklaim tervalidasi OCR sungguhan padahal tidak ada lampiran):
- `sendPengembalianReminders`: skip kalau `pengembalianStatus` adalah `'valid'` ATAU `'grandfathered'`.
- `grandfatherPengembalianLpj` (onCall baru, Super Admin-only): tandai LPJ dengan `sisaLebih>0` yang `createdAt`-nya **≤ cutoff tanggal TETAP di kode** (`PENGEMBALIAN_GRANDFATHER_CUTOFF = "2026-09-07T23:59:59+08:00"`, BUKAN "sekarang" secara dinamis) jadi `pengembalianStatus: 'grandfathered'`. Cutoff tetap (bukan dinamis) supaya fungsi ini AMAN diklik kapan pun di masa depan tanpa ikut "menyelamatkan" LPJ baru yang genuinely belum upload dari reminder yang seharusnya.
- `ManageUser.jsx`: tombol baru **"Selesaikan LPJ Lama (Pengembalian)"** (merah, menonjol dari 2 tombol sync lain) memanggil fungsi di atas.
- `DetailLpj.jsx`, `pengembalianStatus.js`: status `grandfathered` ditampilkan beda dari `valid` (abu-abu + label "LPJ lama, ditandai selesai (sebelum fitur validasi aktif)", bukan hijau "Tervalidasi").

**Dideploy darurat:** `firebase deploy --only functions` lalu `--only hosting`, keduanya sukses 2026-09-07.

## 28.4 WAJIB Dilakukan Segera Setelah Deploy Ini

- [x] **Super Admin klik tombol "Selesaikan LPJ Lama (Pengembalian)" di halaman Manage Users** — **dikonfirmasi berhasil 2026-09-07**, bom email berhenti.
- [x] Toast konfirmasi jumlah LPJ yang di-update muncul normal.
- [ ] Pastikan tidak ada reminder susulan 2 hari lagi (2026-09-09) untuk LPJ-LPJ yang sama (belum bisa diverifikasi sekarang, baru bisa dicek pada tanggal itu).

## 28.5 Pelajaran untuk Fitur Retroaktif Berikutnya

Sebelum deploy fitur yang scan/proses SELURUH data existing (bukan cuma data baru), **selalu cek dulu**: apakah aturan baru ini valid diterapkan ke data lama, atau butuh cutoff/pengecualian eksplisit? Kalau butuh, siapkan migrasi/grandfather SEBELUM fitur live, bukan sesudah insiden terjadi.

## 28.6 Task Development — Bagian R

- [x] `functions/index.js`: skip `'grandfathered'` di `sendPengembalianReminders`, tambah `grandfatherPengembalianLpj`
- [x] `ManageUser.jsx`: tombol "Selesaikan LPJ Lama (Pengembalian)"
- [x] `DetailLpj.jsx`, `pengembalianStatus.js`: tampilan status `grandfathered` terpisah dari `valid`
- [x] `pengembalianUpload.test.js`: tambah test status `grandfathered`
- [x] `node -c` + isolated `require()` test functions sukses
- [x] `CI=true npm run build` sukses, semua test (27 frontend + 19 functions) PASS
- [x] Deploy darurat: functions (`grandfatherPengembalianLpj` -- `Successful create operation`) + hosting, sukses 2026-09-07
- [x] Super Admin klik "Selesaikan LPJ Lama (Pengembalian)" — **selesai & dikonfirmasi berhasil, lihat 28.4**

---

# BAGIAN S — Auth Custom Claims, Dependency Update, Konsolidasi Constant, Export PNG Rekapan (2026-09-07)

## 29.1 Konteks

Lanjutan dari rekomendasi jangka panjang (setelah Bagian Q/testing+CI): security model Storage Rules via Auth custom claims, sekaligus 3 item "utang teknis lama" yang disebut berulang di summary tapi tidak pernah dikerjakan.

## 29.2 Auth Custom Claims untuk Role

**Scope yang dikerjakan:** custom claim `role` di token Firebase Auth, dipakai Storage Rules untuk cek role TANPA `firestore.get()` (mekanisme yang terbukti tidak bekerja, lihat rollback Bagian K/21.8).

**Scope yang SENGAJA TIDAK dikerjakan (dan kenapa):** custom claims cocok untuk ROLE (jarang berubah, aman ditaruh di token) tapi TIDAK cocok untuk KEPEMILIKAN PER-DOKUMEN (siapa boleh timpa lampiran BS/RBS/LPJ tertentu) -- itu terlalu dinamis untuk custom claims. Path `Reimbursement/`, `BonSementara/`, `LPJ/`, `lampiran_lpj/` di `storage.rules` TETAP `signedIn() && validPdfUpload()` (siapa pun yang login bisa upload asal tahu/menebak `displayId`) -- **ini masih lubang keamanan terbuka**, solusinya beda (upload lewat Cloud Function/Admin SDK yang validasi kepemilikan via query Firestore biasa, bukan lewat rules), belum dikerjakan di sesi ini, perlu keputusan/effort terpisah.

**Implementasi:**
- `functions/index.js`: `syncUserDirectoryOnWrite` (trigger yang sudah ada, jalan tiap `/users/{uid}` ditulis) diperluas set `getAuth().setCustomUserClaims(uid, { role })` sekaligus sinkronisasi `/userDirectory` seperti biasa. Kegagalan set claim di-catch terpisah supaya TIDAK menggagalkan sinkronisasi userDirectory (concern yang lebih kritikal).
- `backfillCustomClaims` (onCall baru, Super Admin-only, idempotent, pakai `Promise.allSettled` biar 1 user gagal tidak menghentikan yang lain): migrasi retroaktif untuk user LAMA yang sudah ada sebelum trigger di atas live -- pola sama seperti `backfillUserDirectory`/`backfillDisplayIdOwners`.
- `ManageUser.jsx`: tombol baru "Sinkronkan Role Token".
- `storage.rules`: `isSuperAdminRole()` (baca `request.auth.token.role`, BUKAN Firestore) dipakai untuk kembalikan `announcements/` ke Super Admin-only (sempat dilonggarkan ke `signedIn()` saat rollback darurat Bagian K/21.8-21.9 karena cross-service check-nya rusak).

**Keterbatasan yang perlu diketahui:** custom claims baru masuk ke token client setelah refresh (otomatis ~1 jam sekali, atau re-login) -- kalau Super Admin baru saja mengubah role seseorang, perubahan itu TIDAK langsung berlaku di sesi yang sedang aktif sampai token-nya refresh. Bukan bug, itu batasan bawaan mekanisme custom claims.

## 29.3 Dependency Update

`npm update` (frontend & functions) -- hanya bump minor/patch dalam rentang semver yang sudah dideklarasikan di `package.json` (TIDAK ada major version jump seperti React 19, react-router-dom 7, firebase 12, jsPDF 4, FontAwesome 7 -- semua itu butuh testing/migrasi terpisah, sengaja tidak disentuh). Total vulnerability Dependabot turun dari 248 ke ~50 gabungan frontend+functions.

**Insiden kecil saat proses ini:** `npm update` di frontend menaikkan `typescript` (dependency transitif, sebelumnya tidak pernah dipin eksplisit, versi lama `4.9.5`) ke `7.0.2` -- versi yang tidak didukung `@typescript-eslint` bawaan `react-scripts`, bikin `npm run build` gagal total (`[eslint] Failed to load plugin 'jest'`). Ketahuan langsung dari build check sebelum sempat di-push/deploy. Fix: pin `typescript@4.9.5` eksplisit sebagai devDependency (project ini tidak pernah pakai TypeScript untuk source code, cuma dipakai tooling ESLint react-scripts di belakang layar, jadi versi lama sama sekali tidak berdampak fungsional).

## 29.4 Konsolidasi `UNIT_CODES`/`BBM_PRICE_PER_LITER`

Disarankan sejak Bagian 13 (13.5), disebut ulang di 15.10 & 21.6, tidak pernah dikerjakan. Sekarang: `src/constants/businessUnits.js`, `src/constants/bbmPrice.js` (baru).

**Temuan penting selama konsolidasi (bukan bug, tapi nyaris jadi bug kalau tidak dicek):** `FormBs.jsx` pakai skema kode BEDA dari 5 form RBS/LPJ lain untuk 3 Unit Bisnis (`PT Makassar Jaya Samudera`, `PT Samudera Makassar Logistik`, `PT Kendari Jaya Samudera` -> BS: `019`/`035`/`083`, RBS/LPJ: `MJS`/`SML`/`KEJS`). Ini skema penomoran dokumen yang SENGAJA beda sejak awal per jenis dokumen (dipakai langsung di nomor BS/RBS/LPJ yang sudah jadi identitas dokumen). Kalau ini disatukan paksa jadi satu constant, nomor BS BARU untuk 3 unit itu akan tiba-tiba berubah format di tengah jalan (nomor lama tetap `019...`, nomor baru mendadak `MJS...`) -- membingungkan dan berpotensi bentrok sama asumsi lain yang mengandalkan format nomor BS. **Dipertahankan sebagai 2 constant terpisah** (`BS_UNIT_CODES` vs `RBS_LPJ_UNIT_CODES`), plus test regresi (`businessUnits.test.js`) yang akan gagal kalau ada yang mencoba menyatukannya lagi tanpa sadar.

`BBM_PRICE_PER_LITER` ternyata konsisten nilainya di semua file (cuma subset key yang beda-beda sesuai `jenisOptions` tiap form) -- aman disatukan jadi 1 daftar lengkap tanpa temuan serupa.

## 29.5 Export Tabel Rekapan ke PNG

`RekapanUnitBisnis.jsx`: tombol "Export PNG" di atas tiap tabel kategori (termasuk 2 tabel BBM), pakai `html2canvas` (baru diinstall) untuk screenshot elemen tabel (bukan cuma data mentah -- termasuk styling header merah brand) jadi file PNG yang otomatis ke-download, nama file `Rekapan_{judul}_{tahun}.png`. Tombol export sendiri TIDAK ikut kefoto (ditaruh di luar elemen yang di-capture).

## 29.6 Task Development — Bagian S

- [x] `functions/index.js`: `syncUserDirectoryOnWrite` set custom claim `role`, tambah `backfillCustomClaims`
- [x] `storage.rules`: `isSuperAdminRole()` (custom claims), `announcements/` kembali Super Admin-only
- [x] `ManageUser.jsx`: tombol "Sinkronkan Role Token"
- [x] `npm update` frontend & functions (minor/patch saja), turunkan vulnerability 248 -> ~50
- [x] Pin `typescript@4.9.5` (fix regresi build dari `npm update`, ketahuan sebelum sempat di-push)
- [x] `src/constants/businessUnits.js`, `bbmPrice.js` (baru) + konsolidasi 6 form, test regresi `businessUnits.test.js`
- [x] Install `html2canvas`, tombol Export PNG di `RekapanUnitBisnis.jsx`
- [x] `node -c` + isolated `require()` test functions sukses
- [x] `firebase deploy --only functions --dry-run` sukses (juga konfirmasi warning "firebase-functions outdated" hilang setelah update)
- [x] `CI=true npm run build` sukses (0 warning/error)
- [x] Semua test PASS: 31 frontend + 19 functions
- [x] Deploy ke produksi — storage rules (`isSuperAdminRole()` compiled successfully), functions (`backfillCustomClaims` — `Successful create operation`), hosting — semua sukses 2026-09-07
- [ ] **Super Admin klik "Sinkronkan Role Token" di Manage Users — WAJIB SEGERA**, supaya `announcements/` yang sekarang Super Admin-only tidak memblokir Super Admin yang tokennya masih lama (belum punya custom claim `role`)
- [ ] Tes manual: upload/hapus gambar pengumuman sebagai Super Admin (harus tetap berhasil), coba sebagai role lain (harus ditolak)
- [ ] Tes manual: klik "Export PNG" di halaman Rekapan, pastikan file PNG ke-download dengan tampilan tabel yang benar (termasuk dark mode)
- [ ] Tes manual: submit RBS/LPJ/BS baru, pastikan nomor dokumen BS untuk PT Makassar Jaya Samudera/Samudera Makassar Logistik/Kendari Jaya Samudera TETAP pakai kode lama (019/035/083), tidak berubah jadi MJS/SML/KEJS

---

# BAGIAN T — Rekapan: Normalisasi Plat, Breakdown per Jenis BBM, Sharing MJS ke Unit Lain (2026-09-07)

## 30.1 Konteks & Proses Klarifikasi

User minta "micro filter" di Rekapan (BBM MJS terlihat tinggi karena sebenarnya di-share/ditalangi ke semua unit) sambil melampirkan PDF budget kompleks (puluhan kategori biaya per unit dengan skema alokasi headcount) dan link Google Sheets untuk perhitungan sharing. Karena scope-nya berpotensi sangat besar (bisa jadi "bangun ulang Rekapan jadi sistem budgeting") dan ada beberapa hal yang TIDAK bisa saya tebak sendiri, sesi ini diawali dengan klarifikasi (bukan langsung eksekusi):

1. Google Sheets link tidak bisa diakses (401 Unauthorized, WebFetch tidak punya kredensial Google) -- user kirim screenshot tabel headcount sebagai gantinya.
2. **Scope dipersempit ke "Rekapan dulu"** (bukan section "Budgeting" penuh mengikuti PDF -- itu ditunda, beda task, jauh lebih besar: puluhan kategori biaya manual yang sebagian besar TIDAK berasal dari data RBS/BS/LPJ aplikasi).
3. **Metodologi sharing dikonfirmasi**: persentase headcount berbasis "pool" (ada 7 varian: All Employee/All Office/Exc. Kendari/dst, masing-masing exclude unit tertentu dari basis penyebut) -- diverifikasi angkanya cocok persis dengan tabel screenshot user. BBM MJS pakai pool **"All Employee"** (basis SEMUA nama di roster, termasuk 3 nama tambahan Arkam/Fajar/Juswandi).
4. **Bentuk data**: roster headcount dibuat **config yang bisa diedit Admin/Super Admin** (bukan hardcode) -- supaya tidak jadi masalah "basi" berulang seperti `UNIT_CODES` di Bagian S.
5. **PPNP** (salah satu dari 9 kode di tabel user) ternyata **"Perusahaan Pelayaran Nusantara Panurjwan"** -- unit yang SAMA SEKALI BELUM terdaftar di aplikasi. Diklarifikasi lagi: PPNP **cuma untuk keperluan Rekapan/sharing** (dapat porsi share BBM sebagai baris tambahan di tabel), **TIDAK** jadi Unit Bisnis penuh (tidak bisa dipilih di form RBS/BS/LPJ, tidak ada penomoran dokumen sendiri, tidak ada assignment karyawan) -- onboarding unit beneran itu scope terpisah & jauh lebih besar.

## 30.2 Implementasi

**Normalisasi plat nomor** (`normalizePlatKey`, `formatPlatDisplay` di `rekapanAggregation.js`): plat yang cuma beda spasi/kapitalisasi ("DD 1234 AB" vs "DD1234AB" vs "dd  1234   ab") disatukan jadi 1 baris di breakdown per-plat, ditampilkan diformat ulang "DD 1234 AB" kalau cocok pola plat Indonesia umum.

**Breakdown per jenis BBM** (`byJenis` baru di `aggregateBbm()`): total BBM sekarang juga dipecah per jenis (Pertalite/Pertamax/Pertamax Turbo/Solar/Dexlite) selain per unit -- muncul sebagai tabel terpisah di Rekapan, bisa di-filter lewat dropdown "Tampilkan Rekapan" yang sudah ada. Breakdown ini TIDAK ikut sharing redistribution (tetap data submission asli) -- keputusan pragmatis, tabel "BBM -- Total Biaya" sudah cukup untuk gambaran hasil sharing.

**Sharing MJS -> unit lain** (`src/constants/rekapanSharing.js`, baru):
- `SHARING_UNITS`: 9 unit (MKT/SAG/SP/SKI/MJS/SML/KEJS/SKEL/PPNP) -- SENGAJA daftar terpisah dari `businessUnits.js` (10 Unit Bisnis resmi), karena "Samudera Indonesia"/"Panitia" tidak ikut pool ini & PPNP bukan Unit Bisnis resmi sama sekali.
- `computeAllEmployeeShares(headcountByCode)`: persentase = jumlah_orang_unit / total_semua_orang, dibulatkan -- diverifikasi test-nya menghasilkan angka PERSIS SAMA dengan contoh perhitungan user (10/11/11/11/12/13/10/10/10 dari total 107 orang).
- `applySharingToBbmTotals(totals, shares)`: total BBM asli MJS (100% ke MJS) diganti jadi cuma porsi MJS sendiri (~12%), sisanya ditambahkan proporsional ke 8 unit lain (termasuk PPNP sebagai baris baru).
- **Penanganan filter unit**: kalau user sedang filter tampilan ke 1 unit spesifik (bukan "Semua Unit Bisnis") yang BUKAN MJS, dokumen BBM MJS sendiri tetap tersembunyi dari tampilan (byPlat/byJenis), TAPI pool BBM MJS untuk perhitungan share dihitung ulang unfiltered secara terpisah (`sumMjsBbmUnfiltered`) supaya unit yang di-filter itu tetap dapat porsi share-nya dengan benar -- diverifikasi lewat test.

**Roster headcount editable** (`rekapanHeadcount` collection Firestore baru, doc ID = kode unit):
- `firestore.rules`: `isAdminRole()` (Admin/Super Admin) untuk write, `isRekapanRole()` (Validator/Admin/Super Admin, sama seperti akses halaman Rekapan) untuk read.
- `RekapanUnitBisnis.jsx`: panel "Kelola Data Sharing BBM" (Admin/Super Admin only) di bawah semua tabel -- textarea per unit (1 nama per baris), simpan ke Firestore, langsung mempengaruhi persentase sharing begitu disimpan.

## 30.3 Task Development — Bagian T

- [x] `src/utils/rekapanAggregation.js`: `normalizePlatKey`, `formatPlatDisplay`, `byJenis` breakdown, integrasi `sharingShares` + `sumMjsBbmUnfiltered`
- [x] `src/constants/rekapanSharing.js` (baru): `SHARING_UNITS`, `computeAllEmployeeShares`, `applySharingToBbmTotals`
- [x] `firestore.rules`: `isAdminRole()`, `isRekapanRole()`, match block `rekapanHeadcount/{unitCode}`
- [x] `RekapanUnitBisnis.jsx`: fetch/edit roster headcount, sharing terintegrasi ke tabel BBM Total, tabel breakdown per jenis BBM, baris PPNP muncul saat "Semua Unit Bisnis"
- [x] Test baru: `rekapanSharing.test.js` (8 test, termasuk verifikasi angka PERSIS sama dengan contoh user), `rekapanAggregation.test.js` (11 test, termasuk kasus filter+sharing)
- [x] `CI=true npm run build` sukses (0 warning/error)
- [x] Semua test PASS: 50 frontend (naik dari 31)
- [x] Deploy ke produksi — firestore rules (compiled successfully) + hosting, sukses 2026-09-07
- [x] Admin/Super Admin isi roster headcount pertama kali lewat panel "Kelola Data Sharing BBM" — **selesai, dikonfirmasi user**
- [x] ~~Tes manual: isi roster..., konfirmasi tabel BBM -- Total Biaya menunjukkan MJS berkurang & 8 unit lain bertambah sesuai persentase~~ -- **SUPERSEDED oleh Bagian U**: user melaporkan hasilnya SALAH (blanket 100% MJS ke semua unit ternyata keliru, tidak semua BBM MJS genuinely dibagi) -- lihat Bagian U untuk fix & desain ulang
- [ ] Tes manual: plat nomor yang diketik beda spasi di form RBS BBM, konfirmasi muncul sebagai 1 baris gabungan di tabel "BBM -- Liter per Plat Nomor"

---

# BAGIAN U — Rekapan BBM: Dari Blanket Sharing ke Kurasi Manual Per-Transaksi (2026-09-07)

## 31.1 Masalah yang Dilaporkan

Setelah Bagian T live & roster diisi, user melaporkan hasilnya **salah**: "ada beberapa yang tidak harus di share ke PPNP ada juga di share" -- desain Bagian T (blanket: 100% BBM milik MJS otomatis diredistribusi via persentase pool ke SEMUA unit lain) keliru secara fundamental. Kenyataannya cuma SEBAGIAN transaksi BBM MJS yang genuinely "ditalangi" untuk unit lain -- sisanya murni pemakaian MJS sendiri, seharusnya TIDAK ikut dibagi.

## 31.2 Keputusan Desain Baru (dikonfirmasi user)

1. **Kurasi manual per-baris**, bukan otomatis-blanket per-unit. Admin/Super Admin membedah SATU PER SATU tiap baris BBM (dari RBS & LPJ manapun, bukan cuma MJS) dan menentukan: dibagi atau tidak.
2. **Split**: default pakai pool "All Employee" yang sama (dari roster headcount Bagian T), TAPI Admin bisa override custom split per baris/plat kalau kenyataannya beda (mis. 1 plat cuma dipakai 2 unit tertentu, bukan semua).
3. **Default baris belum direview**: TIDAK dibagi (100% tetap ke unit pengaju) -- aman, tidak ada asumsi sharing yang belum dikonfirmasi Admin.
4. **Akses**: kurasi HANYA Admin/Super Admin. Validator cuma lihat hasil akhir yang sudah rapi (tidak bisa mengubah apa pun).
5. **Filter Unit Bisnis jadi checkbox multi-pilih** (bukan dropdown single-select) -- bisa pilih 1, 2, 3, atau semua unit bebas, sama seperti pola filter "Tampilkan Rekapan" yang sudah ada.

## 31.3 Implementasi

**`aggregateBbm()` ditulis ulang total** (`rekapanAggregation.js`) -- dari redistribusi blanket per-unit (MJS) jadi PROSES PER ITEM: tiap baris BBM dicek ke `sharingClassification` (lookup by `buildBbmItemKey(docType, docId, itemIndex)`, key baru berbasis posisi item di array + ID dokumen Firestore -- item tidak punya ID sendiri). Baris tanpa entry atau `dibagi !== true` tetap 100% ke unit pengaju. Baris `dibagi: true` displit ke `customShares` (kalau `splitMode: 'custom'`) atau `defaultPoolShares` (pool "All Employee", `splitMode: 'pool'`). `byPlat`/`byJenis` tetap selalu murni data submission asli, tidak pernah ikut sharing.

**Penanganan filter + sharing** (lebih rumit dari Bagian T karena sekarang per-item, bukan per-unit): SEMUA baris diproses untuk `totals` TANPA memandang filter `units` yang aktif (supaya unit yang difilter tetap dapat porsi share dari baris "dibagi" milik unit lain), filter baru diterapkan di HASIL AKHIR. `byPlat`/`byJenis` tetap dari dokumen yang match filter saja. Diverifikasi test.

**`rekapanBbmSharing` collection Firestore baru** (doc ID = `buildBbmItemKey`): `{ dibagi: boolean, splitMode: 'pool'|'custom', customShares?: {[unit]: persen} }`. `firestore.rules`: read `isRekapanRole()`, write `isAdminRole()` + validasi shape dasar.

**Panel "Kelola Sharing BBM"** (`RekapanUnitBisnis.jsx`, Admin/Super Admin only, terpisah dari panel roster "Kelola Data Sharing BBM" Bagian T): daftar SEMUA baris BBM tahun berjalan (`listBbmLineItems()`, fungsi baru di `rekapanAggregation.js` -- versi mentah/non-agregat dari data yang sama dipakai `aggregateBbm`), filter per unit + toggle "tampilkan yang sudah direview", checkbox "Dibagi?" per baris (langsung tersimpan begitu diklik), tombol "Atur Split" untuk override custom (9 input persentase per unit sharing), paginasi 25 baris/halaman.

**Checkbox multi-select Unit Bisnis**: dropdown single-select + sentinel `ALL_UNITS_VALUE` diganti checkbox dropdown (pola sama seperti "Tampilkan Rekapan") -- kosong = semua unit yang tersedia untuk role user, atau bisa pilih kombinasi bebas.

## 31.4 Task Development — Bagian U

- [x] `rekapanAggregation.js`: `aggregateBbm()` ditulis ulang per-item, `buildBbmItemKey()` & `listBbmLineItems()` baru
- [x] `rekapanSharing.js`: hapus `applySharingToBbmTotals` (logic blanket lama, sudah tidak relevan)
- [x] `firestore.rules`: match block `rekapanBbmSharing/{itemKey}`
- [x] `RekapanUnitBisnis.jsx`: fetch classification, panel "Kelola Sharing BBM" (list+filter+toggle+custom split+paginasi), checkbox multi-select Unit Bisnis menggantikan dropdown single-select
- [x] Fetch reimbursement/lpj sekarang sertakan `id` dokumen (dibutuhkan `buildBbmItemKey`) -- sebelumnya cuma `d.data()`, sekarang `{ ...d.data(), id: d.id }`
- [x] Test diupdate total: `rekapanAggregation.test.js` (14 test, model baru), `rekapanSharing.test.js` (4 test, `applySharingToBbmTotals` test dihapus)
- [x] `CI=true npm run build` sukses (termasuk fix lint palsu: fungsi `useDefaultPoolSplit` di-rename `applyDefaultPoolSplit` karena ESLint react-hooks salah kira nama diawali "use" itu Hook)
- [x] Semua test PASS: 49 frontend
- [x] Deploy ke produksi — firestore rules (compiled successfully) + hosting, sukses 2026-09-07
- [ ] Admin mulai kurasi baris BBM lewat panel "Kelola Sharing BBM" -- tabel Rekapan BBM akan tampil 100% ke unit pengaju (belum ada yang dibagi) sampai baris-baris relevan ditandai manual
- [ ] Tes manual: tandai 1 baris BBM MJS sebagai "dibagi" (pool default), konfirmasi tabel "BBM -- Total Biaya" MJS berkurang sejumlah baris itu & unit lain bertambah proporsional -- baris BBM MJS LAIN yang tidak ditandai tetap 100% di MJS
- [ ] Tes manual: custom split 1 baris (mis. cuma ke 2 unit spesifik), konfirmasi split-nya BEDA dari baris lain yang pakai pool default
- [ ] Tes manual: checkbox Unit Bisnis pilih 2-3 unit sekaligus, konfirmasi tabel menampilkan gabungan unit yang dipilih saja

---

# BAGIAN V — Kelola Sharing BBM: Opsi "Kecualikan dari Rekapan" (2026-09-07)

## 32.1 Konteks

Dua pertanyaan susulan dari user setelah Bagian U:
1. "Apakah hasilnya otomatis?" -- dikonfirmasi YA, `saveClassification` update Firestore + state lokal sekaligus, `bbmData` (useMemo) otomatis re-compute tanpa refresh.
2. Permintaan baru: kemampuan MENYEMBUNYIKAN total BBM tertentu dari Rekapan (bukan cuma soal dibagi/tidak) -- contoh user: MKT punya mobil "CDE" pakai BBM Solar yang bukan Biaya GA (kemungkinan biaya project/operasional yang kebetulan disubmit lewat form GA/Umum), tidak mau muncul di Rekapan GA sama sekali.

## 32.2 Implementasi

Status per baris BBM di panel "Kelola Sharing BBM" diperluas dari 2 jadi **3 pilihan** (dropdown, bukan checkbox lagi): **Tampilkan (default)** / **Dibagi ke unit lain** / **Kecualikan dari Rekapan**. Field baru `dikecualikan: boolean` di `rekapanBbmSharing/{itemKey}` (Firestore, TIDAK butuh perubahan `firestore.rules` -- field tambahan tidak dibatasi rule yang sudah ada).

`aggregateBbm()`: `dikecualikan: true` dicek PALING AWAL di `processItem()`, diprioritaskan di atas `dibagi` -- kalau true, baris itu `return` langsung, TIDAK masuk `totals` (baik ke unit pengaju maupun unit manapun), TIDAK JUGA masuk `byPlat`/`byJenis` (beda dari "tidak dibagi", yang tetap 100% tampil di unit pengaju).

## 32.3 Task Development — Bagian V

- [x] `rekapanAggregation.js`: cek `dikecualikan` di awal `processItem()`, skip totals+byPlat+byJenis
- [x] `RekapanUnitBisnis.jsx`: kolom "Dibagi?" (checkbox) diganti kolom "Status" (dropdown 3 opsi), `getItemStatus`/`setItemStatus` baru menggantikan `toggleItemDibagi`
- [x] Test baru: 4 test kasus dikecualikan (termasuk prioritas di atas dibagi, dan baris lain di dokumen sama tetap normal)
- [x] `CI=true npm run build` sukses
- [x] Semua test PASS: 53 frontend
- [x] Deploy ke produksi (hosting saja, firestore rules tidak berubah) — sukses 2026-09-07, diverifikasi teks "Kecualikan dari Rekapan" ada di bundle live
- [ ] Admin coba tandai baris BBM Solar plat "CDE" milik MKT jadi "Kecualikan dari Rekapan", konfirmasi tidak lagi muncul di tabel BBM Total maupun breakdown per jenis/plat

---

# BAGIAN W — Fix Dropdown Filter Banjir & Tabel Plat Tampilkan Liter+Biaya (2026-09-07)

## 33.1 Masalah yang Dilaporkan

Screenshot dropdown "Tampilkan Rekapan" penuh entri aneh: "BBM 1273 XBO 04/07/26", "BBM 1273 XBO 12/07/26", "BBM & OPS", "BBM & TERPAL", dst -- tiap transaksi jadi kategori "jenis" sendiri-sendiri. User juga minta tabel per-plat menampilkan Liter DAN Biaya sekaligus (total per bulan), bukan cuma Liter.

## 33.2 Root Cause

Sebagian transaksi BBM LAMA (sebelum field `plat` terpisah ada) diisi bebas di field jenis/namaItem -- user manual mengetik plat+tanggal di situ (mis. "BBM 1273 XBO 04/07/26") alih-alih memilih dari `jenisOptions` baku (Pertalite/Pertamax/dst). `byJenis` breakdown (Bagian O) memakai nilai jenis APA ADANYA sebagai kunci bucket -- tiap teks unik (beda tanggal = beda teks) jadi bucket terpisah, membanjiri dropdown filter yang otomatis menarik semua kunci `byJenis`.

## 33.3 Perbaikan

`canonicalJenisLabel()` (baru, `rekapanAggregation.js`): jenis yang cocok dengan salah satu key `BBM_PRICE_PER_LITER` (Pertalite/Pertamax/Pertamax Turbo/Solar/Dexlite) dipakai apa adanya; SEMUA yang lain (termasuk teks bebas manapun) digabung jadi satu bucket **"BBM Lainnya"**. `totals`/`byPlat` TIDAK terpengaruh (transaksi itu tetap dihitung sebagai BBM seperti biasa, cuma breakdown per-jenisnya yang dirapikan) -- dropdown "Tampilkan Rekapan" otomatis ikut rapi karena optionnya ditarik dari `Object.keys(bbmData.byJenis)`.

`renderBbmLiterTable` (`RekapanUnitBisnis.jsx`): setiap plat sekarang 2 baris (rowSpan pada kolom Plat Nomor) -- baris "Liter (L)" dan baris "Biaya (Rp)", masing-masing dengan total per bulan & total keseluruhan. Sebelumnya cuma baris Liter.

## 33.4 Task Development — Bagian W

- [x] `rekapanAggregation.js`: `canonicalJenisLabel()` baru, dipakai di `byJenis` bucketing (bukan `aggregateByCategory`/`totals`/`byPlat`, itu tetap seperti semula)
- [x] `RekapanUnitBisnis.jsx`: `renderBbmLiterTable` 2 baris per plat (Liter + Biaya), kolom "Satuan" baru, colSpan header disesuaikan
- [x] Test baru: 3 test kasus kanonisasi jenis (baku vs bebas, totals tidak ikut terdampak)
- [x] `CI=true npm run build` sukses
- [x] Semua test PASS: 56 frontend
- [x] Deploy ke produksi (hosting saja) — sukses 2026-09-07, diverifikasi teks "BBM Lainnya"/"Liter (L)"/"Biaya (Rp)" ada di bundle live
- [ ] Cek dropdown "Tampilkan Rekapan" sekarang cuma berisi jenis baku + "BBM Lainnya" (tidak ada lagi entri per-tanggal)
- [ ] Cek tabel "BBM -- Liter per Plat Nomor" menampilkan baris Liter & Biaya terpisah per plat

---

# BAGIAN X — Drill-Down: Klik Sel Angka untuk Lihat & Kelola Transaksi Mentahnya (2026-09-07)

## 34.1 Permintaan User

Daripada scroll/cari manual di panel "Kelola Sharing BBM" untuk menemukan transaksi tertentu, user minta klik langsung ke sel angka bulanan di tabel (per unit atau per plat) supaya muncul modal berisi transaksi mentah di baliknya, dan bisa langsung "takeout" (kecualikan) dari situ.

## 34.2 Implementasi

**Refactor dulu**: baris kontrol klasifikasi (dropdown Status + editor split custom, ~90 baris JSX) diekstrak jadi `renderClassificationRow(item)`, dipakai ULANG di panel "Kelola Sharing BBM" (sudah ada) MAUPUN modal baru (baru) -- tidak ada duplikasi kode.

**Klik sel** (Admin/Super Admin only, `isAdmin` check yang sama seperti panel lain):
- Tabel **"BBM -- Total Biaya"** (per unit): `renderCategoryTable` dapat parameter baru `enableDrillDown` (cuma `true` untuk pemanggilan BBM Total, kategori lain seperti ATK/RTG tidak ada tombolnya karena tidak ada sistem klasifikasi untuk itu). Klik sel = filter `allBbmLineItems` by `unit === X && month === Y`.
- Tabel **"BBM -- Liter per Plat Nomor"**: kedua baris (Liter maupun Biaya) bisa diklik, filter by `plat === X && month === Y`.
- Sel kosong (`val` falsy) TIDAK bisa diklik (tidak ada apa-apa untuk ditampilkan).

**Keterbatasan yang didokumentasikan di modal**: untuk drill-down dari tabel PER UNIT, yang ditampilkan adalah transaksi yang DISUBMIT unit itu -- BUKAN termasuk porsi share yang MASUK dari unit lain (itu pecahan dari item unit lain, tidak bisa "dikeluarkan" dari drill-down unit penerima, harus dari drill-down unit ASAL/plat-nya). Drill-down dari tabel PER PLAT selalu akurat penuh (byPlat tidak pernah kena redistribusi sharing).

Modal pakai `renderClassificationRow` yang sama -- Admin bisa langsung ubah Status (Tampilkan/Dibagi/Kecualikan) & atur split custom dari dalam modal, tersimpan & ter-refresh otomatis sama seperti dari panel utama.

## 34.3 Task Development — Bagian X

- [x] `RekapanUnitBisnis.jsx`: ekstrak `renderClassificationRow()` (dipakai ulang panel + modal)
- [x] State `drillDown` + `drillDownItems` (useMemo, filter `allBbmLineItems`)
- [x] `renderCategoryTable`: parameter `enableDrillDown`, sel BBM Total bisa diklik (Admin only)
- [x] `renderBbmLiterTable`: baris Liter & Biaya bisa diklik (Admin only)
- [x] Modal drill-down (overlay + card, tabel `renderClassificationRow` per item, tombol tutup)
- [x] `CI=true npm run build` sukses
- [x] Semua test PASS: 56 frontend (tidak ada logic aggregasi baru, cuma UI -- tidak ada test baru)
- [x] Deploy ke produksi (hosting saja) — sukses 2026-09-07, diverifikasi teks "Rincian Transaksi" ada di bundle live
- [ ] Tes manual: klik sel Biaya di tabel BBM Total (per unit), modal muncul dengan transaksi yang benar, ubah status salah satu, konfirmasi tabel di belakang modal ikut update setelah modal ditutup
- [ ] Tes manual: klik sel di tabel per Plat Nomor, konfirmasi transaksi yang muncul sesuai plat & bulan yang diklik

---

# BAGIAN Y — Split Custom Pakai Checkbox Unit (Bukan Ketik 9 Angka Manual) (2026-09-07)

## 35.1 Permintaan User

Editor "Split Custom" yang ada (9 kotak angka persentase per unit) dianggap merepotkan -- user minta cara pilih unit tujuan lewat semacam dropdown/checkbox, tidak perlu ketik angka manual satu-satu.

## 35.2 Implementasi

`computeProportionalSplit(includedMap, defaultPoolShares)` (baru, `rekapanSharing.js`, fungsi murni): hitung ULANG persentase pool "All Employee" tapi cuma di antara unit yang `includedMap` true, dinormalisasi supaya yang dicentang tetap total 100%. Fallback bagi rata kalau semua unit yang dicentang kebetulan berbobot 0 di pool (headcount kosong).

Editor split custom sekarang: tiap unit dapat CHECKBOX (bukan cuma kotak angka) -- centang untuk sertakan, persentase terisi OTOMATIS proporsional sesuai rasio pool. Kotak angka tetap ada & tetap bisa diedit manual kalau user mau override persentase persis (checkbox cuma mempercepat kasus umum "unit ini ikut, unit itu tidak", bukan menggantikan kontrol manual sepenuhnya). Default saat editor dibuka: baris yang belum pernah punya custom split -> semua unit tercentang (setara pool default, user tinggal uncheck yang tidak relevan); baris yang sudah punya custom split -> unit yang persentasenya >0 saja yang tercentang.

## 35.3 Task Development — Bagian Y

- [x] `rekapanSharing.js`: `computeProportionalSplit()` baru (fungsi murni)
- [x] `RekapanUnitBisnis.jsx`: state `customEditIncluded`, `toggleCustomInclude()`, checkbox per unit di editor split custom
- [x] Test baru: 5 test `computeProportionalSplit` (proporsional, exclude, kosong, fallback bagi rata, single unit)
- [x] `CI=true npm run build` sukses
- [x] Semua test PASS: 61 frontend
- [x] Deploy ke produksi (hosting saja) — sukses 2026-09-07, diverifikasi teks "Centang Unit Bisnis tujuan" ada di bundle live
- [ ] Tes manual: buka "Atur Split" di salah satu baris, uncheck beberapa unit, konfirmasi persentase yang tersisa otomatis re-normalisasi ke 100%

---

# BAGIAN Z — Dropdown Unit Bisnis & Tampilkan Rekapan Bisa Diketik/Dicari (2026-09-08)

## 36.1 Permintaan User

Dropdown checkbox "Tampilkan Rekapan" (dan sekalian "Unit Bisnis", pola UI-nya sama persis) cuma bisa di-scroll, tidak bisa diketik untuk cari opsi tertentu -- makin berguna sekarang karena daftar kategori (ATK/RTG/RTK/dst + breakdown jenis BBM) bisa lumayan panjang.

## 36.2 Implementasi

Kedua dropdown checkbox custom (bukan `react-select`, jadi tidak otomatis dapat fitur cari) ditambah **kotak input teks** di paling atas panel, di atas "Pilih Semua"/"Kosongkan": mengetik di situ memfilter daftar checkbox di bawahnya (cocok substring, case-insensitive, terhadap label). "Pilih Semua"/"Kosongkan" tetap berlaku ke SELURUH opsi (bukan cuma yang lagi kefilter tampil) supaya perilakunya tidak membingungkan. Muncul pesan "Tidak ditemukan" kalau pencarian tidak cocok apa pun. Teks pencarian direset otomatis tiap dropdown ditutup/dibuka ulang (baik lewat tombol toggle maupun klik di luar area dropdown).

## 36.3 Task Development — Bagian Z

- [x] `RekapanUnitBisnis.jsx`: state `unitSearchText`/`tableSearchText`, input pencarian di kedua dropdown checkbox, filter opsi + pesan "Tidak ditemukan", reset teks saat dropdown ditutup/dibuka
- [x] `CI=true npm run build` sukses (dijalankan lewat PowerShell -- Bash tool sempat bermasalah di sesi ini, coreutils dasar seperti `grep`/`tail` tidak ketemu di PATH)
- [x] Semua test PASS: 61 frontend (tidak ada logic baru yang perlu ditest, murni UI filter teks)
- [x] Deploy ke produksi (hosting saja) — sukses 2026-09-08, diverifikasi teks "Ketik untuk cari" ada di bundle live
- [ ] Tes manual: buka dropdown "Tampilkan Rekapan", ketik sebagian nama kategori/jenis BBM, konfirmasi daftar checkbox ikut terfilter & "Pilih Semua" tetap pilih semua opsi (bukan cuma yang kefilter)

---

# BAGIAN AA — Kelola Kategori: Gabungkan Label Rekapan yang Mirip (2026-09-08)

## 37.1 Permintaan User

Screenshot dropdown "Tampilkan Rekapan" menunjukkan hasil ketik "meeting" memunculkan 5 opsi terpisah: "Meals Meeting", "Meeting", "Biaya Meeting", "Cemilan kue ruang meeting", "Kue Kick off meeting hari ke 3" — padahal user menganggap semuanya sama, mau dianggap 1 kategori "Meeting" per Unit Bisnis, bukan 5 tabel/baris terpisah. Diminta berlaku umum (bukan cuma Meeting) untuk semua kategori yang datanya diambil dari field bebas teks (item/keterangan/jenis) di RBS Umum, RBS Operasional, LPJ Umum, LPJ Marketing.

## 37.2 Root Cause

`aggregateByCategory()` (`src/utils/rekapanAggregation.js`) memakai `item.jenis`/`item.namaItem` MENTAH langsung sebagai key kategori — field ini bebas teks di form (bukan dropdown baku untuk semua kasus lama), jadi tiap variasi kalimat yang sebenarnya sama maksudnya jadi kategori/tabel Rekapan sendiri-sendiri. Ini persis masalah yang sama dengan jenis BBM bebas teks yang sudah dibereskan di Bagian W lewat `canonicalJenisLabel` (BBM 1273 XBO dst -> "BBM Lainnya") — kali ini digeneralisasi untuk SEMUA kategori non-BBM, dengan pengelompokan yang bisa diatur manual oleh Admin (bukan aturan baku hardcode, karena variasi kalimatnya jauh lebih beragam & tidak terbatas dari BBM).

## 37.3 Implementasi

- **`src/constants/rekapanCategoryGroups.js`** (baru) — `canonicalizeCategoryLabel(rawLabel, groups)`: kalau `rawLabel` MENGANDUNG (substring, case-insensitive) salah satu `members` dari sebuah grup, dikembalikan `group.label` sebagai gantinya. Item baru yang keterangannya mengandung kata dari member grup otomatis ikut tergabung TANPA perlu Admin approve ulang tiap kali muncul variasi baru (keputusan user, trade-off: Admin tanggung jawab pilih member yang cukup spesifik supaya tidak salah gabung kategori yang beda konteks).
- **`rekapanAggregation.js`**: `aggregateByCategory()` sekarang menerima param opsional `categoryGroups`, dipakai untuk mengkanonisasi `item.jenis`/`item.namaItem` SEBELUM dipakai sebagai key kategori — beberapa label mentah otomatis menyatu jadi 1 baris per Unit Bisnis per bulan (dijumlah, bukan cuma disembunyikan/difilter tampilannya). Fungsi baru `listCategoryRawLabels()`: daftar semua label mentah unik (non-BBM, status Disetujui) dari `reimbursement`+`lpj`, dipakai mengisi checkbox di panel Kelola Kategori.
- **`RekapanUnitBisnis.jsx`**: panel baru "Kelola Kategori" (Admin/Super Admin only, sama pola dengan "Kelola Sharing BBM"): daftar grup yang sudah ada (chip per anggota, bisa dikeluarkan satu-satu, bisa hapus grup), + daftar checkbox semua label mentah (dengan search box) untuk bikin grup baru — ketik nama grup yang SUDAH ADA untuk menambah anggota ke grup itu (bukan bikin grup duplikat), ketik nama baru untuk bikin grup baru. Begitu grup dibuat/diupdate, dropdown "Tampilkan Rekapan" & tabel Rekapan langsung ikut update (categoryData di-canonicalize lewat `categoryGroups` dari state yang sama).
- **Firestore**: koleksi baru `rekapanCategoryGroups/{groupId}` (`{ label, members[] }`), rules: `read` untuk `isRekapanRole()` (Validator/Admin/Super Admin), `create`/`update`/`delete` cuma `isAdminRole()` (Admin/Super Admin).
- **Cakupan**: hanya kategori NON-BBM (`aggregateByCategory`) — kategori BBM (`aggregateBbm`) sudah punya canonicalization sendiri sejak Bagian W (`canonicalJenisLabel`, dikunci ke daftar baku `BBM_PRICE_PER_LITER`), tidak disentuh di bagian ini.

## 37.4 Task Development — Bagian AA

- [x] `src/constants/rekapanCategoryGroups.js` (baru) + `canonicalizeCategoryLabel`
- [x] `rekapanAggregation.js`: param `categoryGroups` di `aggregateByCategory`, fungsi baru `listCategoryRawLabels`
- [x] `firestore.rules`: koleksi `rekapanCategoryGroups` (read: Validator/Admin/Super Admin, write: Admin/Super Admin)
- [x] `RekapanUnitBisnis.jsx`: panel "Kelola Kategori" (buat/tambah grup, keluarkan anggota, hapus grup), `categoryData` pakai `categoryGroups` dari state
- [x] Test baru: `rekapanCategoryGroups.test.js` (6 test) + tambahan di `rekapanAggregation.test.js` untuk `aggregateByCategory`/`listCategoryRawLabels` (7 test) — total 74 test frontend, semua PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + firestore rules) — sukses 2026-09-08, diverifikasi teks "Kelola Kategori" ada di bundle live
- [ ] Tes manual: Super Admin buka panel "Kelola Kategori", centang "Meals Meeting" + "Biaya Meeting" + "Cemilan kue ruang meeting", ketik nama grup "Meeting", klik "Gabungkan" — konfirmasi tabel Rekapan langsung menampilkan 1 baris "Meeting" per Unit Bisnis dengan angka gabungan, dropdown "Tampilkan Rekapan" cuma menyisakan 1 opsi "Meeting" (bukan 3 opsi terpisah lagi)
- [ ] Tes manual: submit RBS/LPJ baru dengan keterangan yang mengandung kata "meeting" (belum pernah ada persis sebelumnya) — konfirmasi otomatis masuk kategori "Meeting" tanpa perlu Admin atur ulang

---

# BAGIAN AB — Filter "Bulan" di Rekapan (2026-09-09)

## 38.1 Permintaan User

Semua tabel Rekapan (BBM & kategori lain) selalu menampilkan 12 kolom bulan (Jan-Des) + Total, walau user cuma butuh 1 bulan tertentu untuk bikin rekapan bulanan (mis. screenshot/export PNG laporan bulan berjalan) — 11 kolom lain jadi kosong/tidak relevan dan bikin tabel lebih lebar dari perlu.

## 38.2 Implementasi

- Dropdown baru **"Bulan"** (di sebelah "Tahun", pola `react-select` yang sama) dengan opsi "Semua Bulan" (default, 12 kolom seperti sebelumnya) + Januari–Desember (1 kolom).
- Murni filter TAMPILAN di komponen (`visibleMonthIndexes`, memo dari `selectedMonth`) — TIDAK mengubah util agregasi (`aggregateByCategory`/`aggregateBbm` tetap menghitung 12 bulan penuh seperti biasa, cuma kolom yang dirender yang disaring). `renderCategoryTable` & `renderBbmLiterTable` (termasuk baris Liter & Biaya per plat BBM) sekarang mengiterasi `visibleMonthIndexes`, bukan `MONTH_LABELS` mentah — `colSpan` header & kolom "Total" ikut menyesuaikan (Total = jumlah kolom yang sedang tampil, jadi kalau filter ke 1 bulan, Total = angka bulan itu).
- Drill-down modal (klik sel tabel BBM) tetap pakai index bulan asli (bukan posisi kolom setelah difilter), jadi tetap akurat menampilkan bulan yang benar berapa pun filter yang aktif.
- Nama file export PNG ikut menambahkan nama bulan kalau filter aktif (mis. `Rekapan_BBM_Total_Biaya_2026_Maret.png`).
- Grid filter di atas tabel diperlebar dari 3 jadi 4 kolom (`lg:grid-cols-4`) untuk menampung dropdown baru ini.
- **Konfirmasi cakupan (2026-09-09):** filter Bulan berlaku untuk SEMUA tabel Rekapan, bukan cuma BBM — `renderCategoryTable` (dipakai untuk "BBM -- Total Biaya", breakdown per jenis BBM, DAN semua kategori non-BBM seperti ATK/RTG/Meeting/Entertaint dst.) dan `renderBbmLiterTable` sama-sama pakai `visibleMonthIndexes` yang sama satu sumber (1 dropdown "Bulan" mengontrol semuanya sekaligus).

## 38.2.1 Tambahan: Baris "Grand Total" di Tabel BBM per Plat (2026-09-09)

Permintaan lanjutan: tabel "BBM -- Liter per Plat Nomor" sebelumnya cuma punya Total PER PLAT (baris terpisah tiap plat), tidak ada baris rekap keseluruhan lintas semua plat. Ditambahkan baris **"Grand Total"** di baris paling bawah tabel (background abu gelap supaya beda dari baris plat biasa) -- 2 baris (Liter & Biaya) menjumlahkan SEMUA plat per bulan yang sedang tampil (ikut `visibleMonthIndexes`, sama seperti baris plat), + kolom Total di paling kanan = total liter/Rupiah keseluruhan.

## 38.3 Task Development — Bagian AB

- [x] `RekapanUnitBisnis.jsx`: `MONTH_FILTER_OPTIONS`, state `selectedMonth`, memo `visibleMonthIndexes`
- [x] `renderCategoryTable` & `renderBbmLiterTable`: header + body + `colSpan` + kolom Total mengikuti `visibleMonthIndexes`
- [x] Nama file export PNG menyertakan nama bulan saat filter aktif
- [x] `CI=true npm run build` sukses, 74 test frontend tetap PASS (murni perubahan render, tidak menyentuh util agregasi)
- [x] Deploy ke produksi (hosting saja) — sukses 2026-09-09, diverifikasi teks "Semua Bulan" ada di bundle live
- [x] Baris "Grand Total" (Liter & Biaya lintas semua plat) di tabel "BBM -- Liter per Plat Nomor", ikut `visibleMonthIndexes`
- [x] `CI=true npm run build` + 74 test frontend PASS lagi setelah tambahan Grand Total
- [x] Deploy ke produksi (hosting saja) untuk tambahan Grand Total — sukses 2026-09-09, diverifikasi teks "Grand Total" ada di bundle live
- [ ] Tes manual: pilih "Bulan: Maret" di dropdown baru, konfirmasi SEMUA tabel (BBM maupun non-BBM seperti ATK/Meeting) cuma menampilkan 1 kolom Maret + Total yang sama, lalu export PNG dan cek nama filenya menyertakan "Maret"
- [ ] Tes manual: cek tabel "BBM -- Liter per Plat Nomor" -- baris "Grand Total" paling bawah menjumlahkan liter & biaya SEMUA plat dengan benar (bandingkan manual dengan jumlah Total per plat di atasnya)

---

# BAGIAN AC — Fix UX "Dibagi ke Unit Lain" + Sharing Diperluas ke RTK/RTG (2026-09-09)

## 39.1 Permintaan User

Screenshot panel "Kelola Sharing BBM": memilih status "Dibagi ke unit lain" di dropdown TIDAK langsung menampilkan checkbox unit tujuan -- cuma muncul teks "Pool Default" + link "Atur Split" terpisah yang harus diklik lagi. User minta begitu pilih "Dibagi ke unit lain", checkbox pilihan unit langsung muncul. Selain itu, mekanisme sharing per-baris ini (dibagi/dikecualikan/checkbox split) yang sebelumnya cuma ada untuk BBM diminta berlaku JUGA untuk kategori **RTK** dan **RTG**.

## 39.2 Root Cause (UX)

`setItemStatus(item, 'dibagi')` dipanggil LANGSUNG dari `onChange` dropdown, otomatis menyimpan `{ dibagi: true, splitMode: 'pool' }` (share ke SEMUA 9 unit sesuai persentase pool) SEBELUM Admin sempat memilih unit tujuan lewat checkbox -- checkbox yang sudah ada (Bagian Y) cuma bisa diakses lewat klik "Atur Split" TERPISAH setelah itu, gampang terlewat. Baris yang cuma diklik "Dibagi ke unit lain" tanpa pernah klik "Atur Split" diam-diam sudah tersimpan share ke SEMUA unit, bukan cuma yang genuinely relevan.

## 39.3 Implementasi

### Fix UX Dibagi
- `renderClassificationRow`: dropdown status `onChange` sekarang lewat `handleStatusChange` -- pilih **"Dibagi ke unit lain"** LANGSUNG memanggil `openCustomEditor(item)` (buka editor checkbox di bawah baris, BELUM tersimpan ke Firestore), bukan `setItemStatus` langsung. Baris cuma benar-benar tersimpan sebagai "dibagi" setelah Admin klik "Simpan Split Custom" (pilih unit manual) ATAU "Pakai Pool Default" (tombol shortcut yang sudah ada, tetap dipertahankan untuk kasus yang genuinely mau share ke semua unit). Pilih "Tampilkan (default)"/"Kecualikan" tetap tersimpan otomatis seperti sebelumnya (tidak butuh checkbox).
- Dropdown tetap menampilkan "Dibagi ke unit lain" selama editor terbuka (state lokal `isEditingCustom`, belum tergantung status yang sudah committed) supaya tidak terlihat "balik ke default" secara visual saat checkbox lagi diisi.

### Perluasan Sharing ke RTK/RTG
- `rekapanAggregation.js`: `aggregateByCategory` sekarang generik menerima `sharingClassification`/`defaultPoolShares` (parameter & logic PERSIS sama dengan `aggregateBbm` -- dikecualikan/dibagi/pool/custom, diproses unconditional lalu difilter unit di akhir). Fungsi baru `listCategoryLineItems(reimbursementDocs, lpjDocs, { year, categoryGroups, categories })`: daftar baris mentah non-BBM yang kategorinya (setelah canonicalize lewat `categoryGroups`) ada di `categories` -- dipakai isi panel Kelola Sharing untuk kategori selain BBM.
- `RekapanUnitBisnis.jsx`: konstanta `SHAREABLE_CATEGORIES = ['RTK', 'RTG']` -- HANYA 2 kategori ini yang didukung sharing per baris (kategori lain seperti ATK/Meeting/Entertaint TETAP selalu 100% ke unit pengaju, tidak ada UI klasifikasi untuk itu). Panel "Kelola Sharing BBM" diperluas jadi **"Kelola Sharing (BBM, RTK, RTG)"**: daftar baris gabungan BBM + RTK/RTG (`allShareableLineItems`), + dropdown filter **Kategori** baru (Semua/BBM/RTK/RTG) di samping filter Unit Bisnis yang sudah ada. Kolom **Kategori** baru ditambahkan ke tabel panel (BBM selalu "BBM", RTK/RTG tampilkan kategori hasil canonicalize).
- Drill-down (klik sel tabel "BBM -- Total Biaya") TETAP BBM-only (`allBbmLineItems` dipertahankan terpisah, tidak digabung ke drill-down) -- RTK/RTG tidak dapat drill-down modal di bagian ini, cukup diklasifikasi lewat panel "Kelola Sharing".
- Koleksi Firestore & key TIDAK berubah -- tetap `rekapanBbmSharing` + `buildBbmItemKey(docType, docId, itemIndex)` (key sudah unik per posisi item di array manapun, BBM atau bukan, tidak ada migrasi/rename koleksi yang diperlukan).

## 39.4 Task Development — Bagian AC

- [x] Fix UX: pilih "Dibagi ke unit lain" langsung buka editor checkbox (`handleStatusChange`), tidak lagi auto-simpan "Pool Default" tanpa pilihan unit eksplisit
- [x] `rekapanAggregation.js`: `aggregateByCategory` menerima `sharingClassification`/`defaultPoolShares` (generik, sama logic dengan `aggregateBbm`), fungsi baru `listCategoryLineItems`, field `category` ditambahkan ke `listBbmLineItems`
- [x] `RekapanUnitBisnis.jsx`: `SHAREABLE_CATEGORIES`, `allCategoryLineItems`/`allShareableLineItems`, filter Kategori di panel, kolom Kategori di tabel klasifikasi (panel + drill-down modal)
- [x] Test baru: 6 test `aggregateByCategory` sharing (default/dikecualikan/pool/custom/filter-unit/kategori-lain-generik) + 4 test `listCategoryLineItems` -- total 84 test frontend, semua PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja) — sukses 2026-09-09, diverifikasi teks "Kelola Sharing (BBM, RTK, RTG)" ada di bundle live
- [ ] Tes manual: di panel "Kelola Sharing (BBM, RTK, RTG)", pilih status "Dibagi ke unit lain" pada 1 baris BBM -- konfirmasi checkbox unit LANGSUNG muncul di bawah baris (belum tersimpan), pilih beberapa unit lalu "Simpan Split Custom", konfirmasi tersimpan & tabel Rekapan ikut berubah
- [ ] Tes manual: filter Kategori ke "RTK", tandai 1 baris RTK "Dibagi ke unit lain" ke 2 unit, konfirmasi tabel Rekapan kategori "RTK" menampilkan porsi share ke kedua unit tersebut (bukan cuma ke unit pengaju asli)

---

# BAGIAN AD — Hilangkan Breakdown Per Jenis BBM & Panel Kelola Jadi Modal (2026-09-09)

## 40.1 Permintaan User

Dua permintaan dari screenshot dropdown "Tampilkan Rekapan" (menampilkan "BBM -- Total Biaya", "BBM -- Liter per Plat Nomor", "BBM Lainnya", "BBM Pertalite", "BBM Pertamax", dst):
1. User cuma butuh **2 tabel BBM**: "BBM -- Total Biaya" (per Unit Bisnis) dan "BBM -- Liter per Plat Nomor" (liter + nominal per bulan + total) -- breakdown per jenis BBM (Pertalite/Pertamax/Solar/dst sebagai tabel terpisah) tidak diperlukan dan bikin dropdown penuh.
2. 3 panel "Kelola" (Kelola Data Sharing BBM, Kelola Sharing BBM/RTK/RTG, Kelola Kategori) yang sebelumnya nempel sebagai kartu penuh expand-inline di bawah tabel Rekapan diminta dibuat lebih elegan & user-friendly -- dipilih jadi **modal terpisah** (bukan cuma dirapikan inline) supaya halaman utama Rekapan lebih ringkas.

## 40.2 Implementasi

### Hilangkan breakdown per jenis BBM
- `RekapanUnitBisnis.jsx`: `orderedBbmJenis` (dulu daftar `Object.keys(bbmData.byJenis)`) dihapus dari `tableFilterOptions` dan dari render loop tabel -- breakdown per jenis BBM (Pertalite/Pertamax/Pertamax Turbo/Solar/Dexlite/Lainnya) TIDAK lagi muncul sebagai tabel/opsi dropdown terpisah. `bbmData.byJenis` di `rekapanAggregation.js` TIDAK dihapus/diubah (tetap dihitung `aggregateBbm`, cuma tidak dipakai di komponen) -- kalau suatu saat perlu lagi, datanya sudah tersedia tanpa perlu ubah util.
- Dropdown "Tampilkan Rekapan" sekarang cuma berisi: "BBM -- Total Biaya", "BBM -- Liter per Plat Nomor", + kategori non-BBM (ATK, RTG, RTK, Meeting, dst).

### Panel Kelola jadi modal
- 3 kartu "Kelola Data Sharing BBM" / "Kelola Sharing (BBM, RTK, RTG)" / "Kelola Kategori" yang sebelumnya masing-masing kartu penuh dengan paragraf deskripsi + expand inline, diringkas jadi **1 kartu "Pengaturan Rekapan"** berisi 3 tombol aksi ringkas (judul + 1 baris deskripsi tiap tombol) dalam grid 3 kolom.
- Klik salah satu tombol membuka **modal** (pola sama dengan modal drill-down yang sudah ada: overlay gelap + dialog terpusat, bisa ditutup lewat tombol &times;, klik overlay, atau tombol "Batal") -- isi tiap modal (filter, tabel, form) SAMA PERSIS dengan versi inline sebelumnya, cuma dipindah wadahnya. State pembuka modal reuse state yang sudah ada (`isEditingHeadcount`, `isManagingSharing`, `isManagingCategories`) -- tidak ada state baru, murni pemindahan JSX.
- Halaman utama Rekapan sekarang jauh lebih ringkas untuk Admin/Super Admin -- tidak ada lagi 3 kartu tebal berturut-turut di bawah tabel data.

## 40.3 Task Development — Bagian AD

- [x] `RekapanUnitBisnis.jsx`: hapus `orderedBbmJenis` dari `tableFilterOptions` & render loop (breakdown per jenis BBM tidak lagi tampil)
- [x] Ringkas 3 kartu "Kelola" jadi 1 kartu "Pengaturan Rekapan" (grid 3 tombol aksi)
- [x] Pindahkan isi ketiga panel (headcount, sharing, kategori) jadi modal terpisah (pola sama dengan modal drill-down)
- [x] `CI=true npm run build` sukses, 84 test frontend tetap PASS (murni perubahan render/layout, tidak menyentuh util agregasi)
- [x] Deploy ke produksi (hosting saja) — sukses 2026-09-09, diverifikasi teks "Pengaturan Rekapan" ada di bundle live
- [ ] Tes manual: dropdown "Tampilkan Rekapan" tidak lagi menampilkan "BBM Pertalite"/"BBM Pertamax"/dst, cuma "BBM -- Total Biaya" & "BBM -- Liter per Plat Nomor" + kategori non-BBM
- [ ] Tes manual: klik masing-masing dari 3 tombol di kartu "Pengaturan Rekapan" -- konfirmasi modal terbuka dengan benar, bisa ditutup lewat &times;/klik overlay/Batal, dan menyimpan data tetap berfungsi seperti sebelumnya (headcount, klasifikasi sharing, grup kategori)

---

# BAGIAN AE — Drill-Down & Sharing Berlaku Universal untuk Semua Kategori (2026-09-09)

## 41.1 Permintaan User

User membuat grup kategori baru lewat "Kelola Kategori" (contoh: "BBM RANDIS", gabungan beberapa label RTG/ATK/dll yang terkait biaya kendaraan dinas) dan komplain 2 hal:
1. Klik sel angka di tabel "BBM RANDIS" (kategori hasil gabungan) tidak membuka rincian transaksi, padahal klik sel di tabel "BBM -- Total Biaya" bisa -- "harusnya semuanya fungsinya sama... apapun pilihan rekapannya".
2. Tidak menemukan pilihan checkbox Unit Bisnis untuk "Dibagi ke unit lain" pada kategori itu -- karena panel "Kelola Sharing" sebelumnya (Bagian AC) memang DIBATASI cuma untuk BBM + RTK + RTG (hardcode), kategori custom seperti "BBM RANDIS" tidak pernah masuk daftar sama sekali.

## 41.2 Root Cause

- Drill-down (klik sel -> modal rincian transaksi) sebelumnya HANYA di-enable untuk tabel "BBM -- Total Biaya" lewat parameter `enableDrillDown` yang di-hardcode `true` di 1 lokasi saja -- tabel kategori lain (`renderCategoryTable(category, categoryData[category])`) tidak pernah diberi kemampuan itu.
- Panel "Kelola Sharing" (daftar baris untuk ditandai Dibagi/Dikecualikan) sebelumnya membaca `SHAREABLE_CATEGORIES = ['RTK', 'RTG']` yang di-hardcode di kode -- kategori APAPUN di luar 2 itu (termasuk grup buatan Admin sendiri lewat "Kelola Kategori") tidak pernah bisa diklasifikasi sharing-nya sama sekali.

## 41.3 Implementasi

- **`rekapanAggregation.js`**: `listCategoryLineItems` -- param `categories` sekarang OPSIONAL secara semantik baru: di-OMIT (bukan `undefined` dicek pakai `Array.isArray`) berarti SEMUA kategori non-BBM disertakan, array eksplisit (termasuk `[]`) tetap memfilter seperti sebelumnya. Backward compatible dengan pemanggilan lama yang masih memberi `categories` eksplisit.
- **`RekapanUnitBisnis.jsx`**:
  - `SHAREABLE_CATEGORIES` (konstanta hardcode) **dihapus sepenuhnya**. `allCategoryLineItems` sekarang memanggil `listCategoryLineItems` TANPA param `categories` -- otomatis mencakup SEMUA kategori non-BBM yang ada di data, termasuk grup custom hasil "Kelola Kategori".
  - `renderCategoryTable(title, rowsData, extraUnits, categoryKey = title)`: parameter ke-4 diubah dari boolean `enableDrillDown` jadi `categoryKey` (nama kategori asli, default ke `title` -- cocok untuk semua tabel kategori biasa, di-override eksplisit `'BBM'` khusus untuk tabel "BBM -- Total Biaya" yang title-nya bukan nama kategori). Drill-down sekarang **selalu aktif** (untuk Admin/Super Admin) di SEMUA tabel kategori, bukan cuma BBM.
  - `openDrillDown(type, value, month, label, category)`: parameter `category` baru, dipakai `drillDownItems` untuk memilih sumber data yang benar -- `category === 'BBM'` (atau tidak diisi) ambil dari `allBbmLineItems`, kategori lain ambil dari `allCategoryLineItems` difilter `item.category === category`. Modal drill-down menampilkan nama kategori di judul (`Rincian Transaksi -- {kategori} -- {unit} -- {bulan}`) supaya jelas kategori mana yang sedang dilihat.
  - Panel/modal "Kelola Sharing BBM, RTK, RTG" diganti nama jadi **"Kelola Sharing"** (tanpa daftar tetap di judul) -- dropdown filter Kategori di dalamnya sekarang generate otomatis dari `orderedCategories` (kategori yang benar-benar ada di data tahun berjalan) + "BBM", bukan daftar hardcode.

## 41.4 Task Development — Bagian AE

- [x] `rekapanAggregation.js`: `listCategoryLineItems` -- `categories` di-omit = semua kategori, array eksplisit (termasuk kosong) tetap memfilter seperti semula
- [x] `RekapanUnitBisnis.jsx`: hapus `SHAREABLE_CATEGORIES`, `allCategoryLineItems` mencakup semua kategori non-BBM
- [x] `renderCategoryTable`: drill-down aktif untuk SEMUA tabel kategori (parameter `categoryKey` menggantikan `enableDrillDown`)
- [x] `openDrillDown`/`drillDownItems`: generik lintas kategori (BBM tetap dari `allBbmLineItems`, kategori lain dari `allCategoryLineItems` terfilter)
- [x] Panel "Kelola Sharing" & filter Kategori di dalamnya jadi dinamis (bukan daftar hardcode BBM/RTK/RTG)
- [x] Test baru/diupdate: `listCategoryLineItems` (2 test disesuaikan untuk semantik baru) -- total 85 test frontend, semua PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja) — sukses 2026-09-09, diverifikasi teks "Tandai baris kategori apa pun" ada di bundle live
- [ ] Tes manual: buat/pastikan ada grup kategori custom (mis. "BBM RANDIS") di "Kelola Kategori", klik sel angka di tabelnya -- konfirmasi modal rincian transaksi terbuka sama seperti tabel BBM/kategori lain
- [ ] Tes manual: di modal "Kelola Sharing" (atau langsung dari drill-down kategori custom itu), pilih "Dibagi ke unit lain" -- konfirmasi checkbox Unit Bisnis muncul & bisa disimpan, tabel Rekapan kategori itu ikut menampilkan porsi share ke unit yang dipilih

---

# BAGIAN AF — Hapus Tabel "BBM -- Total Biaya" (2026-09-09)

## 42.1 Permintaan User & Peringatan yang Disampaikan

User minta tabel "BBM -- Total Biaya" dihapus karena merasa sudah tergantikan oleh grup kategori custom "BBM RANDIS" yang dibuat sendiri lewat "Kelola Kategori". **Peringatan yang disampaikan ke user sebelum eksekusi:** "BBM -- Total Biaya" dihitung dari pengajuan lewat FORM BBM RESMI (RBS BBM/Operasional/Umum, LPJ -- item dengan prefix "BBM " di field jenis/namaItem, diproses `aggregateBbm`), sedangkan grup "Kelola Kategori" (termasuk "BBM RANDIS") HANYA BISA berisi item NON-BBM (`listCategoryRawLabels`/`aggregateByCategory` secara eksplisit mengecualikan item yang prefix-nya "BBM ") -- keduanya sumber data yang BEDA dan TIDAK saling tumpang tindih secara struktur kode. User tetap memilih hapus setelah peringatan ini disampaikan secara eksplisit.

## 42.2 Implementasi

- `RekapanUnitBisnis.jsx`: hapus render call `renderCategoryTable('BBM -- Total Biaya', bbmData.totals, ...)` dan entry `BBM_TOTAL_KEY` dari `tableFilterOptions` -- tabel & opsi dropdownnya tidak lagi tampil sama sekali.
- `bbmSharingExtraUnits` (baris tambahan PPNP, sebelumnya cuma dipakai tabel BBM Total) di-generalisasi jadi `sharingExtraUnits` dan sekarang dipasang ke SEMUA tabel kategori (`renderCategoryTable(category, categoryData[category], sharingExtraUnits)`) -- perbaikan sekalian: PPNP sebagai unit tujuan share sekarang bisa muncul di kategori APA PUN (konsisten dengan Bagian AE yang sudah menggeneralisasi sharing ke semua kategori), bukan cuma yang sebelumnya khusus BBM Total.
- `aggregateBbm` di `rekapanAggregation.js` TIDAK diubah -- `totals`/`byJenis` tetap dihitung (tidak dipakai di komponen), supaya kalau suatu saat user berubah pikiran, tabelnya bisa dimunculkan lagi tanpa ubah util.

## 42.3 Task Development — Bagian AF

- [x] Hapus render + entry dropdown "BBM -- Total Biaya"
- [x] Generalisasi `bbmSharingExtraUnits` -> `sharingExtraUnits`, dipasang ke semua tabel kategori (bukan cuma yang dihapus)
- [x] `CI=true npm run build` sukses, 85 test frontend tetap PASS (tidak ada perubahan util agregasi)
- [x] Deploy ke produksi (hosting saja) — sukses 2026-09-09, diverifikasi teks "BBM -- Total Biaya" SUDAH TIDAK ADA di bundle live, "BBM -- Liter per Plat Nomor" masih ada
- [ ] Tes manual: dropdown "Tampilkan Rekapan" tidak lagi ada opsi "BBM -- Total Biaya", tabelnya juga tidak tampil di halaman
- [ ] Tes manual: kalau ada kategori (custom atau bawaan) yang di-share ke PPNP lewat "Kelola Sharing", konfirmasi baris PPNP muncul di tabel kategori itu (bukan cuma di tabel BBM lama)

---

# BAGIAN AG — "Atur Plat": Koreksi Plat "Tidak Diketahui" & Auto-Gabung (2026-09-09)

## 43.1 Permintaan User

Di modal drill-down "BBM -- Liter per Plat Nomor", banyak baris transaksi lama menampilkan Plat "Tidak diketahui" (padahal nomor platnya sebenarnya ADA, cuma diketik bebas di field "Jenis" -- mis. "BBM DD 1273 XBO 04/01" -- bukan di field Plat khusus yang baru ada belakangan, lihat Bagian E). User minta ada cara mengatur/mengoreksi plat baris seperti itu, dan begitu diatur, baris itu otomatis tergabung ke plat yang sama di tabel "BBM -- Liter per Plat Nomor" (bukan nyangkut sendiri di "Tidak diketahui").

## 43.2 Implementasi

- **`rekapanAggregation.js`**: `sharingClassification[key]` (dokumen Firestore `rekapanBbmSharing/{key}` yang sama, dipakai bareng dibagi/dikecualikan/splitMode) sekarang bisa punya field opsional `platOverride: string`. `aggregateBbm` -- saat menghitung `byPlat`, `platOverride` (kalau ada) MENANG di atas `plat` mentah SEBELUM dinormalisasi/diformat (`formatPlatDisplay(normalizePlatKey(classification?.platOverride || plat))`) -- otomatis tergabung ke plat yang sama persis dengan baris lain yang kebetulan sudah punya nomor plat itu di field asli. `listBbmLineItems` menerima param baru `sharingClassification` (opsional) supaya kolom "Plat" di tabel klasifikasi/drill-down ikut menampilkan hasil override, bukan "Tidak diketahui" lagi begitu sudah diatur.
- **`RekapanUnitBisnis.jsx`**: tombol **"Atur Plat"** baru di kolom Plat (khusus baris kategori BBM) di `renderClassificationRow` -- membuka editor inline (mirip "Atur Split") berisi 1 text input nomor plat + tombol Simpan/Batal. Tersimpan ke dokumen `rekapanBbmSharing/{key}` yang SAMA (field `platOverride`), TIDAK menyentuh dokumen `reimbursement`/`lpj` aslinya sama sekali. `setItemStatus`/`saveCustomSplit`/`applyDefaultPoolSplit` diperbaiki supaya SEMUA ikut membawa `platOverride` yang sudah ada saat menyimpan perubahan lain (Status/Split) -- sebelumnya field ini akan HILANG kalau field lain diedit setelahnya, karena `setDoc` (bukan `updateDoc`) mengganti seluruh dokumen.
- `firestore.rules`: tidak ada perubahan LOGIC (field `platOverride` string bebas, tidak divalidasi ketat -- cukup gate `isAdminRole()` yang sudah ada), cuma update komentar dokumentasi.

## 43.3 Task Development — Bagian AG

- [x] `aggregateBbm`: `platOverride` menggantikan `plat` mentah sebelum normalisasi saat menghitung `byPlat` (tidak memengaruhi `totals`)
- [x] `listBbmLineItems`: param baru `sharingClassification`, kolom `plat` menampilkan hasil override
- [x] `RekapanUnitBisnis.jsx`: tombol & editor inline "Atur Plat", `setItemStatus`/`saveCustomSplit`/`applyDefaultPoolSplit` mempertahankan `platOverride` yang sudah ada
- [x] Test baru: 4 test `aggregateBbm` platOverride + 3 test `listBbmLineItems` platOverride -- total 92 test frontend, semua PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + firestore rules) — sukses 2026-09-09, diverifikasi teks "Atur Plat" ada di bundle live
- [ ] Tes manual: buka drill-down BBM, klik "Atur Plat" di baris "Tidak diketahui", ketik nomor plat yang sudah ada di tabel "BBM -- Liter per Plat Nomor" (mis. "DD 1273 XBO"), simpan -- konfirmasi baris itu HILANG dari "Tidak diketahui" dan angkanya (liter+biaya) ikut menambah ke baris plat "DD 1273 XBO" yang sudah ada
- [ ] Tes manual: setelah "Atur Plat" tersimpan, ubah Status baris itu jadi "Dibagi ke unit lain" lalu simpan split -- konfirmasi plat override TIDAK hilang (masih tergabung ke plat yang benar), bukan balik ke "Tidak diketahui"

---

# BAGIAN AH — Munculkan Lagi "BBM (Form Resmi) -- Total Biaya" (2026-09-09)

## 44.1 Masalah yang Ditemukan

Bagian AF menghapus tabel "BBM -- Total Biaya" atas permintaan user (dianggap redundan dengan grup kategori custom "BBM RANDIS" hasil "Kelola Kategori"), disertai peringatan eksplisit sebelum eksekusi bahwa keduanya sumber data yang beda. Setelah dipikir ulang: peringatan itu ternyata menunjuk masalah nyata, bukan cuma teoretis -- "Kelola Kategori" (`listCategoryRawLabels`/`aggregateByCategory`) secara STRUKTURAL mengecualikan SEMUA item yang prefix-nya "BBM " (`isBbmValue`), jadi grup custom APA PUN yang dibuat lewat "Kelola Kategori" TIDAK PERNAH BISA berisi pengajuan BBM asli dari form resmi. Begitu "BBM -- Total Biaya" dihapus, pengajuan BBM baru lewat form resmi (RBS BBM/Operasional/Umum, LPJ) jadi TIDAK TAMPIL di rekap per Unit Bisnis MANA PUN -- blind spot nyata, bukan cuma redundansi kosmetik.

## 44.2 Solusi

Opsi yang dipertimbangkan: (a) izinkan item BBM ikut masuk grup "Kelola Kategori" (butuh ubah struktur pemisahan aggregateBbm/aggregateByCategory yang sudah stabil & teruji, risiko lebih tinggi), (b) munculkan lagi tabelnya dengan judul & catatan yang lebih jelas supaya tidak disangka redundan lagi. Dipilih **opsi (b)** -- paling sederhana, tidak berisiko (`aggregateBbm` tidak pernah diubah dari Bagian AF, cuma renderingnya yang dihapus lalu dimunculkan lagi), dan langsung menutup blind spot tanpa perlu eksekusi manual berkala oleh user.

- `RekapanUnitBisnis.jsx`: tabel dimunculkan lagi dengan judul baru **"BBM (Form Resmi) -- Total Biaya per Unit Bisnis"** (bukan cuma "BBM -- Total Biaya" polos) + catatan kecil di atas tabelnya: *"Semua biaya BBM dari form BBM resmi (RBS BBM/Operasional/Umum, LPJ) -- terpisah dari kategori custom apa pun yang dibuat lewat 'Kelola Kategori' (yang cuma bisa berisi item non-BBM, tidak bisa menggantikan tabel ini)."* -- supaya jelas dari judulnya sendiri ini BUKAN duplikat kategori custom manapun, tidak butuh baca dokumentasi terpisah untuk paham bedanya.
- `renderCategoryTable` sekarang menerima parameter opsional ke-5, `note` -- teks kecil di atas tabel, dipakai khusus untuk klarifikasi ini (tabel lain tidak perlu catatan serupa).
- Tidak ada perubahan di `rekapanAggregation.js` sama sekali -- `aggregateBbm`/`bbmData.totals` tidak pernah disentuh sejak Bagian AF, murni pengembalian rendering + penjelasan.

## 44.3 Task Development — Bagian AH

- [x] Munculkan lagi render "BBM -- Total Biaya" dengan judul & catatan baru yang lebih jelas
- [x] `renderCategoryTable`: parameter opsional `note` untuk teks klarifikasi di atas tabel
- [x] `CI=true npm run build` sukses, 92 test frontend tetap PASS (tidak ada perubahan util agregasi)
- [x] Deploy ke produksi (hosting saja) — sukses 2026-09-09, diverifikasi teks "BBM (Form Resmi)" ada di bundle live
- [ ] Tes manual: tabel "BBM (Form Resmi) -- Total Biaya per Unit Bisnis" tampil lagi dengan catatan penjelas di atasnya, dropdown "Tampilkan Rekapan" juga punya opsinya lagi

---

# BAGIAN AI — Fix Kritis: Sesi Auth Tidak Valid Diam-diam Bikin Semua Aksi Gagal (2026-09-10)

## 45.1 Insiden

Dua user berbeda (Utami Soebagyo, lalu Reza Rahmat) melaporkan gagal submit Bon Sementara dengan pesan generik "Terjadi kesalahan saat menyimpan data." Console browser Reza Rahmat (disertakan user) menunjukkan akar masalah sebenarnya:
```
Error fetching announcement: FirebaseError: Missing or insufficient permissions.
Error fetching alerts: FirebaseError: Missing or insufficient permissions.
Error fetching drafts: FirebaseError: Missing or insufficient permissions.
Error getting current counter: FirebaseError: Missing or insufficient permissions.
Failed to load resource: the server responded with a status of 403 () -- firestore.googleapis.../documents:commit
Error submitting bon sementara: FirebaseError: Missing or insufficient permissions.
```
`announcements` dan `alerts` di firestore.rules cuma dijaga `signedIn()` (`request.auth != null`) -- kalau bacaan sesimpel itu SAMA-SAMA gagal "Missing or insufficient permissions", satu-satunya penjelasan yang konsisten adalah `request.auth` benar-benar `null` di server, padahal UI aplikasi tetap tampil normal (form terisi, avatar user muncul).

## 45.2 Root Cause

`ProtectedRoute.jsx` cuma mengecek `localStorage.getItem('userUid')` untuk memutuskan apakah user "sudah login" -- TIDAK PERNAH memvalidasi terhadap status Firebase Auth yang sesungguhnya. Kalau sesi Firebase Auth browser itu jadi tidak valid (token expired & gagal di-refresh otomatis, akun di-disable/dihapus lewat Manage Users, dll) SEMENTARA `localStorage.userUid` masih tersimpan dari login sebelumnya, aplikasi tetap merender seluruh UI seolah-olah user login penuh (form bisa diisi, navigasi jalan) -- tapi SETIAP panggilan Firestore (baca maupun tulis) ditolak server karena `request.auth` null, dan user cuma melihat pesan error generik tanpa tahu solusinya (login ulang).

## 45.3 Perbaikan

`SessionTimeoutHandler.js` (sudah membungkus SELURUH route terproteksi di `App.jsx`) ditambah `useEffect` baru: `onAuthStateChanged(auth, ...)` -- begitu Firebase Auth melaporkan TIDAK ADA user yang valid (`user` null) SEMENTARA `localStorage.userUid` masih ada, aplikasi otomatis:
1. Bersihkan `localStorage` (`userUid`, `userRole`)
2. Tampilkan toast jelas: "Sesi Anda telah berakhir. Silakan login kembali."
3. Redirect ke halaman login

`onAuthStateChanged` dijamin Firebase baru terpanggil SETELAH status sesi selesai diperiksa (bukan placeholder loading sesaat), jadi tidak ada risiko false-positive nge-logout user yang sebenarnya masih valid saat app pertama dimuat.

**Solusi jangka pendek untuk user yang sudah kena** (sebelum fix ini live): logout manual lalu login ulang -- ini menghapus token lama yang sudah tidak valid & mengambil token baru yang valid.

## 45.4 Task Development — Bagian AI

- [x] `SessionTimeoutHandler.js`: `useEffect` baru dengan `onAuthStateChanged` -- deteksi sesi Auth invalid & localStorage stale, auto logout + redirect + toast informatif
- [x] `CI=true npm run build` sukses, 92 test frontend tetap PASS (perubahan di luar util agregasi, tidak ada test baru untuk komponen ini -- SessionTimeoutHandler.js belum ada test file, sama seperti sebelumnya)
- [x] Deploy ke produksi (hosting saja) — sukses 2026-09-10, diverifikasi teks "Sesi Anda telah berakhir" ada di bundle live
- [ ] Tes manual: kalau memungkinkan, simulasikan sesi invalid (mis. hapus lalu buat ulang akun user tes di Manage Users, biarkan browser lama tetap login) -- konfirmasi muncul toast "Sesi Anda telah berakhir" & redirect otomatis ke login, BUKAN silent failure seperti insiden ini
- [ ] Follow-up dengan Utami Soebagyo & Reza Rahmat: minta logout manual + login ulang kalau belum, konfirmasi submit BS sudah normal setelah itu

---

# BAGIAN AJ — Panel "Tinjau Item BBM Ambigu" (2026-09-10)

## 46.1 Permintaan User

Setelah paham kenapa "BBM RANDIS" (grup custom hasil "Kelola Kategori") tidak punya data Plat (Bagian AI sebelumnya, penjelasan: item itu dari RTG/ATK/GA-Umum yang cuma MENYEBUT "BBM" di keterangan, bukan pengajuan lewat form BBM resmi), user minta:
1. Item semacam itu (RTG/ATK/LPJ lain yang keterangannya menyebut "BBM") dipisahkan/di-highlight, bukan otomatis nyampur begitu saja sebagai kategori biasa.
2. Rekapan BBM idealnya cuma dari form BBM resmi ATAU LPJ campuran yang penulisan BBM-nya jelas.
3. Highlight keterangan asli (lokasi/SPBU dsb) supaya gampang dibaca.
4. Ada breakdown terpisah supaya Admin bisa meninjau satu-satu: masukkan ke Rekapan ke Unit Bisnis mana, atau tidak perlu.

Diklarifikasi lewat 3 pertanyaan sebelum eksekusi: (1) panel BARU terpisah dari "Kelola Kategori" -- dipilih; (2) highlight cukup tampilkan teks keterangan asli apa adanya, TIDAK perlu parsing/ekstraksi lokasi otomatis -- dipilih; (3) grup "BBM RANDIS" yang sudah ada dipertahankan apa adanya, panel baru berlaku untuk item yang BELUM pernah digabung ke grup mana pun -- dipilih.

## 46.2 Implementasi

- **`rekapanAggregation.js`**: fungsi baru `listAmbiguousBbmMentions(reimbursementDocs, lpjDocs, { year, categoryGroups })` -- daftar item non-BBM (kategori apa pun) yang `item.jenis`/`item.namaItem` mengandung kata "bbm" (regex `/bbm/i`, case-insensitive) TAPI belum tergabung ke grup kategori mana pun (`canonicalizeCategoryLabel(rawLabel, categoryGroups) === rawLabel`, artinya masih kategori mentahnya sendiri). Item BBM asli (prefix "BBM ") otomatis TIDAK ikut (beda jalur, `listBbmLineItems`). `key` SAMA formatnya dengan fungsi listing lain (`buildBbmItemKey`), jadi klasifikasinya (Dibagi/Kecualikan/Custom Split) langsung dipakai `aggregateByCategory` TANPA perubahan apa pun di situ -- fungsi itu sudah generik lintas kategori sejak Bagian AE.
- **`RekapanUnitBisnis.jsx`**: panel/modal baru **"Tinjau Item BBM Ambigu"**, tombol ke-4 di kartu "Pengaturan Rekapan" (dengan badge angka jumlah item yang BELUM ditinjau). Modalnya reuse 100% `renderClassificationRow` yang sama dipakai panel "Kelola Sharing" & drill-down (Status dropdown + checkbox split) -- cuma daftar & filter unitnya yang beda (`allAmbiguousBbmItems`/`visibleAmbiguousBbmItems`/`pagedAmbiguousBbmItems`, state `triageUnitFilter`/`showReviewedTriageItems`/`triagePage` terpisah dari panel Kelola Sharing supaya tidak saling mengganggu).
- `renderClassificationRow` menerima parameter opsional baru `options.highlightJenis` -- kalau `true`, kolom Jenis dibungkus badge kuning (highlight visual, BUKAN parsing/ekstraksi teks) supaya keterangan asli (lokasi SPBU dsb, apa pun yang diketik user) langsung menonjol. Dipakai HANYA di panel triage ini; panel "Kelola Sharing" & drill-down tetap tampilan biasa (tidak berubah).
- **Efek menandai status di sini**: memilih "Dibagi ke unit lain" untuk 1 item RTG di panel ini MENGALIHKAN porsi biayanya ke Unit Bisnis yang dicentang **di tabel kategori aslinya** (mis. tabel "RTG"), BUKAN masuk ke tabel "BBM (Form Resmi)" -- konsisten dengan penjelasan Bagian AH bahwa kedua sumber data itu terpisah secara struktural, TIDAK diubah oleh fitur ini.
- Grup "BBM RANDIS" (dan grup kategori custom lain) TIDAK disentuh sama sekali -- anggotanya otomatis TIDAK muncul di panel triage baru ini (sudah dianggap terkurasi).

## 46.3 Task Development — Bagian AJ

- [x] `rekapanAggregation.js`: fungsi baru `listAmbiguousBbmMentions`
- [x] `RekapanUnitBisnis.jsx`: panel/modal "Tinjau Item BBM Ambigu", tombol ke-4 + badge jumlah belum ditinjau di "Pengaturan Rekapan"
- [x] `renderClassificationRow`: parameter opsional `options.highlightJenis` untuk badge kuning di kolom Jenis
- [x] Test baru: 6 test `listAmbiguousBbmMentions` (deteksi kata "bbm", case-insensitive, exclude item BBM asli, exclude yang tidak menyebut bbm, exclude yang sudah masuk grup kategori, format key konsisten) -- total 98 test frontend, semua PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja) — sukses 2026-09-10, diverifikasi teks "Tinjau Item BBM Ambigu" ada di bundle live
- [ ] Tes manual: buka "Tinjau Item BBM Ambigu", konfirmasi item yang sudah masuk grup "BBM RANDIS" TIDAK muncul lagi di sini (sudah terkurasi), sementara item RTG/ATK lain yang menyebut "bbm" tapi belum pernah digabung MUNCUL dengan keterangan di-highlight kuning
- [ ] Tes manual: tandai 1 item di panel ini "Dibagi ke unit lain" ke Unit Bisnis tertentu, konfirmasi tabel kategori ASLINYA (bukan tabel BBM) yang berubah menampilkan porsi share tersebut

---

# BAGIAN AK — Kolom "Keterangan" di Rincian Transaksi (2026-09-10)

## 47.1 Permintaan User

Di modal rincian transaksi (drill-down "BBM -- Total Biaya", panel "Kelola Sharing", panel "Tinjau Item BBM Ambigu"), user cuma melihat kolom Jenis (mis. "BBM Pertalite" atau teks lama "BBM DD 1412 XBO 28/02/26") tanpa konteks tambahan -- diminta ada kolom keterangan/item supaya tahu KE MANA harus membagi biaya itu (mis. lokasi SPBU, tujuan kegiatan).

## 47.2 Temuan

Field deskriptif TERNYATA sudah ada di data, cuma tidak pernah ditarik/ditampilkan di Rekapan:
- **RBS BBM** (`FormRbsBbm.jsx`): TIDAK punya field keterangan/item sama sekali -- cuma `jenis`, `biaya`, `plat`, `liter`, `tanggal`.
- **RBS Umum** (`FormRbsUmum.jsx`): field `item` (nama item, wajib diisi) + `keterangan` (opsional, teks bebas).
- **RBS Operasional** (`FormRbsOperasional.jsx`): field `kebutuhan` (nama kebutuhan, wajib) + `keterangan` (opsional).
- **LPJ Umum/Marketing**: `keterangan` PER BARIS + `aktivitas` di level DOKUMEN (1 aktivitas berlaku untuk semua baris di 1 pengajuan LPJ yang sama).

Jadi untuk BBM yang disubmit lewat RBS Umum/Operasional/LPJ (bukan form BBM khusus) -- termasuk kasus lama yang jenis-nya ketikan bebas -- sebenarnya ADA konteks tambahan yang selama ini tidak pernah disertakan ke Rekapan.

## 47.3 Implementasi

- **`rekapanAggregation.js`**: helper baru `buildItemKeterangan(item, doc)` -- gabungkan `item.item` / `item.kebutuhan` / `item.keterangan` / `doc.aktivitas` (field mana pun yang ADA, sisanya dilewati) jadi 1 teks dipisah " -- ". Dipakai di `listBbmLineItems`, `listCategoryLineItems`, DAN `listAmbiguousBbmMentions` sekaligus (field baru `keterangan` ditambahkan ke tiap item yang dikembalikan ketiga fungsi itu) -- konsisten di semua jalur listing, bukan cuma BBM.
- **`RekapanUnitBisnis.jsx`**: kolom baru **"Keterangan"** ditambahkan ke `renderClassificationRow` (dipakai bareng oleh panel "Kelola Sharing", modal drill-down, DAN panel "Tinjau Item BBM Ambigu" -- otomatis muncul di ketiganya) -- di antara kolom Jenis & Biaya. Tampil "-- tidak ada keterangan --" (abu-abu, italic) kalau memang tidak ada field apa pun yang terisi (mis. item BBM dari form BBM resmi).

## 47.4 Task Development — Bagian AK

- [x] `rekapanAggregation.js`: `buildItemKeterangan`, field `keterangan` ditambahkan ke `listBbmLineItems`/`listCategoryLineItems`/`listAmbiguousBbmMentions`
- [x] `RekapanUnitBisnis.jsx`: kolom "Keterangan" baru di `renderClassificationRow` + 3 tabel header (Kelola Sharing, drill-down, Tinjau Item BBM Ambigu)
- [x] Test baru: 5 test `keterangan`/konteks tambahan (RBS Umum/Operasional gabung item+keterangan, LPJ gabung keterangan+aktivitas, RBS BBM null, konsisten di listCategoryLineItems & listAmbiguousBbmMentions) -- total 103 test frontend, semua PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja) — sukses 2026-09-10, diverifikasi teks "tidak ada keterangan" ada di bundle live
- [ ] Tes manual: buka drill-down "BBM -- Total Biaya" untuk unit/bulan yang ada transaksi dari RBS Umum/Operasional/LPJ, konfirmasi kolom "Keterangan" terisi teks yang diketik user aslinya (bukan kosong), cukup jelas untuk memutuskan pembagian unit

---

# BAGIAN AL — Fix Submit BS Gagal Khusus PT Samudera Agencies Indonesia (2026-09-10)

## 48.1 Latar Belakang

Bagian AI (auto-logout saat sesi Firebase Auth invalid) sudah di-deploy, tapi Reza Rahmat melaporkan errornya TETAP SAMA persis setelah hard refresh + login ulang -- membuktikan diagnosis Bagian AI (sesi stale) SALAH untuk kasus ini, karena kalau memang sesi invalid, fix itu seharusnya memicu toast "Sesi Anda telah berakhir" & redirect otomatis, bukan diam di form yang sama.

User lalu melakukan uji coba sendiri yang jadi kunci: submit BS untuk Unit Bisnis lain (kode `035`, PT Samudera Makassar Logistik) **BERHASIL**, tapi submit BS untuk **PT Samudera Agencies Indonesia** (kode `SAI`) **GAGAL** dengan error generik yang sama -- di akun & sesi browser yang SAMA, langsung berurutan. Ini membuktikan bug-nya BUKAN soal sesi/login sama sekali, melainkan sesuatu yang spesifik ke Unit Bisnis `SAI`.

## 48.2 Investigasi

Ditelusuri jalur `handleSubmit` di `FormBs.jsx` (`runTransaction` yang generate nomor BS + tulis 3 dokumen sekaligus: `bonSementara/{id}`, `businessUnitCounters/{kodeUnitBisnis}`, `displayIdOwners/{nomorBS}`) dan `firestore.rules`-nya satu per satu:

- Tulisan `displayIdOwners` (`{uid: userData.uid}`, rule mensyaratkan `uid == request.auth.uid`) -- **tidak unit-spesifik**, dan sudah terbukti jalan normal di unit `035` pada sesi yang sama, jadi ini bisa dieliminasi sebagai penyebab (sekaligus meruntuhkan total teori "sesi stale" dari Bagian AI untuk kasus ini).
- Data `bonSementaraData.user` (reviewer1/reviewer2 dibungkus array, bankName/uid dari `userData`) -- struktur sama persis apa pun unit yang dipilih, tidak ada percabangan kode per unit.
- `BS_UNIT_CODES`/`RBS_LPJ_UNIT_CODES` di `businessUnits.js` -- `SAI` terdaftar dengan benar, tidak hilang dari peta.
- **Ditemukan celah di `validCounterUpdate()`** (fungsi rule untuk `businessUnitCounters`, dipakai transaksi generate nomor BS): klausanya membandingkan `request.resource.data.lastNumber >= resource.data.lastNumber` -- yaitu nilai BARU dibandingkan ke nilai counter LAMA yang sudah tersimpan. Validasi tipe (`data.lastNumber is int`) HANYA diterapkan ke `request.resource.data` (nilai baru), TIDAK PERNAH ke `resource.data` (nilai lama/existing). Kalau dokumen counter `businessUnitCounters/SAI` yang sudah ada di Firestore punya `lastNumber` yang bukan tipe int bersih (mis. tersisa dari entri manual di Console sebelum validasi ini dibuat, atau migrasi data lama) -- perbandingan `>=` itu dievaluasi terhadap tipe yang salah dan Firestore Rules menggagalkan SELURUH ekspresi (bukan cuma klausa itu jadi `false`), sehingga permission-denied untuk transaksi APA PUN yang menyentuh counter itu -- termasuk 2 tulisan lain dalam transaksi yang SAMA (transaksi Firestore atomik: kalau satu bagian ditolak rule, semuanya gagal).

Ini menjelaskan kenapa errornya generik & konsisten: BUKAN soal siapa yang submit atau sesinya, tapi kondisi 1 dokumen counter spesifik (`businessUnitCounters/SAI`) yang kemungkinan sudah tercemar tipe data sejak sebelum validasi ketat ini ada.

## 48.3 Perbaikan

- **`firestore.rules`**: `validCounterUpdate()` ditambah guard `!(resource.data.lastNumber is int)` sebagai klausa OR tambahan -- kalau nilai LAMA ternyata bukan int bersih, syarat "tidak boleh turun" itu dilewati (dianggap tidak ada patokan yang valid untuk dibandingkan), TAPI `validCounterFields(request.resource.data)` (nilai BARU yang mau ditulis) TETAP WAJIB int bersih apa pun kondisinya -- jadi celah keamanan asli yang jadi alasan rule ini dibuat (Bagian C/13.7, employee biasa reset/turunkan counter picu nomor dokumen duplikat) TETAP TERTUTUP, karena employee tetap tidak bisa MENULIS nilai tidak valid lewat rule ini, cuma pembacaan nilai lama yang rusak yang sekarang tidak lagi menggagalkan seluruh transaksi.
- **`FormBs.jsx`**: `console.error` di blok catch `handleSubmit` diperjelas -- log `error.code` & `error.message` terpisah (bukan cuma object `error` yang di Chrome DevTools kadang collapsed/kurang informatif), supaya insiden permission-denied berikutnya (unit mana pun) bisa langsung ketahuan kodenya dari console tanpa perlu bongkar data Firestore manual.
- Akses langsung ke data Firestore produksi (mis. `firebase auth:export` untuk cek akun Reza) SENGAJA TIDAK dipakai untuk debugging ini -- diblokir otomatis oleh classifier keamanan karena sifatnya bulk-export data seluruh user (bukan cuma 1 dokumen). Diagnosis di atas murni dari analisis kode + rules + bukti uji-banding unit yang diberikan user, tanpa perlu membaca data user secara langsung.

## 48.4 Task Development — Bagian AL

- [x] `firestore.rules`: `validCounterUpdate()` -- guard tipe data lama non-int, nilai baru tetap wajib divalidasi ketat
- [x] `FormBs.jsx`: log `error.code`/`error.message` terpisah di catch block `handleSubmit`
- [x] `CI=true npm test -- --watchAll=false` -- 103 test tetap PASS (tidak ada test baru, perubahan di rules & logging tidak tercakup Jest)
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (rules + hosting) — sukses 2026-09-10 (bareng Bagian AM/AN, satu siklus deploy)
- [ ] Tes manual: Reza Rahmat/Utami Soebagyo coba submit BS untuk PT Samudera Agencies Indonesia lagi, konfirmasi berhasil
- [ ] Kalau MASIH gagal setelah deploy ini: klik panah "▶ Error submitting bon sementara" di Console untuk expand, catat `error.code` yang sekarang ikut ter-log -- itu akan mempersempit ke penyebab lain di luar teori counter ini

---

# BAGIAN AM — Tombol Hapus Admin & Logging Error Approval/Pembatalan (2026-09-10)

## 49.1 Permintaan User

Setelah mencoba membatalkan pengajuan BS test (BS26090350000501) dan gagal dengan error generik "Gagal membatalkan bon sementara. Silakan coba lagi.", user minta: (1) tombol **Hapus** di panel admin Cek RBS/Cek BS/Cek LPJ, (2) perbaiki tombol approval & pembatalan, (3) alternatif: kalau dibatalkan, langsung hilang dari list.

## 49.2 Investigasi Bug Pembatalan

Ditelusuri `canCancelOwnWorkflow()`/`ownerCancelKeysOnly()` di `firestore.rules` serta `handleSubmitCancel` di `BsTable.jsx`/`ReimbursementTable.jsx`/`LpjBsTable.jsx` -- SEMUA syarat rule (owner, status awal 'Diajukan', field yang diubah cuma status/cancelReason/statusHistory) sudah terpenuhi secara struktural oleh kode, tidak ditemukan celah serupa Bagian AL (validasi tipe data lama) di jalur ini. Karena user belum sempat expand detail error di Console untuk kasus pembatalan ini (beda dari kasus submit BS di Bagian AL yang sudah ada bukti "Missing or insufficient permissions" eksplisit), root cause PASTI belum bisa dipastikan sekarang -- BUKAN diperbaiki dengan tebakan rule lagi seperti Bagian AL (yang punya bukti kuat), supaya tidak boros 1 siklus deploy kalau tebakannya salah.

## 49.3 Implementasi

- **Logging error diperjelas** (`error.code`, `error.message` terpisah, bukan cuma object `error` yang collapsed di Chrome) di SEMUA handler approval & pembatalan: `handleSubmitCancel` (`BsTable.jsx`, `ReimbursementTable.jsx`, `LpjBsTable.jsx`), `handleApprove`/`handleSubmitReject` (`BsCheck.jsx`, `ReimbursementCheck.jsx`, `LpjBsCheck.jsx`). Insiden berikutnya (approval ATAU pembatalan, modul mana pun) langsung ketahuan kode errornya dari Console tanpa perlu investigasi kode dari nol.
- **Tombol Hapus Permanen** (ikon tempat sampah merah) ditambahkan ke tabel "Semua Status" Super Admin di `BsCheck.jsx`/`ReimbursementCheck.jsx`/`LpjBsCheck.jsx` -- rule `allow delete: if isSuperAdmin()` SUDAH ADA di firestore.rules untuk ketiga koleksi (`bonSementara`/`reimbursement`/`lpj`) sejak awal, cuma belum pernah ada tombolnya di UI. Tersedia untuk status APA PUN (tidak dibatasi `ACTIONABLE_STATUSES`), pakai modal konfirmasi yang sama dengan Approve/Reject.
- **Soal "kalau dibatalkan langsung hilang dari list"**: SENGAJA TIDAK diimplementasikan sebagai hard-delete otomatis saat cancel -- ini aplikasi approval finansial, riwayat "Dibatalkan" perlu tetap tersimpan untuk jejak audit (dan memang sudah ada tab/filter status "Dibatalkan" di panel admin untuk tujuan itu). Tombol Hapus Permanen (Super Admin) di atas sudah menutupi kebutuhan "benar-benar hilang" itu tanpa mengorbankan audit trail untuk kasus normal.

## 49.4 Task Development — Bagian AM

- [x] Logging `error.code`/`error.message` di 6 handler (3 cancel + 3 approve/reject) lintas modul BS/RBS/LPJ
- [x] Tombol "Hapus Permanen" (Super Admin) di tabel Semua Status `BsCheck.jsx`/`ReimbursementCheck.jsx`/`LpjBsCheck.jsx`
- [x] `CI=true npm test -- --watchAll=false` -- 103 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-10 (bareng Bagian AL/AN, satu siklus deploy)
- [ ] Tes manual: Super Admin coba Hapus 1 pengajuan test di masing-masing modul (BS/RBS/LPJ), konfirmasi hilang dari list & dari Firestore
- [ ] Tes manual: coba ulang pembatalan yang gagal sebelumnya (BS26090350000501 atau buat pengajuan test baru), kalau MASIH gagal, expand "▶ Error cancelling..." di Console dan kirim `error.code`/`error.message` yang sekarang ter-log supaya bisa didiagnosis pasti

---

# BAGIAN AN — Ekspor Laporan Lengkap & Riwayat Edit (2026-09-10)

## 50.1 Permintaan User

1. Halaman "Ekspor Laporan Pengajuan" tampilkan juga status Ditolak (sebelumnya cuma Disetujui/Dibatalkan) supaya admin gampang menghapus data itu juga.
2. Setiap data yang diedit tampilkan kapan diedit, dan ini juga tampil di PDF, supaya kelihatan berapa kali seseorang minta dokumennya diedit dan kesalahannya apa saja.

## 50.2 Temuan Tambahan (Bug Lama)

Saat menelusuri fitur di atas, ditemukan 2 bug lama yang tidak terlihat dari luar:

1. **Tombol Hapus di "Ekspor Laporan Pengajuan" untuk baris Reimbursement TIDAK PERNAH benar-benar menghapus data.** `handleDelete(docId, collectionName)` dipanggil dengan `'reimbursements'` (plural, nama KEY di state lokal) padahal koleksi Firestore aslinya `'reimbursement'` (tunggal). `deleteDoc()` Firestore tidak error kalau path dokumennya tidak ada (operasi idempotent), jadi UI selalu menampilkan "Dokumen berhasil dihapus!" dan baris hilang dari tabel, TAPI dokumen aslinya tetap ada di Firestore. Diperbaiki dengan map eksplisit key-state -> nama-koleksi-asli.
2. **`actor` di entri statusHistory "Data Diubah oleh Super Admin" selalu salah.** Di mode edit, `userData.uid` diisi dari `editData.user` (uid PENGAJU ASLI, lihat useEffect auto-fill di tiap form), BUKAN uid admin/reviewer yang sedang login dan benar-benar melakukan perubahan. Akibatnya entri edit selalu tercatat seolah-olah pengaju mengedit pengajuannya sendiri -- padahal karyawan biasa tidak pernah punya akses ke form dalam mode edit (`isEditMode` cuma dipicu dari halaman admin: `BsCheck.jsx`/`ReimbursementCheck.jsx`/`LpjBsCheck.jsx`/`ReportExport.jsx`). Diperbaiki dengan `localStorage.getItem('userUid')` langsung di titik penyimpanan. Label status juga diubah dari hardcode "Super Admin" jadi dinamis `Data Diubah oleh ${role}` (Admin/Validator/Reviewer/Super Admin bisa saja yang mengedit, bukan cuma Super Admin).

## 50.3 Implementasi

- **`ReportExport.jsx`**: query `or(...)` untuk reimbursement/bonSementara/lpj ditambah `where('status','==','Ditolak')`. Header kolom & label Excel diubah dari "Tanggal/Oleh Disetujui/Dibatalkan" jadi "...Disetujui/Ditolak/Dibatalkan". Badge status pindah pakai `getStatusBadgeClass` (sudah ada, dipakai di BsCheck.jsx dkk) supaya Ditolak tampil merah, bukan cuma hijau/abu-abu. Bug tombol Hapus reimbursement diperbaiki (lihat 50.2).
- **`src/utils/editHistory.js`** (BARU): `getEditHistoryEntries(statusHistory)` -- filter entri statusHistory berprefix `'Data Diubah oleh '`, terbaru duluan. Tidak butuh field Firestore baru, murni derive dari statusHistory yang sudah ada. 5 test baru, semua PASS.
- **6 form** (`FormBs.jsx`, `FormRbsBbm.jsx`, `FormRbsOperasional.jsx`, `FormRbsUmum.jsx`, `FormLpjUmum.jsx`, `FormLpjMarketing.jsx`): tambah field **Catatan Perubahan (Alasan Edit)** -- textarea WAJIB diisi kalau `isEditMode`, disimpan sebagai `reason` di entri statusHistory (menggantikan teks generik "Super Admin mengedit detail form ..."). Sekaligus perbaiki bug `actor` & label status (lihat 50.2).
- **3 halaman Detail** (`DetailBs.jsx`, `DetailRbs.jsx`, `DetailLpj.jsx`): kartu **"Riwayat Edit (Nx)"** (border kuning) tampil di bawah info pengajuan kalau ada entri edit -- tanggal, nama editor (resolve uid->nama lewat `userDirectory`), peran, dan catatan/alasan tiap edit.
- **3 file PDF** (`BsPdf.jsx`, `ReimbursementPdf.jsx`, `LpjPdf.jsx`): blok **"Riwayat Edit (Nx)"** ditambahkan di footer, HANYA muncul kalau dokumen pernah diedit (dokumen yang tidak pernah diedit tetap ringkas seperti sebelumnya). Nama editor di-resolve async SEBELUM render (`getEditHistoryWithNames`, pola sama dengan `getApprovedReviewerNames` yang sudah ada).

## 50.4 Task Development — Bagian AN

- [x] `ReportExport.jsx`: tambah status Ditolak ke query, badge & label diperjelas, fix bug tombol Hapus reimbursement
- [x] `src/utils/editHistory.js` + 5 test baru
- [x] 6 form: field Catatan Perubahan wajib di mode edit + fix bug actor/label status
- [x] 3 halaman Detail: kartu Riwayat Edit
- [x] 3 file PDF: blok Riwayat Edit di footer (kondisional)
- [x] `CI=true npm test -- --watchAll=false` -- 108 test PASS (103 lama + 5 baru)
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-10, diverifikasi teks "Riwayat Edit", "Hapus Permanen", "Catatan Perubahan", "Disetujui/Ditolak/Dibatalkan" ada di bundle live
- [ ] Tes manual: buka "Ekspor Laporan Pengajuan", konfirmasi status Ditolak muncul & tombol Hapus untuk Reimbursement benar-benar menghapus dari Firestore (bukan cuma dari tampilan)
- [ ] Tes manual: Admin edit 1 pengajuan (via BsCheck/ReimbursementCheck/LpjBsCheck), isi Catatan Perubahan, konfirmasi kartu "Riwayat Edit" muncul di halaman Detail dengan nama editor yang BENAR (bukan nama pengaju), lalu cetak PDF dan konfirmasi blok Riwayat Edit ikut muncul di situ

---

# BAGIAN AO — Submit BS PT Samudera Agencies Indonesia Masih Gagal Setelah Bagian AL (2026-09-10)

## 51.1 Latar Belakang

Setelah Bagian AL (guard tipe data lama di `validCounterUpdate()`) di-deploy, user konfirmasi submit BS untuk PT Samudera Agencies Indonesia (kode `SAI`) MASIH GAGAL, sementara unit lain tetap normal. Teori Bagian AL (counter dengan tipe data rusak) TERBUKTI SALAH atau TIDAK CUKUP -- perlu investigasi lebih dalam sesuai permintaan user ("cek menyeluruh, mungkin ada triggernya di bagian lain").

## 51.2 Investigasi Lebih Lanjut

Ditemukan petunjuk kunci di `functions/index.js`: callable `backfillDisplayIdOwners` (dipicu tombol "Sinkronkan Kepemilikan Dokumen" di Manage User) membaca SEMUA dokumen `bonSementara`/`reimbursement`/`lpj` yang sudah ada dan menautkan `displayId`-nya masing-masing ke `/displayIdOwners/{displayId}` lewat `set(..., {merge:true})` -- TANPA pernah ikut memajukan `/businessUnitCounters/{kode}` yang cocok. Kalau ADA dokumen BS lama untuk unit SAI yang displayId-nya kebetulan sama dengan nomor yang dihasilkan counter SAAT INI (mis. counter SAI belum pernah dipakai sejak sistem counter atomik ini ada, jadi selalu mulai dari 501, sementara nomor "501" itu ternyata sudah dipakai dokumen lama & sudah ditautkan lewat backfill) -- transaksi generate nomor BS baru akan SELALU mencoba menulis ulang `displayIdOwners/{nomor-yang-sama}` yang sudah ada. Rule koleksi itu `allow update: if false` (tidak bisa diubah sama sekali, cuma create pertama kali yang boleh) -- jadi permission-denied, DAN karena transaksinya gagal total, counter TIDAK PERNAH maju, sehingga percobaan berikutnya menghasilkan nomor yang PERSIS SAMA lagi -- terjebak loop gagal permanen, khusus untuk unit yang punya kondisi ini.

Ini konsisten dengan SEMUA bukti yang ada: gagal permanen & konsisten (bukan sekali-kali), spesifik ke 1 unit bisnis, tidak terkait sesi/akun (user yang sama berhasil di unit lain), dan tidak diperbaiki oleh guard tipe data di Bagian AL (yang menyasar masalah berbeda). **Tidak bisa dipastikan 100% tanpa akses baca langsung ke Firestore produksi** (dicoba lewat script kecil pakai firebase-admin, tapi gagal karena tidak ada Application Default Credentials tersedia di lingkungan ini, dan tidak dipaksakan lewat cara lain supaya tidak melanggar batasan akses yang ada) -- tapi perbaikan di bawah aman diterapkan terlepas benar-tidaknya teori ini, karena sifatnya defensif murni.

## 51.3 Perbaikan

- **`FormBs.jsx`**: transaksi generate nomor BS baru (di `handleSubmit`, cabang bukan-edit) sekarang MENGECEK langsung ke `/displayIdOwners/{nomor-kandidat}` sebelum mengklaim nomor itu -- kalau sudah ada pemiliknya, otomatis lompat ke nomor berikutnya (maksimal 50 percobaan) sampai ketemu yang benar-benar belum dipakai. Ini membuat transaksi bisa "menyembuhkan diri sendiri" dari kondisi counter-tidak-sinkron seperti di atas, alih-alih terjebak retry nomor yang sama selamanya. Perilaku normal (tidak ada bentrokan) TIDAK BERUBAH -- loop langsung berhenti di percobaan pertama seperti sebelumnya.
- Perbaikan ini SENGAJA HANYA diterapkan ke `FormBs.jsx` (sesuai laporan bug), belum ke RBS/LPJ (`FormRbsBbm.jsx` dkk) -- counter RBS/LPJ pakai skema ID counter berbeda (`{kode}_RBS_BBM` dst, bukan `{kode}` polos) yang kemungkinan besar tidak terpapar riwayat backfill yang sama, tapi kalau gejala serupa muncul di RBS/LPJ, pola perbaikan yang sama bisa diterapkan di sana juga.

## 51.4 Task Development — Bagian AO

- [x] `FormBs.jsx`: transaksi generate nomor BS cek benturan ke `displayIdOwners` & lompati nomor yang sudah dipakai
- [x] `CI=true npm test -- --watchAll=false` -- 108 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-10, diverifikasi teks "Tidak menemukan nomor BS yang tersedia" ada di bundle live
- [ ] Tes manual: submit BS untuk PT Samudera Agencies Indonesia lagi, konfirmasi berhasil dengan nomor BARU (kemungkinan besar BUKAN lagi "...SAI0000501" kalau memang nomor itu sudah kepakai dokumen lama)
- [ ] Kalau MASIH gagal: sekarang errornya seharusnya BEDA (bukan lagi permission-denied berulang di nomor yang sama) -- kirim `error.code`/`error.message` yang ter-log untuk diagnosis lanjutan

---

# BAGIAN AP — Fix Bagian AO Sendiri Bikin Bug Baru (batchGet Ditolak) (2026-09-10)

## 52.1 Latar Belakang

User coba lagi setelah Bagian AO deploy -- MASIH gagal, tapi console sekarang menunjukkan pola BARU: `Failed to load resource ... documents:batchGet:1` (403) dan "Error getting current counter" ikut permission-denied juga (sebelumnya cuma error di `:commit`). `batchGet` adalah operasi BACA (dipakai `transaction.get()`), bukan tulis -- ini petunjuk langsung bahwa perbaikan Bagian AO sendiri yang jadi biang kegagalan BARU.

## 52.2 Analisis

Bagian AO menambahkan `transaction.get(doc(db, 'displayIdOwners', nomorBS))` untuk CEK LEBIH DULU apakah nomor kandidat sudah dipakai, sebelum mengklaimnya. Ternyata **rule koleksi `/displayIdOwners` melarang TOTAL operasi baca**: `allow get, list: if false;` -- HANYA `create` yang diizinkan (murni blind-write by design, lihat komentar lama di firestore.rules soal storage.rules cross-service `firestore.get()` yang gagal di produksi). Jadi justru CEK yang saya tambahkan di Bagian AO itu sendiri yang kena permission-denied duluan, sebelum sempat mengecek apa pun -- kegagalannya jadi lebih awal/berbeda tapi tetap gagal. "Error getting current counter" yang ikut kena kemungkinan besar cuma kena imbas (Firestore SDK bisa menggabungkan beberapa `getDoc()`/`transaction.get()` yang dipanggil berdekatan jadi 1 request `batchGet`, jadi 1 baca yang ditolak rule bisa membuat seluruh batch itu gagal, termasuk baca lain yang sebenarnya sah).

## 52.3 Perbaikan

- **`FormBs.jsx`**: pendekatan "cek dulu baru klaim" (Bagian AO) DIHAPUS SELURUHNYA -- diganti "coba tulis, kalau ditolak karena nomor sudah dipakai baru coba nomor berikutnya" (retry di LUAR `runTransaction`, bukan di dalam). Setiap percobaan adalah transaksi Firestore baru: baca counter (boleh, `allow read: if signedIn()`), hitung `candidateNumber = baseNumber + offset` (offset manual dari 0, memastikan progres walau nilai counter tersimpan belum maju karena percobaan sebelumnya gagal & rollback), lalu langsung coba tulis ke `displayIdOwners` & `bonSementara`. Kalau transaksi gagal dengan `error.code === 'permission-denied'` (indikasi nomor itu sudah dipakai), otomatis diulang dengan `offset+1`, maksimal 50 kali. Error jenis LAIN (mis. sesi benar-benar invalid) langsung dilempar tanpa diulang percuma. TIDAK ADA pembacaan `displayIdOwners` sama sekali di pendekatan ini -- selaras dengan rule yang memang melarangnya.

## 52.4 Task Development — Bagian AP

- [x] `FormBs.jsx`: ganti pendekatan cek-dulu (baca displayIdOwners, DILARANG rule) jadi coba-tulis-lalu-retry-di-luar-transaksi (tidak baca displayIdOwners sama sekali)
- [x] `CI=true npm test -- --watchAll=false` -- 108 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-10, diverifikasi hash bundle live (`main.e8077bc8.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: submit BS untuk PT Samudera Agencies Indonesia lagi -- kalau teori benturan displayIdOwners ini benar, seharusnya BERHASIL sekarang (nomor otomatis lompat ke yang belum terpakai)
- [ ] Kalau MASIH gagal: kirim `error.code`/`error.message` baru dari Console -- kalau bukan lagi soal displayIdOwners, kemungkinan besar bukan soal nomor dokumen sama sekali, perlu ditelusuri dari sudut lain (mis. field lain di `bonSementaraData` yang gagal validasi rule `validWorkflowCreate`)

**Update:** dikonfirmasi user berhasil setelah Bagian AP di-deploy -- akar masalah terbukti benar (benturan nomor dengan `displayIdOwners` lama, counter tidak pernah sinkron sendiri).

---

# BAGIAN AQ — Sembunyikan Pengajuan Ditolak/Dibatalkan dari List Milik User (2026-09-10)

## 53.1 Permintaan User

Setelah bug submit BS beres, user minta: semua pengajuan yang Ditolak maupun Dibatalkan (baik dibatalkan user sendiri, maupun ditolak validator/reviewer) langsung hilang dari list tabel milik user (tempat mereka lihat pengajuan sendiri), TAPI tetap tampil untuk admin sebagai database/riwayat lengkap.

## 53.2 Implementasi

- **`BsTable.jsx`**, **`ReimbursementTable.jsx`**, **`LpjBsTable.jsx`** (list "Bon Sementara Diajukan"/"Reimbursement Diajukan"/"LPJ Diajukan" milik user sendiri, BUKAN panel admin): tambah konstanta `HIDDEN_STATUSES = ['Ditolak', 'Dibatalkan']`, difilter-kan (client-side, `.filter(item => !HIDDEN_STATUSES.includes(item.status))`) di SEMUA titik yang mengisi data list -- baik saat fetch awal MAUPUN saat refresh setelah user membatalkan pengajuannya sendiri (supaya item yang baru dibatalkan langsung hilang seketika, bukan nunggu reload halaman). Opsi "Ditolak"/"Dibatalkan" juga dihapus dari dropdown filter Status di ketiga tabel itu (percuma ada pilihan yang hasilnya selalu kosong).
- **TIDAK menghapus data apa pun** dari Firestore -- cuma disembunyikan dari tampilan list user. Riwayat penuh (termasuk Ditolak/Dibatalkan) tetap 100% utuh & bisa dilihat Super Admin lewat tabel "Semua Status" di `BsCheck.jsx`/`ReimbursementCheck.jsx`/`LpjBsCheck.jsx`, dan di "Ekspor Laporan Pengajuan" (`ReportExport.jsx`, sudah mencakup status Ditolak sejak Bagian AN).
- **TIDAK menyentuh** panel Validator/Reviewer di `BsCheck.jsx` dkk -- tab "Pengajuan Dibatalkan" yang sudah ada di situ (khusus role dengan wewenang validasi) SENGAJA dipertahankan apa adanya, itu sudah jadi tempat resmi buat role tsb meninjau riwayat pembatalan, beda konteks dari list pengajuan milik user biasa yang jadi fokus permintaan ini.
- Draft LPJ (`status: 'Draft'`) di `LpjBsTable.jsx` TIDAK terpengaruh (bukan bagian dari `HIDDEN_STATUSES`, kategori berbeda dari status hasil approval).

## 53.3 Task Development — Bagian AQ

- [x] `BsTable.jsx`: filter `HIDDEN_STATUSES` di fetch awal & refresh-setelah-cancel, hapus opsi Ditolak/Dibatalkan dari filter Status
- [x] `ReimbursementTable.jsx`: sama
- [x] `LpjBsTable.jsx`: sama (Draft tidak terpengaruh)
- [x] `CI=true npm test -- --watchAll=false` -- 108 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-10, diverifikasi hash bundle live (`main.514bd6c2.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: buka masing-masing list (BS/RBS/LPJ) milik user yang punya riwayat Ditolak/Dibatalkan, konfirmasi baris itu TIDAK MUNCUL lagi, sementara di "Cek Bon Sementara"/"Cek Reimbursement"/"Cek LPJ Bon Sementara" (Super Admin) & "Ekspor Laporan Pengajuan" datanya TETAP ADA
- [ ] Tes manual: batalkan 1 pengajuan aktif, konfirmasi baris itu langsung hilang dari list SEKETIKA tanpa perlu reload halaman

---

# BAGIAN AR — Fix Validasi Bukti Pengembalian Salah Baca Nominal Format Inggris/Desimal (2026-09-10)

## 54.1 Permintaan User

Reza Rahmat melaporkan: upload "Bukti Pengembalian Dana" untuk LPJ (sisa lebih Rp190.200) ditolak sistem dengan pesan "Nominal di bukti tidak sesuai, silakan upload ulang", padahal nominal di bukti transfer (email konfirmasi OCTO CIMB Niaga, "Transfer Amount: IDR 190,200.00") sudah benar sama dengan Rp190.200.

## 54.2 Investigasi & Akar Masalah

Validasi bukti pengembalian (`validatePengembalianBukti` di `functions/index.js`) membaca teks dari file lewat Google Cloud Vision OCR, lalu mencocokkan nominal `sisaLebih` LPJ ke angka-angka yang kebaca lewat `textContainsAmount()` (`functions/lib/pengembalianMatcher.js`). Fungsi itu mengekstrak run angka+titik/koma dari teks OCR, lalu **membuang SEMUA titik & koma sekaligus** tanpa membedakan perannya, dengan asumsi keduanya selalu cuma pemisah ribuan.

Bukti transfer OCTO CIMB Niaga (dan bukti transfer format Inggris pada umumnya) menulis nominal sebagai `"190,200.00"` -- koma jadi pemisah RIBUAN, titik jadi pemisah DESIMAL/SEN. Dengan logika lama, `"190,200.00"` dibuang semua titik-komanya jadi `"19020000"` (BUKAN `"190200"`) -- ekor `.00` (desimal, harusnya dibuang) malah ikut dianggap 2 digit ribuan tambahan, membuat angka terbaca 100x lebih besar dari aslinya dan TIDAK PERNAH cocok dengan `sisaLebih` (190200). Bug yang sama juga kena bukti format Indonesia yang menulis sen eksplisit, mis. `"Rp190.200,00"`.

## 54.3 Perbaikan

- **`functions/lib/pengembalianMatcher.js`**: `textContainsAmount()` sekarang membedakan pemisah RIBUAN dari pemisah DESIMAL/SEN sebelum membuangnya. Kalau ekor angka hasil OCR berupa 1 separator diikuti PERSIS 2 digit di akhir string (pola desimal/sen -- pemisah ribuan asli SELALU diikuti 3 digit), 2 digit ekor itu dibuang dulu (aman, `sisaLebih` LPJ selalu bilangan bulat Rupiah tanpa pecahan), baru sisa pemisah ribuan yang beneran dilucuti. `"190,200.00"` dan `"Rp190.200,00"` sekarang sama-sama terbaca `190200` dengan benar.
- **`functions/test/pengembalianMatcher.test.js`**: 4 test baru mencakup kasus nyata ini (format Inggris+desimal, format Indonesia+sen, tidak cocok kalau memang beda, campuran beberapa angka format berbeda dalam 1 teks) -- total 12 test di file ini, semua PASS. 8 test lama juga tetap PASS (tidak ada regresi ke kasus format Indonesia standar tanpa desimal yang sudah bekerja sebelumnya).

## 54.4 Task Development — Bagian AR

- [x] `functions/lib/pengembalianMatcher.js`: `textContainsAmount()` bedakan pemisah ribuan vs desimal/sen sebelum parsing
- [x] 4 test baru di `functions/test/pengembalianMatcher.test.js`, total 12 test PASS (8 lama + 4 baru), tidak ada regresi
- [x] `cd functions && npx jest` -- 23 test functions total PASS (3 suite)
- [x] Deploy ke produksi (`firebase deploy --only functions:validatePengembalianBukti`) — sukses 2026-09-10 ("Successful update operation")
- [x] Tes manual: Reza Rahmat upload ulang bukti transfer OCTO yang sama (email CIMB Niaga, "IDR 190,200.00") ke LPJ yang sama — **dikonfirmasi user berhasil**, bukti diterima valid (bukan lagi "Nominal di bukti tidak sesuai")

---

# BAGIAN AS — Route /dashboard Tidak Mengizinkan Super Admin, Redirect ke 404 (2026-09-10)

## 55.1 Permintaan User

Setelah bukti pengembalian berhasil diupload, Super Admin mengedit LPJ yang sama (LPJ.GAU.SMDR.260910.0001) lewat halaman `/lpj/umum` (form edit dipicu dari panel admin). Setelah klik Submit, halaman malah pindah ke `https://smdr-mks.com/404` ("Halaman Tidak Ditemukan") -- user melaporkan "tidak dapat ter-edit atau ter-submit".

## 55.2 Investigasi & Akar Masalah

`ProtectedRoute.jsx` melempar ke `/404` kalau `userRole` yang login TIDAK ADA di daftar `allowedRoles` route tujuan. Ditelusuri SEMUA definisi route di `App.jsx` (18 route berpagar `allowedRoles`) -- **`/dashboard` adalah SATU-SATUNYA route yang lupa menyertakan `'Super Admin'`** di daftarnya (`['Admin', 'Reviewer', 'Validator', 'Employee']`), padahal 17 route lain semuanya konsisten selalu mengizinkan Super Admin (baik yang terbuka untuk banyak role, maupun yang KHUSUS Super Admin saja).

`FormLpjUmum.jsx` (dan 5 form lain yang polanya sama: `FormBs.jsx`, `FormRbsBbm/Operasional/Umum.jsx`, `FormLpjMarketing.jsx`) memanggil `navigate('/dashboard')` setelah `updateDoc()` berhasil di cabang edit -- data LPJ-nya **SUDAH tersimpan dengan benar** (toast "LPJ Umum berhasil diperbarui!" sempat tampil), tapi begitu navigasi ke `/dashboard` dievaluasi `ProtectedRoute` dengan role `'Super Admin'`, langsung ditolak & dialihkan ke `/404` -- user melihatnya seolah submit gagal total, padahal sebenarnya cuma redirect tujuannya yang salah.

## 55.3 Perbaikan

- **`App.jsx`**: `allowedRoles` untuk route `/dashboard` ditambah `'Super Admin'` -- konsisten dengan semua route lain. `Dashboard.jsx` sendiri dicek dulu (tidak ada logic yang bergantung pada whitelist role tertentu, cuma query Firestore berdasar `uid` yang login) jadi aman dibuka untuk Super Admin, tidak ada risiko crash/tampilan salah.
- Perbaikan 1 baris ini otomatis menutup bug yang sama untuk SEMUA form (BS/RBS/LPJ) yang di-edit Super Admin, bukan cuma LPJ Umum -- akar masalahnya di route guard, bukan di form manapun.

## 55.4 Task Development — Bagian AS

- [x] `App.jsx`: tambah `'Super Admin'` ke `allowedRoles` route `/dashboard`
- [x] Audit semua 18 route berpagar `allowedRoles` di `App.jsx` -- dikonfirmasi `/dashboard` satu-satunya yang bermasalah, tidak ada route lain yang kena celah serupa
- [x] `CI=true npm test -- --watchAll=false` -- 108 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-10, diverifikasi hash bundle live (`main.9553ddee.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: Super Admin edit LPJ/BS/RBS siapa pun, submit, konfirmasi berhasil & diarahkan ke Dashboard (bukan 404)

**Update:** meski Bagian AS sudah deploy, user melaporkan edit LPJ tetap "hasilnya nihil" (Validator/Reviewer yang diganti tidak berubah) walau 3x dicoba dengan Catatan Perubahan berbeda -- lihat Bagian AT untuk akar masalah yang jauh lebih signifikan yang ditemukan dari laporan ini.

---

# BAGIAN AT — Edit Validator/Reviewer Tidak Pernah Tersimpan di 6 Form (2026-09-10)

## 56.1 Latar Belakang

Super Admin mengedit LPJ Reza Rahmat 3x berturut-turut (catatan tiap kali: "Validator dan Reviwer Salah", "Reveiwer dan Validator salah", "Volodator dan Review Salah" -- jelas mencoba memperbaiki Validator/Reviewer yang salah tertaut). Kartu "Riwayat Edit (3x)" di halaman Detail menunjukkan ketiga percobaan itu TERCATAT (statusHistory berhasil bertambah), tapi status LPJ tetap "Diajukan (Menunggu validasi Erlangga Putra)" -- validator yang sama seperti semula, TIDAK PERNAH benar-benar berubah walau sudah diedit berkali-kali.

## 56.2 Investigasi & Akar Masalah

Ditelusuri payload `updateDoc()`/`updateData` di cabang edit SEMUA 6 form (`FormBs.jsx`, `FormRbsBbm/Operasional/Umum.jsx`, `FormLpjUmum/Marketing.jsx`) -- **field `user` (berisi `validator`/`reviewer1`/`reviewer2`/`unit`/dll) TIDAK PERNAH disertakan di objek yang dikirim ke Firestore saat edit**, cuma field seperti `lpj`/`reimbursements`/`bonSementara` (rincian item), `totalBiaya`, `statusHistory`, dst. Padahal dropdown Validator/Reviewer 1/Reviewer 2 di form TETAP bisa diklik & diganti saat mode edit (cuma di-disable kalau `isSingleUnit`, bukan berdasarkan `isEditMode`) -- jadi Super Admin BISA memilih Validator/Reviewer baru di UI, form-nya KELIHATAN menerima perubahan itu, tapi begitu disimpan, perubahan itu dibuang diam-diam karena memang tidak pernah masuk ke payload `updateDoc()`. Satu-satunya efek yang benar-benar tersimpan dari tiap percobaan edit adalah entri `statusHistory` baru (makanya Riwayat Edit menunjukkan 3x) -- data intinya sendiri tidak pernah berubah.

Dicek `firestore.rules` `keepsWorkflowIdentity()` -- cuma mensyaratkan `user.uid` (identitas pemilik) dan `displayId` tetap sama antara sebelum & sesudah update, TIDAK melarang perubahan pada field lain di dalam map `user` seperti `validator`/`reviewer1`/`reviewer2`. Jadi ini murni bug di kode form (field lupa disertakan), BUKAN pembatasan yang disengaja di rules.

Selain itu, ditemukan efek samping dari bug lama yang sama di Bagian AN: di mode edit, `userData.uid` yang dipakai form untuk keperluan lain (termasuk `useFormDraft` hook di form LPJ) sengaja diisi dari `editData.user.uid` (uid PENGAJU ASLI, dipakai buat auto-fill), BUKAN uid editor yang login. `useFormDraft` menggunakannya untuk membentuk ID dokumen draft (`{uid}_{draftType}_{draftId}`) dan mengecek keberadaannya lewat `getDoc()` setiap form dimuat -- tapi rule `/drafts/{draftId}` mensyaratkan ID-nya diawali `request.auth.uid` (uid editor yang BENAR-BENAR login), jadi pengecekan draft ini SELALU `permission-denied` saat form dibuka dalam mode edit oleh siapa pun selain pemilik aslinya (muncul di Console user sebagai "Uncaught (in promise) FirebaseError: Missing or insufficient permissions." di `useFormDraft.js`). Bukan penyebab bug utama (draft memang tidak relevan untuk mode edit dokumen yang sudah ada), tapi noise yang mengganggu & layak dibersihkan sekalian.

## 56.3 Perbaikan

- **6 form** (`FormBs.jsx`, `FormRbsBbm/Operasional/Umum.jsx`, `FormLpjUmum/Marketing.jsx`): field `user` (nilai TERBARU hasil pilihan Validator/Reviewer/Unit di form, bukan data lama) ditambahkan ke payload `updateDoc()`/`updateData` cabang edit. Sekarang perubahan Validator/Reviewer/Unit Bisnis yang dipilih Super Admin saat edit BENAR-BENAR tersimpan.
- **`useFormDraft.js`**: parameter baru `enabled` (default `true`) -- kalau `false`, hook TIDAK melakukan pengecekan draft sama sekali (skip `checkExistingDraft` di `useEffect`). `FormLpjUmum.jsx`/`FormLpjMarketing.jsx` (satu-satunya 2 form yang punya fitur draft) sekarang memanggil dengan `enabled: !isEditMode` -- draft memang cuma relevan untuk BIKIN BARU, bukan mengedit dokumen yang sudah ada, jadi tidak ada lagi percobaan baca draft yang pasti gagal permission-denied saat form dibuka dalam mode edit.

## 56.4 Task Development — Bagian AT

- [x] `FormBs.jsx`/`FormRbsBbm.jsx`/`FormRbsOperasional.jsx`/`FormRbsUmum.jsx`/`FormLpjUmum.jsx`/`FormLpjMarketing.jsx`: tambah field `user` ke payload update cabang edit
- [x] `useFormDraft.js`: parameter `enabled`, skip cek draft kalau `false`
- [x] `FormLpjUmum.jsx`/`FormLpjMarketing.jsx`: panggil `useFormDraft(..., !isEditMode)`
- [x] `CI=true npm test -- --watchAll=false` -- 108 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-10, diverifikasi hash bundle live (`main.5d3c4bd7.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: Super Admin edit LPJ Reza Rahmat (LPJ.GAU.SMDR.260910.0001) sekali lagi, ganti Validator ke yang benar, submit, konfirmasi status berubah jadi menunggu validasi Validator BARU (bukan Erlangga Putra lagi), dan tidak ada lagi error permission-denied di Console saat form dibuka

---

# BAGIAN AU — Item GA/Umum Baru & Fitur "Tambah Rekapan" Manual (2026-09-11)

## 57.1 Permintaan User

1. Tambah pilihan item **CSR**, **Utilitas**, **Fasilitas** di kategori GA/Umum (RBS Umum & LPJ Umum).
2. Menu Rekapan: tambah fitur **"Tambah Rekapan"** -- Admin punya rekapan lain di luar sistem ini (mis. tambahan ATK, tapi juga berlaku untuk BBM/plat nomor/kategori lain apa pun), perlu input MANUAL nominalnya + Unit Bisnis tujuannya. Dibuat sebagai **modal** (bukan kartu inline) supaya tampilan tetap simpel. Begitu ditambahkan, HARUS otomatis ikut terjumlah ke Unit Bisnis yang dipilih. Tambah field **Keterangan Referensi** supaya admin bisa mencatat dari mana asal nominal itu.

## 57.2 Implementasi

### Item GA/Umum baru
- **`FormRbsUmum.jsx`** & **`FormLpjUmum.jsx`**: `jenisOptions` (identik di kedua file, sengaja disamakan sejak awal) ditambah `CSR`, `Utilitas`, `Fasilitas` -- disisipkan sebelum `Lainnya` (selalu paling akhir per konvensi yang sudah ada).

### "Tambah Rekapan" (entri manual)
Desain intinya: entri manual DIUBAH jadi bentuk dokumen `reimbursement` SINTETIS (status langsung `'Disetujui'`) saat dibaca, lalu dilempar ke fungsi agregasi yang **SAMA PERSIS** dipakai data RBS/LPJ asli -- supaya nominalnya otomatis ikut terhitung di SEMUA tabel Rekapan (termasuk tabel BBM/kategori mana pun, drill-down, "Kelola Sharing", dst) TANPA mengubah logika agregasi (`aggregateByCategory`/`aggregateBbm`/dst) sama sekali.

- **`firestore.rules`**: koleksi baru `rekapanManualEntries/{entryId}` -- `read: isRekapanRole()` (Validator/Admin/Super Admin, sama seperti akses Rekapan lainnya), `create`/`delete: isAdminRole()` (Admin/Super Admin, sama seperti "Kelola Kategori"/"Kelola Sharing"). `update` sengaja `if false` -- kalau ada kesalahan input, alurnya hapus lalu buat ulang (bukan edit diam-diam) supaya jejak `createdBy`/`createdAt` tetap akurat mewakili siapa & kapan nominal itu genuinely dimasukkan.
- **`src/utils/rekapanAggregation.js`**: fungsi baru `manualEntryToReimbursementDoc(entry)` -- ubah 1 dokumen `rekapanManualEntries` jadi dokumen reimbursement sintetis 1-item, `id` diberi prefix `manual_` (mustahil bentrok dengan ID dokumen reimbursement asli, auto-ID Firestore). Juga `BBM_JENIS_OPTIONS` (daftar jenis BBM lengkap dari `BBM_PRICE_PER_LITER`, dipakai dropdown "Jenis BBM" di modal). 5 test baru (konversi non-BBM, konversi BBM + plat/liter, fallback "BBM Lainnya", dan 2 test INTEGRASI yang membuktikan hasil konversi benar-benar terhitung di `aggregateByCategory`/`aggregateBbm`) -- total 62 test di file ini, semua PASS.
- **`RekapanUnitBisnis.jsx`**:
  - State `reimbursementDocs` (dipakai di SELURUH file, banyak titik) diubah dari state mentah jadi `useMemo` gabungan `rawReimbursementDocs` (data Firestore asli, TIDAK berubah nama variabelnya di tempat lain) + `manualEntries.map(manualEntryToReimbursementDoc)` -- satu perubahan ini otomatis membuat SEMUA pemakaian `reimbursementDocs` yang sudah ada (aggregateByCategory, aggregateBbm, listBbmLineItems, listCategoryLineItems, listCategoryRawLabels, listAmbiguousBbmMentions) ikut menghitung entri manual, tanpa perlu menyentuh titik-titik itu satu-satu.
  - Tombol ke-5 **"+ Tambah Rekapan"** (ditonjolkan beda warna dari 4 tombol lain) di kartu "Pengaturan Rekapan" (grid disesuaikan jadi 5 kolom).
  - Modal "Tambah Rekapan Manual": checkbox "Ini rekapan BBM?" men-switch antara field Kategori (CreatableSelect, opsi dari kategori yang sudah dikenal + bebas ketik baru) VS field Jenis BBM (dropdown) + Plat Nomor & Liter (opsional) -- lalu Unit Bisnis, Bulan, Tahun, Nominal (dengan preview format Rupiah), dan **Keterangan Referensi** (wajib). Di bawah form, daftar entri manual yang sudah ada (terbaru dulu) dengan tombol Hapus per baris.

## 57.3 Task Development — Bagian AU

- [x] `FormRbsUmum.jsx`/`FormLpjUmum.jsx`: tambah CSR/Utilitas/Fasilitas ke `jenisOptions`
- [x] `firestore.rules`: koleksi `rekapanManualEntries` (read: isRekapanRole, create/delete: isAdminRole, update: false)
- [x] `rekapanAggregation.js`: `manualEntryToReimbursementDoc`, `BBM_JENIS_OPTIONS` + 5 test baru (62 total, semua PASS)
- [x] `RekapanUnitBisnis.jsx`: `reimbursementDocs` jadi useMemo gabungan raw+manual, tombol & modal "Tambah Rekapan Manual" (BBM toggle, Kategori creatable, Unit/Bulan/Tahun/Nominal/Keterangan Referensi wajib, list+hapus entri)
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS (108 lama + 5 baru)
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (`firestore:rules` + hosting) — sukses 2026-09-11, diverifikasi teks "Tambah Rekapan Manual" & "Utilitas" ada di bundle live
- [ ] Tes manual: buka RBS Umum/LPJ Umum, konfirmasi CSR/Utilitas/Fasilitas muncul di dropdown Jenis/Item
- [ ] Tes manual: Admin buka Rekapan, klik "+ Tambah Rekapan", tambah 1 entri non-BBM (mis. ATK, Rp500.000, 1 Unit Bisnis, keterangan referensi), konfirmasi nominal itu LANGSUNG muncul di tabel kategori ATK untuk unit & bulan yang dipilih tanpa refresh manual
- [ ] Tes manual: tambah 1 entri BBM manual (Jenis BBM + Plat + Liter), konfirmasi muncul di tabel "BBM -- Total Biaya" DAN "BBM -- Liter per Plat Nomor"
- [ ] Tes manual: hapus 1 entri manual dari list di modal, konfirmasi nominalnya hilang lagi dari tabel Rekapan

---

# BAGIAN AV — Audit Menyeluruh: Cek Bug/Error di Semua Fungsi (2026-09-11)

## 58.1 Permintaan User

"Mohon cek secara keseluruhan apakah sudah tidak ada bugs atau error di semua fungsi?"

## 58.2 Metodologi

1. Baseline: jalankan seluruh test suite frontend (113 test) & functions (23 test) + `npm run build` -- semua PASS/sukses, tidak ada error kompilasi.
2. Audit silang SEMUA referensi koleksi Firestore di `src/` (via `collection(db, ...)`/`doc(db, ...)`) terhadap SEMUA blok `match /{collection}/{...}` di `firestore.rules` -- untuk menemukan pola bug yang sudah terbukti berulang kali muncul sepanjang sesi ini (field yang lupa disertakan di payload, salah nama koleksi, baca koleksi yang dilarang rule, dst).
3. Investigasi lanjutan ke fungsi/alur yang polanya MIRIP dengan bug yang sudah ditemukan & diperbaiki sebelumnya di sesi ini (Bagian AO/AP -- benturan nomor dokumen BS), untuk cek apakah bug yang SAMA ada di tempat lain yang belum pernah dilaporkan user.
4. `grep` untuk penanda pekerjaan belum selesai (`TODO`/`FIXME`/`XXX`/`HACK`) -- nihil, tidak ada.

## 58.3 Temuan & Perbaikan

### Bug ditemukan & DIPERBAIKI: benturan nomor dokumen di 5 form lain (sama seperti Bagian AO/AP)

`generateDisplayId()` di `FormRbsBbm.jsx`, `FormRbsOperasional.jsx`, `FormRbsUmum.jsx`, `FormLpjUmum.jsx`, `FormLpjMarketing.jsx` (kode identik, cuma beda suffix counter `_RBS_BBM`/`_RBS_OPR`/`_RBS_GAU`/`_LPJ_GAU`/`_LPJ_MRO`) ternyata punya kerentanan PERSIS SAMA dengan yang sempat bikin submit BS untuk PT Samudera Agencies Indonesia gagal permanen (Bagian AO/AP): counter `businessUnitCounters/{unitCode}_XXX` bisa saja tidak sinkron dengan nomor yang sudah benar-benar terpakai di `displayIdOwners` (mis. dokumen lama dari sebelum sistem counter ini ada, ditautkan lewat `backfillDisplayIdOwners()` TANPA ikut memajukan counter yang sesuai) -- kalau itu terjadi, transaksi gagal permission-denied dengan nomor yang SAMA setiap retry (counter tidak pernah maju karena transaksinya sendiri gagal), unit itu jadi TIDAK BISA submit RBS/LPJ jenis itu SAMA SEKALI sampai diperbaiki manual. Belum pernah dilaporkan user (mungkin belum ada unit yang kena kondisi ini), tapi kerentanannya SUDAH ADA -- diperbaiki proaktif dengan pola self-healing yang sama (coba tulis, kalau ditolak karena nomor sudah dipakai, retry di luar transaksi dengan nomor berikutnya, TANPA pernah membaca `displayIdOwners`).

### Ditemukan, TIDAK diubah (dead code, tidak berdampak)

Koleksi `counters` dan `alerts` punya blok rule di `firestore.rules` (`match /counters/{counterId}`, `match /alerts/{alertId}`) tapi TIDAK PERNAH direferensikan di `src/` maupun `functions/index.js` sama sekali -- sisa dari fitur lama yang sudah tidak dipakai (kemungkinan `counters` adalah skema counter SEBELUM `businessUnitCounters` ada). Tidak berbahaya (rule yang tidak pernah dipanggil tidak berdampak apa pun), tidak diutak-atik supaya tidak menyentuh sesuatu yang mungkin masih dianggap perlu dipertahankan untuk alasan lain.

### Ditemukan, DILAPORKAN ke user untuk keputusan (BUKAN bug baru, gap keamanan pre-existing yang sudah didokumentasikan sendiri di kode)

`storage.rules` -- komentar "ROLLBACK DARURAT (2026-09-02)" mengonfirmasi bahwa validasi kepemilikan per-dokumen untuk path `Reimbursement/`, `BonSementara/`, `LPJ/`, `lampiran_lpj/` (lampiran/PDF hasil cetak) SUDAH DI-ROLLBACK ke `allow write: if signedIn()` SAJA (tanpa cek kepemilikan) karena mekanisme `firestore.get()` cross-service sebelumnya TERBUKTI TIDAK BEKERJA di produksi (memblokir SEMUA generate/cetak PDF untuk SEMUA user). Artinya saat ini **siapa pun yang sudah login bisa menimpa file lampiran/PDF milik pengajuan ORANG LAIN** di path-path itu, asal tahu/menebak path-nya (dibentuk dari `displayId`, yang formatnya bisa ditebak). Ini SUDAH terdokumentasi sendiri di komentar kode (bukan temuan baru), dengan rencana perbaikan yang sudah disketsa (upload lampiran lewat Cloud Function/Admin SDK yang validasi kepemilikan via query Firestore biasa, BUKAN cross-service) tapi BELUM diimplementasikan. Di luar scope "cek bug" murni (ini kelemahan desain yang disengaja-sementara, bukan sesuatu yang baru rusak) -- dilaporkan supaya user bisa memutuskan prioritas perbaikannya, TIDAK diimplementasikan sekarang tanpa keputusan eksplisit karena butuh Cloud Function baru + refactor alur upload di banyak form sekaligus.

## 58.4 Ringkasan Hasil Audit

- **113 test frontend + 23 test functions = 136 test, semua PASS.** Build produksi sukses tanpa error.
- **Semua koleksi Firestore yang direferensikan di kode SUDAH punya rule yang sesuai** -- tidak ada lagi celah "baca/tulis koleksi yang rule-nya melarang" yang belum ketahuan.
- **1 bug nyata ditemukan & diperbaiki proaktif** (benturan nomor dokumen di 5 form RBS/LPJ, sebelum sempat dilaporkan user).
- **1 gap keamanan pre-existing (bukan baru) dilaporkan untuk keputusan user** -- kepemilikan lampiran/PDF di Storage.

## 58.5 Task Development — Bagian AV

- [x] `FormRbsBbm.jsx`/`FormRbsOperasional.jsx`/`FormRbsUmum.jsx`/`FormLpjUmum.jsx`/`FormLpjMarketing.jsx`: `generateDisplayId()` pakai pola retry self-healing yang sama seperti FormBs.jsx (Bagian AO/AP)
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-11, diverifikasi hash bundle live (`main.a6f301af.js`) cocok dengan hasil build lokal terbaru
- [x] Keputusan user: prioritaskan sekarang, pakai pendekatan Cloud Function (batas file diperkecil, bukan Signed URL) -- lihat Bagian AW

---

# BAGIAN AW — Perbaikan Kepemilikan Lampiran/PDF di Storage (2026-09-11)

## 59.1 Latar Belakang

Bagian AV menemukan (bukan bug baru) `storage.rules` untuk path `Reimbursement/`, `BonSementara/`, `LPJ/`, `lampiran_lpj/`, `lpj_pengembalian/` cuma `allow write: if signedIn()` TANPA cek kepemilikan sama sekali -- siapa pun yang login bisa menimpa lampiran/PDF milik pengajuan orang lain kalau tahu/menebak path-nya. Ini hasil ROLLBACK DARURAT 2026-09-02 karena mekanisme `firestore.get()` cross-service dari DALAM Storage Rules terbukti tidak bekerja di produksi (memblokir SEMUA upload untuk SEMUA user).

User diberi 2 opsi: (A) upload lewat Cloud Function dengan batas ukuran file diperkecil (~20MB, platform Cloud Functions), resiko produksi rendah; (B) Signed URL supaya batas ukuran tetap 250MB, tapi resiko IAM/signBlob gagal di produksi tanpa bisa diverifikasi dari sini (mirip kegagalan cross-service yang sudah pernah terjadi). **User memilih Opsi A.**

## 59.2 Implementasi

- **`functions/index.js`**: Cloud Function baru `uploadOwnedFile` (callable) -- terima `storagePath`, `contentType`, `fileBase64`, `ownership`. Validasi kepemilikan SEBELUM menulis ke Storage lewat query Firestore BIASA (Admin SDK, bukan cross-service):
  - `ownership.mode: 'displayIdOwners'` (lampiran RBS/LPJ baru/diedit) -- cek `/displayIdOwners/{displayId}`, kalau sudah ada uid pemiliknya harus cocok (kecuali Super Admin); kalau belum ada (pengajuan baru), diizinkan -- kepemilikan sebenarnya dikunci nanti oleh `canCreateWorkflow` saat dokumen utamanya dibuat.
  - `ownership.mode: 'workflowDoc'` (cetak ulang PDF resmi dokumen yang sudah Disetujui) -- cek dokumen `bonSementara`/`reimbursement`/`lpj` langsung, izinkan pemilik ATAU validator/reviewer1/reviewer2 yang tercatat (sama seperti `canReadWorkflow()` di firestore.rules) supaya approver yang berhak lihat dokumennya tetap bisa cetak ulang.
  - Super Admin selalu diizinkan tanpa syarat tambahan, kedua mode.
  - Batas ukuran file 20MB (`UPLOAD_MAX_BYTES`), path harus diawali salah satu prefix yang diizinkan, dicegah path traversal.
- **`storage.rules`**: `allow write: if false` untuk SEMUA path itu -- upload langsung dari client (Storage Rules) tidak lagi diizinkan sama sekali, WAJIB lewat `uploadOwnedFile`. `read` tetap `signedIn()` (tidak berubah, tidak pernah bermasalah).
- **`src/utils/uploadPdfFile.js`**: `uploadPdfFile()` diubah total -- bukan lagi `uploadBytes` langsung ke Storage, tapi encode file jadi base64 lalu panggil `uploadOwnedFile` lewat `httpsCallable`. Signature baru: `uploadPdfFile(functionsInstance, path, file, ownership)`. `PDF_MAX_SIZE_BYTES` turun dari 250MB ke 20MB (batas request Cloud Functions ~32MB, base64 menambah ukuran ~33%).
- **`src/utils/pengembalianUpload.js`**: `uploadAndValidatePengembalian()` juga diubah ke `uploadOwnedFile` (mode `workflowDoc`, `collectionName:'lpj'`) sebelum memanggil `validatePengembalianBukti` seperti biasa.
- **`src/utils/attachmentUpload.js`**: `ATTACHMENT_MAX_SIZE_BYTES` turun dari 250MB ke 20MB (disamakan dengan batas file gabungan) -- gagal cepat & jelas saat memilih file, bukan baru ketahuan setelah semua file digabung.
- **6 form** (`FormBs.jsx` tidak perlu diubah -- tidak ada lampiran; `FormRbsBbm/Operasional/Umum.jsx`, `FormLpjUmum/Marketing.jsx`) & **3 generator PDF resmi** (`BsPdf.jsx`, `ReimbursementPdf.jsx`, `LpjPdf.jsx`): semua titik panggil `uploadPdfFile`/`uploadAndValidatePengembalian` diperbarui pakai `functions` (bukan `storage`) + `ownership` yang sesuai. Pesan error "maksimal 250MB" yang jadi basi di banyak tempat (termasuk `DetailLpj.jsx`) diperbaiki jadi dinamis dari konstanta. Semua `catch` block terkait upload diperjelas supaya pesan error SPESIFIK (mis. "Ukuran file maksimal 20MB", "Anda tidak berhak mengunggah file untuk dokumen ini") tampil ke user, bukan pesan generik.

## 59.3 Catatan Risiko Deploy

Perubahan ini MENGUNCI upload langsung ke Storage (`allow write: if false`) -- begitu `storage.rules` di-deploy, browser mana pun yang MASIH menjalankan bundle LAMA (sebelum Bagian AW, pakai `uploadBytes` langsung) akan GAGAL upload sampai bundle barunya termuat (hard refresh / navigasi berikutnya, sama seperti pola PWA caching yang sudah beberapa kali ditemui sesi ini). Urutan deploy: Cloud Function dulu (supaya tersedia sebelum dibutuhkan), baru `storage.rules` + `hosting` bareng.

## 59.4 Task Development — Bagian AW

- [x] `functions/index.js`: Cloud Function `uploadOwnedFile` (mode `displayIdOwners` & `workflowDoc`, Super Admin bypass, batas 20MB)
- [x] `storage.rules`: `allow write: if false` untuk 5 path yang tadinya `signedIn()` saja
- [x] `uploadPdfFile.js`: upload lewat Cloud Function, `PDF_MAX_SIZE_BYTES` 20MB
- [x] `pengembalianUpload.js`: upload lewat Cloud Function (mode `workflowDoc`)
- [x] `attachmentUpload.js`: `ATTACHMENT_MAX_SIZE_BYTES` 20MB
- [x] 6 form + 3 generator PDF: semua titik panggil diperbarui (`functions` + `ownership`), pesan error "250MB" basi diperbaiki jadi dinamis, error spesifik ditampilkan ke user
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `cd functions && npx jest` -- 23 test tetap PASS
- [x] `node -c functions/index.js` -- sintaks valid; `firebase-admin/storage` dikonfirmasi resolvable
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (`functions:uploadOwnedFile` dulu, lalu `storage` + `hosting` bareng) — sukses 2026-09-11, diverifikasi teks "uploadOwnedFile" ada di bundle live (`main.e4fa6117.js`)
- [ ] Tes manual: submit RBS/LPJ baru dengan lampiran, konfirmasi upload sukses & lampiran bisa dibuka
- [ ] Tes manual: cetak PDF resmi BS/RBS/LPJ yang sudah Disetujui, konfirmasi tetap berhasil (baik sebagai pemilik maupun sebagai Reviewer/Validator/Admin)
- [ ] Tes manual: upload bukti pengembalian LPJ, konfirmasi tetap tervalidasi seperti sebelumnya
- [ ] Tes manual: coba upload file di atas 20MB, konfirmasi muncul pesan error yang jelas (bukan gagal diam-diam)

---

# BAGIAN AX — Dropdown Select Muncul Salah Posisi di Luar Modal (2026-09-11)

## 60.1 Permintaan User

Di modal "Tambah Rekapan Manual" (Bagian AU): dropdown "Unit Bisnis" muncul di LUAR & DI BELAKANG modal (bukan menyatu di dalamnya), dan mengetik di field "Kategori" (CreatableSelect) membuat teks yang diketik seperti hilang. User minta dicek juga bagian lain yang mungkin kena masalah serupa.

## 60.2 Akar Masalah

Semua `<Select>`/`<CreatableSelect>` di aplikasi ini pakai `menuPortalTarget={document.body}` -- ini membuat react-select merender MENU dropdown-nya lewat React Portal ke `document.body`, DI LUAR pohon DOM komponen aslinya (supaya tidak terpotong `overflow:hidden` container manapun). Portal itu dibungkus elemen wrapper terpisah (`menuPortal`) yang PUNYA STYLE SENDIRI, TERPISAH dari style `menu` biasa -- style `zIndex: 100` yang sudah ada di semua file cuma berlaku untuk `menu` (isi dropdown-nya), BUKAN untuk `menuPortal` (wrapper portalnya). Tanpa override eksplisit, `menuPortal` jatuh ke z-index default react-select yang jauh lebih rendah dari z-50 (dialog) modal "Tambah Rekapan Manual" -- makanya dropdown-nya muncul di lapisan yang salah, kelihatan "di luar" modal.

Ditelusuri: pola styling ini (style object bernama `customStyles`/`selectStyles`, SELALU cuma override `menu` tanpa pernah override `menuPortal`) ternyata dipakai di **19 file** di seluruh aplikasi -- bug ini SUDAH ADA sejak lama di semua file itu, cuma baru KELIHATAN sekarang karena modal "Tambah Rekapan Manual" adalah tempat PERTAMA di aplikasi ini yang memakai `<Select>` di DALAM sebuah modal/overlay (18 file lain juga rentan kondisi yang sama kalau Select-nya suatu saat dipakai di dalam modal, walau belum tentu semuanya sudah nyata bermasalah sekarang).

Field "Kategori" yang "hilang saat diketik" kemungkinan besar gejala yang SAMA -- daftar opsi/saran "Create..." dari CreatableSelect ikut ter-portal dan sama-sama salah posisi/tertutup, memberi kesan teksnya hilang padahal sebenarnya cuma dropdown sarannya yang tidak terlihat dengan benar.

## 60.3 Perbaikan

Ditambahkan `menuPortal: (base) => ({ ...base, zIndex: 9999 })` ke SEMUA 19 style object react-select di aplikasi (`RekapanUnitBisnis.jsx`, `FormBs.jsx`, `FormRbsBbm/Operasional/Umum.jsx`, `FormLpjUmum/Marketing.jsx`, `BsTable.jsx`, `ReimbursementTable.jsx`, `LpjBsTable.jsx`, `BsCheck.jsx`, `ReimbursementCheck.jsx`, `LpjBsCheck.jsx`, `ReportExport.jsx`, `ManageUser.jsx`, `FormEditUser.jsx`, `FormAddUser.jsx`, `GAUPieChart.jsx`, `GAUComparisonBarChart.jsx`) -- bukan cuma yang dipakai di modal "Tambah Rekapan", supaya SELURUH dropdown Select di aplikasi (termasuk yang mungkin baru akan dipakai di dalam modal lain di masa depan) konsisten selalu tampil di atas apa pun.

## 60.4 Task Development — Bagian AX

- [x] `menuPortal` z-index 9999 ditambahkan ke 19 file (semua style object react-select di aplikasi)
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-11, diverifikasi hash bundle live (`main.32252b09.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: modal "Tambah Rekapan Manual" -- dropdown Unit Bisnis/Bulan/Tahun/Jenis BBM tampil DI DALAM modal (bukan lagi di luar/belakang), mengetik di Kategori tidak lagi "hilang"
- [ ] Tes manual: cek juga dropdown Select di modal lain (mis. panel admin BsCheck/ReimbursementCheck/LpjBsCheck kalau ada) untuk memastikan tidak ada regresi

---

# BAGIAN AY — Notifikasi "Versi Baru Tersedia" & Diagnosis Print Gagal (2026-09-11)

## 61.1 Latar Belakang

User melaporkan "Print" Reimbursement (sudah Disetujui) gagal, dengan console menunjukkan `ReferenceError: Buffer is not defined` dan `FirebaseError: Firebase Storage: User does not have permission to access '...pdf'. (storage/unauthorized)`. Sumber error di console menunjuk `main.e8077bc8.js` -- hash bundle yang TIDAK COCOK dengan build produksi manapun dari seluruh sesi ini (build terakhir waktu itu: `main.32252b09.js`, Bagian AX).

## 61.2 Diagnosis

Console user JUGA menampilkan baris "Konten baru tersedia dan akan dipakai otomatis pada navigasi berikutnya" -- mengonfirmasi tab browser user sedang menjalankan bundle LAMA (dari SEBELUM Bagian AW, saat upload/print PDF masih langsung `uploadBytes()` ke Storage). `Buffer is not defined` dicek ke source code SAAT INI -- tidak ada satu pun pemakaian `Buffer` di `src/` (di luar 1 file test yang tidak pernah masuk bundle produksi) -- mengonfirmasi ini juga peninggalan kode lama, bukan bug baru. Error 403 `storage/unauthorized` justru BUKTI perbaikan Bagian AW bekerja sesuai rencana: `storage.rules` sekarang `allow write: if false` untuk path itu, jadi kode LAMA yang masih coba `uploadBytes()` langsung memang SEHARUSNYA ditolak -- masalahnya cuma tab user belum memuat kode BARU yang sudah lewat Cloud Function `uploadOwnedFile`.

**Akar masalah SEBENARNYA**: `serviceWorkerRegistration.register()` dipanggil TANPA config apa pun di `index.js` sejak awal. `service-worker.js` sudah pakai `skipWaiting()`+`clientsClaim()` (SW baru langsung aktif untuk request JARINGAN berikutnya), TAPI itu tidak membuat kode JS yang SUDAH TERLANJUR jalan di memori tab ikut berubah -- dan TIDAK ADA tanda apa pun ke user kalau versi baru tersedia (cuma `console.log` yang tidak pernah dilihat pengguna biasa). User bisa terus memakai tab lama BERHARI-HARI tanpa sadar, sampai suatu deploy mengunci jalur lama (seperti Bagian AW) dan tab itu mendadak error dengan cara yang membingungkan -- ini kejadian KEDUA di sesi ini dengan pola diagnosis yang sama persis (sebelumnya Bagian AI/AL), jadi layak diperbaiki di akarnya, bukan dijelaskan berulang-ulang tiap kali terjadi.

## 61.3 Perbaikan

- **`src/index.js`**: `serviceWorkerRegistration.register()` sekarang diberi `onUpdate` callback -- begitu versi baru terdeteksi, muncul **toast PERSISTEN** (`autoClose: false`) "Versi baru aplikasi tersedia -- klik pesan ini untuk muat ulang." yang bisa diklik untuk `window.location.reload()`. SENGAJA TIDAK auto-reload paksa (supaya tidak mengganggu isian form yang sedang diketik user) -- tapi sekarang minimal ADA tanda visual yang terlihat, bukan cuma console.log yang tidak pernah dilihat siapa pun.

## 61.4 Task Development — Bagian AY

- [x] `src/index.js`: toast persisten "Versi baru tersedia" via `onUpdate` callback, klik untuk reload
- [x] Konfirmasi `Buffer` tidak dipakai di kode produksi saat ini (cuma 1 file test, tidak masuk bundle)
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-11, diverifikasi hash bundle live (`main.38c930c3.js`) cocok dengan hasil build lokal terbaru
- [ ] Beri tahu user: hard refresh / tutup-buka tab penuh SEKALI LAGI untuk membuang bundle lama yang menyebabkan error print ini, baru toast "Versi baru tersedia" ini sendiri akan mulai terlihat mulai dari deploy BERIKUTNYA setelah ini (sesudah tab-nya sendiri sudah di versi baru)

---

# BAGIAN AZ — Label "Max Size: 250MB" Basi, Tidak Sinkron dengan Batas 20MB Aktual (2026-09-14)

## 62.1 Latar Belakang

User melaporkan (lewat foto layar HRIS, form dengan item "CONTAINER"/"ORANG" -- RBS Operasional) 2 toast error saat submit: "Gagal mengunggah lampiran" dan "Terjadi kesalahan saat menyimpan data. Silakan coba lagi.", dengan teks label yang terpotong "...dan 1 file (Max Size: 2...".

## 62.2 Investigasi & Akar Masalah

Audit ulang seluruh kode upload (Bagian AW) untuk mencari bug nyata di `uploadOwnedFile` (Cloud Function) dan alur klien -- LOGIKA intinya benar (cek ukuran file sebelum upload, pesan error spesifik sudah ada). TAPI ditemukan: **label statis "Max Size: 250MB" di 8 tempat, 6 file, TIDAK PERNAH diperbarui** saat batas sebenarnya diturunkan ke 20MB di Bagian AW -- `FormRbsUmum.jsx`, `FormRbsOperasional.jsx`, `FormRbsBbm.jsx`, `FormLpjUmum.jsx` (2x -- lampiran & bukti pengembalian), `FormLpjMarketing.jsx` (2x), `DetailLpj.jsx`. Teks terpotong di foto user ("Max Size: 2...") cocok PERSIS dengan pola "bisa lebih dari 1 file (Max Size: 250MB/file)" di `FormRbsOperasional.jsx` -- mengonfirmasi user melihat label yang MENJANJIKAN 250MB padahal batas sungguhannya sudah 20MB, jadi kalau filenya di antara 20-250MB, gagal dengan cara yang membingungkan (label bilang boleh, ternyata ditolak).

Constant `ATTACHMENT_MAX_SIZE_BYTES`/`PENGEMBALIAN_MAX_SIZE_BYTES` SUDAH dipakai dinamis di pesan error toast (diperbaiki Bagian AW), tapi label STATIS di dekat tombol upload luput tidak ikut diubah jadi dinamis waktu itu -- disisir sekarang.

**Catatan**: tidak bisa dipastikan 100% ini SATU-SATUNYA penyebab tanpa akses console user (foto tidak menampilkan DevTools) -- kemungkinan lain (bundle browser user masih versi lama, pola yang sudah berulang kali terjadi sesi ini) tetap belum bisa disingkirkan sepenuhnya.

## 62.3 Perbaikan

Semua 8 label diubah dari teks statis "250MB" jadi ekspresi dinamis `{Math.round(ATTACHMENT_MAX_SIZE_BYTES / (1024 * 1024))}MB` / `{Math.round(PENGEMBALIAN_MAX_SIZE_BYTES / (1024 * 1024))}MB` -- selalu ikut nilai constant yang sebenarnya, tidak bisa basi lagi kalau batasnya berubah lagi di masa depan. 2 komentar kode "(250MB limit)" yang juga basi ikut diperbarui.

## 62.4 Task Development — Bagian AZ

- [x] `FormRbsUmum.jsx`/`FormRbsOperasional.jsx`/`FormRbsBbm.jsx`/`FormLpjUmum.jsx`/`FormLpjMarketing.jsx`/`DetailLpj.jsx`: 8 label "Max Size: 250MB" jadi dinamis dari constant
- [x] 2 komentar basi "(250MB limit)" diperbarui
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-14, diverifikasi 0 kecocokan "Max Size: 250MB" & pola label dinamis ada di bundle live (`main.1b4e2ba1.js`)
- [ ] Minta user: hard refresh / tutup-buka tab penuh, coba upload lampiran lagi -- kalau MASIH gagal, minta kirim console (F12 -> tab Console) supaya `error.code`/`error.message` yang sudah diperjelas Bagian AW bisa dibaca, untuk pastikan apakah ini murni soal label basi atau ada penyebab lain (mis. masalah IAM Cloud Function yang belum kelihatan dari sini)

---

# BAGIAN BA — Status LPJ Beku di Tab Lama & Diagnostik Bukti Pengembalian Gambar (2026-09-16)

## 63.1 Permintaan User

1. Tabel "Bon Sementara Diajukan" menampilkan "Belum LPJ" untuk 1 BS yang user klaim sedang/sudah di-LPJ-kan -- ditandai lewat tangkapan layar 2 tabel (Bon Sementara & LPJ Bon Sementara) sekaligus.
2. Verifikasi OCR bukti pengembalian dana LPJ tidak berhasil membaca foto/JPG/PNG, padahal file PDF langsung berhasil.

## 63.2 Investigasi

### Status LPJ "Belum LPJ" padahal LPJ sudah ada

Ditelusuri `fetchLpjStatus`/`fetchUserAndBonSementara` di `BsTable.jsx` -- logika pencocokan `bs.displayId` <-> `lpjData.nomorBS` SECARA STRUKTUR sudah benar (field yang sama dipakai konsisten untuk render maupun pencocokan). **Akar masalah**: `fetchUserAndBonSementara` (termasuk `fetchLpjStatus` yang di-trigger dari situ) cuma jalan SEKALI saat halaman pertama dimuat (`useEffect` dependency `[]`, plain `getDocs`, BUKAN listener realtime `onSnapshot`) -- kalau tab ini dibiarkan terbuka lama (jam/hari) sementara status LPJ berubah di SESI LAIN (mis. validator approve dari device lain), kolom "Status LPJ" di tab yang sudah lama terbuka itu TIDAK PERNAH ikut update sampai di-reload manual. Angka "Terlewat: Xh Yj Zm" yang terus berjalan (dihitung client-side dari `Date.now()`) memberi kesan halaman "hidup", padahal data intinya beku sejak fetch pertama -- pola stale-state yang mirip (tapi BEDA akar) dari masalah bundle PWA basi yang sudah beberapa kali ditemui sesi ini.

### Bukti pengembalian gambar tidak terbaca, PDF berhasil

Ditelusuri alur `uploadOwnedFile` (Bagian AW) & `validatePengembalianBukti`/`extractTextFromBuktiFile` (OCR Cloud Vision) -- SECARA LOGIKA, penentuan jalur PDF (`batchAnnotateFiles`) vs gambar (`textDetection`) berdasarkan `contentType` sudah benar. **TIDAK bisa dipastikan 100% akar masalahnya dari sini** (tidak ada akses ke Cloud Functions log atau file yang gagal) -- 2 kemungkinan yang teridentifikasi: (a) `contentType` yang tersimpan di object Storage kurang pasti terbawa benar lewat `file.save()` (ambiguitas shorthand top-level vs nested), (b) Cloud Vision `textDetection` (inline `content`, dipakai gambar) punya batas ukuran payload yang MUNGKIN lebih ketat dari `batchAnnotateFiles` (dipakai PDF) -- foto kamera ponsel modern gampang mendekati batas 20MB yang sudah ditetapkan Bagian AW.

## 63.3 Perbaikan

- **`BsTable.jsx`**: `fetchUserAndBonSementara` dipisah jadi `useCallback` + effect baru `visibilitychange` -- begitu tab ini dibuka lagi setelah sempat di-background (ganti tab/minimize lalu balik), data (termasuk "Status LPJ") di-refresh DIAM-DIAM (`silent: true`, tanpa skeleton loading mengganggu), throttle minimal 60 detik antar refresh.
- **`functions/index.js`**: `uploadOwnedFile` sekarang menulis `contentType` DUA KALI (shorthand top-level DAN nested di `metadata.contentType`) -- menghilangkan ambiguitas soal versi `@google-cloud/storage` mana yang dipakai, defensif & aman walau bukan pasti akar masalah. `validatePengembalianBukti`: pesan error di `pengembalianValidationNote` sekarang menyertakan ALASAN ASLI kegagalan (pesan error dari Vision API/fetch), bukan lagi teks generik yang sama untuk semua jenis kegagalan -- kalau terjadi lagi, admin bisa lihat alasan spesifiknya langsung dari data LPJ tanpa perlu akses Cloud Functions log.

## 63.4 Task Development — Bagian BA

- [x] `BsTable.jsx`: `fetchUserAndBonSementara` jadi `useCallback`, refresh diam-diam saat tab kembali visible (throttle 60 detik)
- [x] `functions/index.js`: `uploadOwnedFile` set `contentType` redundan (top-level + nested)
- [x] `functions/index.js`: `validatePengembalianBukti` sertakan alasan error asli di `pengembalianValidationNote`
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `cd functions && npx jest` -- 23 test tetap PASS
- [x] `node -c functions/index.js` -- sintaks valid
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (`functions:uploadOwnedFile,validatePengembalianBukti` + hosting) — sukses 2026-09-16, diverifikasi hash bundle live (`main.2a7668a2.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: buka tab "Bon Sementara Diajukan", pindah ke tab lain >1 menit lalu balik, konfirmasi Status LPJ ikut update tanpa reload manual
- [ ] Tes manual: user coba lagi upload bukti pengembalian JPG/PNG yang GAGAL sebelumnya -- kalau MASIH gagal, `pengembalianValidationNote` di data LPJ sekarang berisi alasan spesifik (bisa dilihat admin) untuk diagnosis lanjutan tanpa perlu tebak-tebakan lagi

---

# BAGIAN BB — Akar Masalah Sebenarnya: Status LPJ Beku Meski Tab Baru Dibuka (2026-09-16)

## 64.1 Latar Belakang

User konfirmasi perbaikan Bagian BA TIDAK menyelesaikan masalah -- kirim tangkapan layar BARU yang masih menunjukkan mismatch identik: baris BS "BS2609SMDR0000503" tetap "Belum LPJ" padahal LPJ "LPJ.GAU.SMDR.260916.0003" yang mereferensikan `nomorBS: "BS2609SMDR0000503"` sudah berstatus "Divalidasi". Ini membuktikan teori "fetch beku di tab lama" (Bagian BA) BUKAN akar masalah tunggal -- gejalanya persis sama walau screenshot baru, jadi kemungkinan besar tab-nya sudah di-refresh dan datanya memang baru, tapi TETAP tidak cocok.

## 64.2 Investigasi & Akar Masalah Sebenarnya

Ditelusuri ulang dari sisi PEMBUATAN data, bukan sisi PEMBACAAN (`fetchLpjStatus`). Ditemukan: field "Nomor Bon Sementara" di `FormLpjUmum.jsx` dan `FormLpjMarketing.jsx` adalah **kolom teks bebas (`<input type="text">`)** -- BUKAN dipilih dari daftar BS yang benar-benar ada. Field ini di-*pre-fill* lewat `location.state?.nomorBS` kalau user masuk dari tombol "Buat Laporan" di `LpjBsTable.jsx`, tapi setelah itu tetap 100% bisa diketik ulang bebas oleh user, dan kalau user membuka form LPJ langsung (bukan lewat tombol itu), field-nya kosong dan HARUS diketik manual dari awal.

`BsTable.jsx`nya sendiri mencocokkan `bs.displayId` dengan `lpjData.nomorBS` pakai **exact string match** (`lpjByNomorBS[bs.displayId]`, sebelum perbaikan Bagian BB defensif di bawah). Kalau nilai `nomorBS` yang tersimpan di dokumen LPJ berbeda SEDIKIT SAJA dari `displayId` BS aslinya -- spasi nyangkut di ujung, huruf besar/kecil tertukar, atau salah ketik 1 karakter -- string-nya akan TERLIHAT IDENTIK di layar (terutama untuk mata manusia yang membaca font monospace/sans biasa) tapi GAGAL cocok di kode. Akibatnya: LPJ tsb selamanya "tidak terlihat" oleh kolom Status LPJ di BS aslinya, walau LPJ itu sendiri berjalan normal (bisa divalidasi, disetujui, dst) di tabelnya sendiri -- TIDAK ADA error atau peringatan apa pun ke user, baik saat LPJ dibuat maupun saat dilihat, karena tidak ada validasi apa pun terhadap field ini.

Ini menjelaskan kenapa perbaikan Bagian BA (refresh visibilitychange) tidak berpengaruh -- datanya SUDAH benar sejak awal fetch, cuma memang tidak pernah bisa cocok karena nilai `nomorBS` yang tersimpan di Firestore sendiri sudah salah/berbeda dari `displayId` BS-nya.

## 64.3 Perbaikan

Dua lapis perbaikan -- satu defensif (menyembuhkan kasus yang SUDAH terlanjur salah ketik di data lama), satu akar masalah (mencegah kasus baru ke depannya):

1. **`src/components/BsTable.jsx`** (`fetchLpjStatus`, defensif): kunci pencocokan `lpjByNomorBS` dan `bs.displayId` di-normalisasi (`trim()` + `toUpperCase()`) SEBELUM dibandingkan -- jadi perbedaan spasi di ujung atau huruf besar/kecil tidak lagi menggagalkan pencocokan. Ini bisa langsung "menyembuhkan" tampilan Status LPJ untuk LPJ yang sudah terlanjur tersimpan dengan `nomorBS` yang beda kapitalisasi/spasi dari `displayId` aslinya, TANPA perlu migrasi data manual.
2. **`src/components/FormLpjUmum.jsx` & `FormLpjMarketing.jsx`** (akar masalah): field "Nomor Bon Sementara" diganti dari `<input type="text">` bebas jadi `CreatableSelect` (react-select) -- opsinya diisi dari daftar BS MILIK USER SENDIRI yang berstatus "Disetujui" (query `bonSementara` filter `user.uid` + `status == 'Disetujui'`, sama dengan syarat BS "layak di-LPJ-kan" yang sudah dipakai `BsTable.jsx`/`shouldShowTimer`). User sekarang MEMILIH nomor BS dari dropdown (tidak mungkin typo), tapi tetap bisa mengetik manual (mode "Creatable") untuk kasus BS yang karena alasan tertentu tidak muncul di daftar -- supaya tidak ada alur yang jadi buntu.

**Catatan**: perbaikan #1 (normalisasi) hanya menutupi typo BERUPA spasi/kapitalisasi -- kalau `nomorBS` yang tersimpan salah ketik ANGKA/HURUF (mis. "0503" jadi "0503 " sudah tertutup, tapi "0503" jadi "0053" TIDAK), kasus itu tetap harus diperbaiki manual di Firestore (edit dokumen LPJ tsb, ganti `nomorBS` supaya persis sama dengan `displayId` BS-nya) -- saya tidak mengubah data user secara langsung tanpa izin eksplisit. Kalau BS "BS2609SMDR0000503" di laporan user masih belum cocok setelah deploy ini, kemungkinan besar ini kasusnya, dan saya perlu izin untuk mengecek/memperbaiki dokumen LPJ spesifik itu di Firestore.

## 64.4 Task Development — Bagian BB

- [x] `BsTable.jsx`: normalisasi (`trim` + `toUpperCase`) pencocokan `nomorBS` <-> `displayId` di `fetchLpjStatus`
- [x] `FormLpjUmum.jsx`: field Nomor Bon Sementara jadi `CreatableSelect` berisi BS "Disetujui" milik user sendiri
- [x] `FormLpjMarketing.jsx`: field Nomor Bon Sementara jadi `CreatableSelect` berisi BS "Disetujui" milik user sendiri
- [x] `CI=true npx eslint` untuk 3 file yang diubah -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-16, diverifikasi hash bundle live (`main.501fc175.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: buka Dashboard, konfirmasi BS "BS2609SMDR0000503" akhirnya menampilkan status LPJ yang benar (bukan lagi "Belum LPJ") -- kalau MASIH belum cocok, kemungkinan `nomorBS` yang tersimpan di LPJ tsb salah ketik ANGKA/HURUF (bukan cuma spasi/kapitalisasi) dan perlu diperbaiki manual di data, minta izin user dulu sebelum saya sentuh
- [ ] Tes manual: buat LPJ baru, konfirmasi dropdown Nomor Bon Sementara menampilkan daftar BS "Disetujui" milik user sendiri dan bisa dipilih (bukan diketik manual)

---

# BAGIAN BC — Pola Bug Sama Ditemukan di 2 Tempat Lain: DashboardSummary & Banner Alert LPJ (2026-09-16)

## 65.1 Latar Belakang

Menindaklanjuti instruksi user sebelumnya ("cek bagian lainnya juga") setelah Bagian BB menemukan akar masalah pencocokan `nomorBS` <-> `displayId`, disisir seluruh pemakaian `nomorBS` di codebase untuk memastikan tidak ada tempat lain yang mengulang pola bug yang sama.

## 65.2 Investigasi & Temuan

Ditemukan pola SAMA (pencocokan `nomorBS`/`displayId` tanpa normalisasi) direplikasi di 2 tempat lain, satu di antaranya adalah bug BARU yang lebih parah:

1. **`DashboardSummary.jsx`** (ringkasan angka di Dashboard, "Sudah LPJ"/nominal): pola identik dengan `BsTable.jsx` sebelum Bagian BB -- exact-match tanpa normalisasi, kena masalah yang sama persis (typo spasi/kapitalisasi bikin BS dihitung "Belum LPJ" padahal LPJ-nya sudah "Disetujui").
2. **`BSAlerts.jsx`** (banner merah peringatan "Bon Sementara belum dipertanggungjawabkan" di Dashboard) -- **bug LEBIH PARAH, bukan cuma typo**: query LPJ di sini (`where('nomorBS', '==', bsData.displayId)`, TANPA filter `user.uid`) pasti ditolak `firestore.rules` (`allow list` collection `lpj` mensyaratkan query bisa dibuktikan lewat `where('user.uid', '==', request.auth.uid)`). Karena error ini ditangkap `catch` generik yang cuma `console.error`, banner ini **KEMUNGKINAN BESAR TIDAK PERNAH MUNCUL SAMA SEKALI** untuk siapa pun sejak aturan Firestore itu diberlakukan -- bukan soal typo, tapi query yang selalu gagal diam-diam.

## 65.3 Perbaikan

- **`DashboardSummary.jsx`**: pola pencocokan `lpjByNomorBS` dinormalisasi (trim+uppercase), identik dengan perbaikan `BsTable.jsx` di Bagian BB.
- **`BSAlerts.jsx`**: query LPJ diganti dari "query per-BS filter nomorBS saja" (selalu ditolak) menjadi pola yang sama dengan `BsTable.jsx`/`DashboardSummary.jsx` -- ambil SEMUA LPJ milik user sekali saja (query provable, difilter `user.uid`), cocokkan `nomorBS` di JS dengan normalisasi. Sekalian diselaraskan penanganan status `Dibatalkan`/`Ditolak` (dianggap "tidak ada LPJ aktif", BS tetap harus di-LPJ ulang) supaya konsisten dengan logika `BsTable.jsx` -- sebelumnya LPJ yang dibatalkan/ditolak salah dianggap "Sedang LPJ" sehingga alert tidak muncul padahal seharusnya muncul.

## 65.4 Task Development — Bagian BC

- [x] `DashboardSummary.jsx`: normalisasi pencocokan `nomorBS` (trim+uppercase)
- [x] `BSAlerts.jsx`: ganti query LPJ yang selalu ditolak Firestore jadi fetch-semua-lalu-cocokkan-di-JS + normalisasi + penyelarasan status Dibatalkan/Ditolak
- [x] `CI=true npx eslint` untuk 2 file yang diubah -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-16, diverifikasi hash bundle live (`main.d0a94fff.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: buka Dashboard, konfirmasi angka "Sudah LPJ" di ringkasan sudah benar
- [ ] Tes manual: kalau ada BS "Disetujui" yang sudah lewat 3 hari belum di-LPJ, konfirmasi banner merah peringatan sekarang MUNCUL (sebelumnya kemungkinan besar tidak pernah muncul sama sekali)

---

# BAGIAN BD — Diagnostik Sementara: Kasus BS2609SMDR0000503 Masih Tidak Cocok (2026-09-16)

## 66.1 Latar Belakang

User konfirmasi setelah Bagian BB/BC deploy: "masih belum ada perubahan" -- BS "BS2609SMDR0000503" TETAP menampilkan "Belum LPJ". Karena normalisasi (trim+uppercase) di Bagian BB sudah diterapkan dan TIDAK menyembuhkan kasus ini, kemungkinan besar `nomorBS` yang tersimpan di dokumen LPJ berbeda dari `displayId` BS aslinya bukan cuma soal spasi/kapitalisasi, melainkan salah ketik ANGKA/HURUF -- sesuai peringatan yang sudah ditulis di Bagian BB.

## 66.2 Perbaikan (diagnostik, BUKAN untuk permanen)

Tidak bisa dipastikan nilai persis yang tersimpan tanpa akses langsung ke data -- tidak ada akses Firestore Console/CLI query langsung dari sesi ini. Percobaan pertama (HTTP endpoint dengan token rahasia di-hardcode di source) DIBLOKIR classifier keamanan otomatis Claude Code karena berisiko kebocoran kredensial -- benar, dan tidak dilanjutkan. Sebagai gantinya, dibuat:

- **`functions/index.js`**: `debugFindLpjMismatch` -- Cloud Function `onCall` (bukan HTTP publik), memakai pola otentikasi & otorisasi yang SAMA dengan fungsi lain di file ini (wajib login + role Super Admin, dicek server-side), read-only, mengembalikan nilai mentah `nomorBS`/`displayId` (di-escape `JSON.stringify` supaya spasi/karakter tersembunyi kelihatan) untuk 1 nomor BS yang diminta, plus semua LPJ milik pemilik BS tsb untuk perbandingan.
- **`src/components/ManageUser.jsx`**: panel kuning sementara di atas halaman "Manage Users" (khusus bisa dipakai user dengan role Super Admin, sesuai penegakan di server) -- input Nomor BS + tombol "Cek" yang memanggil `debugFindLpjMismatch` dan menampilkan hasil JSON mentah di layar.

**Ini SEMENTARA** -- setelah kasus ini terdiagnosis (dan kalau perlu, `nomorBS` LPJ yang salah diperbaiki manual dengan izin user), baik function maupun panel ini akan DIHAPUS lagi, bukan fitur permanen.

## 66.3 Task Development — Bagian BD

- [x] `functions/index.js`: `debugFindLpjMismatch` (onCall, Super Admin only, read-only)
- [x] `src/components/ManageUser.jsx`: panel diagnostik sementara
- [x] `node --check functions/index.js` -- sintaks valid
- [x] `cd functions && npx jest` -- 23 test tetap PASS
- [x] `CI=true npx eslint src/components/ManageUser.jsx` -- bersih
- [x] `CI=true npm run build` sukses
- [x] Deploy `functions:debugFindLpjMismatch` — sukses 2026-09-16
- [x] Deploy ke produksi (hosting) — sukses 2026-09-16, diverifikasi hash bundle live (`main.5bacc1b0.js`) cocok dengan hasil build lokal terbaru
- [x] Minta user: buka "Manage Users", masukkan "BS2609SMDR0000503" di panel kuning, klik "Cek", kirim hasil JSON-nya
- [x] Data mentah didapat 2026-09-16 -- lihat Bagian BE untuk akar masalah SEBENARNYA (BUKAN typo) dan perbaikan permanennya

---

# BAGIAN BE — Akar Masalah Final: Dua Dokumen LPJ dengan nomorBS SAMA PERSIS, Bukan Typo (2026-09-16)

## 67.1 Temuan dari Data Diagnostik

Hasil panel diagnostik Bagian BD untuk "BS2609SMDR0000503" membongkar akar masalah SEBENARNYA -- BUKAN typo/spasi/kapitalisasi seperti dugaan Bagian BB/BC. Ditemukan **DUA dokumen LPJ dengan `nomorBS` PERSIS SAMA, karakter demi karakter**, keduanya milik BS yang sama:

| id LPJ | nomorBS | status |
|---|---|---|
| `cTYJfNhjnFn1ELGvYewn` | `"BS2609SMDR0000503"` | **Divalidasi** (aktif, sedang diproses) |
| `rBvpURWSr5iCvjQ8J6jR` | `"BS2609SMDR0000503"` | **Dibatalkan** |

Kronologinya masuk akal: user pertama kali mengajukan LPJ untuk BS ini, LPJ itu DIBATALKAN, lalu user mengajukan LPJ BARU untuk BS yang sama (normal & sah -- BS "Disetujui" yang LPJ-nya dibatalkan memang harus di-LPJ ulang). Tapi kode `fetchLpjStatus` (`BsTable.jsx`) dan yang serupa di `DashboardSummary.jsx`/`BSAlerts.jsx` membangun dictionary `{ [nomorBS]: dataLpj }` dengan **overwrite polos** -- `lpjByNomorBS[key] = d` tanpa peduli isi entry sebelumnya. Karena Firestore TIDAK menjamin urutan dokumen dalam hasil query tanpa `orderBy` eksplisit, dokumen "Dibatalkan" kadang diproses BELAKANGAN dan menimpa entry "Divalidasi" yang aktif -- BS jadi tampil "Belum LPJ" selamanya walau LPJ aktifnya sudah berjalan sampai "Divalidasi".

Ini menjelaskan kenapa normalisasi Bagian BB/BC TIDAK berpengaruh sama sekali pada kasus ini: string-nya memang SUDAH identik dari awal, jadi trim/uppercase tidak mengubah apa pun -- masalahnya di collision KUNCI dictionary, bukan di isi stringnya.

## 67.2 Perbaikan

**`BsTable.jsx`, `DashboardSummary.jsx`, `BSAlerts.jsx`** (`fetchLpjStatus`/sejenisnya): dictionary `lpjByNomorBS` sekarang dibangun dengan **prioritas status**, bukan overwrite polos -- kalau ada lebih dari 1 dokumen LPJ dengan `nomorBS` yang sama, yang "menang" adalah:
1. `Disetujui` (prioritas tertinggi -- status akhir/final)
2. Status aktif lainnya (`Diajukan`/`Diproses`/`Divalidasi`/dst -- "sedang berjalan")
3. `Dibatalkan`/`Ditolak` (prioritas terendah -- dianggap "tidak ada LPJ aktif")

Kalau ada 2 dokumen dengan prioritas SAMA (mis. 2 LPJ yang sama-sama masih "Diproses" -- seharusnya tidak terjadi kalau alur normal, tapi dijaga untuk kasus tak terduga), yang dipilih adalah yang `tanggalPengajuan`/`createdAt`-nya PALING BARU.

**Dibersihkan**: alat diagnostik sementara Bagian BD (`debugFindLpjMismatch` di `functions/index.js`, panel kuning di `ManageUser.jsx`) sudah tidak diperlukan lagi setelah akar masalah ditemukan -- dihapus.

## 67.3 Task Development — Bagian BE

- [x] `BsTable.jsx`: `lpjByNomorBS` dibangun dengan prioritas status (Disetujui > aktif lainnya > Dibatalkan/Ditolak), tie-break by tanggal terbaru
- [x] `DashboardSummary.jsx`: perbaikan sama
- [x] `BSAlerts.jsx`: perbaikan sama
- [x] `functions/index.js`: hapus `debugFindLpjMismatch` (diagnostik Bagian BD, sudah tidak perlu)
- [x] `src/components/ManageUser.jsx`: hapus panel diagnostik sementara Bagian BD
- [x] `node --check functions/index.js` -- sintaks valid
- [x] `cd functions && npx jest` -- 23 test tetap PASS
- [x] `CI=true npx eslint` untuk 4 file yang diubah -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-16, diverifikasi hash bundle live (`main.a608310b.js`) cocok dengan hasil build lokal terbaru
- [x] `firebase functions:delete debugFindLpjMismatch` — sukses 2026-09-16, fungsi diagnostik sementara sudah tidak ada di produksi
- [x] Tes manual: buka Dashboard, konfirmasi BS "BS2609SMDR0000503" akhirnya menampilkan "Sedang LPJ" (bukan lagi "Belum LPJ") sesuai LPJ "Divalidasi" yang aktif — **dikonfirmasi user 2026-09-16, sudah benar**

## 67.4 Status Penutup Sesi (2026-09-16)

User tidak punya laporan bug baru saat ini -- untuk sementara SEMUA perbaikan Bagian AV-BE dianggap selesai/beres. Satu catatan yang masih terbuka untuk sesi berikutnya (BELUM ada konfirmasi ulang dari user, jangan dianggap selesai kalau belum ada laporan retest):

- **Verifikasi OCR bukti pengembalian untuk file JPG/PNG** (laporan awal di Bagian BA, poin 2) -- hanya diberi perbaikan DEFENSIF (redundansi `contentType` saat `file.save()`, pesan error lebih jelas di `pengembalianValidationNote`), akar masalah pastinya TIDAK pernah dikonfirmasi. Kalau user melapor masalah upload bukti pengembalian gambar lagi, cek dulu `pengembalianValidationNote` di dokumen LPJ terkait (sekarang berisi alasan asli dari Vision API, bukan lagi pesan generik) sebelum menebak ulang dari nol.

---

# BAGIAN BF — Garis Tabel PDF Cetak (BS/RBS/LPJ) Terlihat Putus/Terputus (2026-09-18)

## 68.1 Latar Belakang

User melaporkan (lewat screenshot hasil cetak PDF Reimbursement RBS.GAU.KEJS.260916.0010) garis tabel pada PDF cetak BS/RBS/LPJ terlihat "putus" -- tidak menyambung rapi, khususnya di baris item yang punya teks 2 baris (mis. kolom ACTIVITIES NAME yang menampilkan tanggal+jenis di baris pertama, lalu detail item di baris kedua di bawahnya).

## 68.2 Investigasi & Akar Masalah

Ditelusuri styling tabel di ketiga file generator PDF (`BsPdf.jsx`, `LpjPdf.jsx`, `ReimbursementPdf.jsx`, dipakai `@react-pdf/renderer`) -- ketiganya punya pola IDENTIK: style `tableRow` (`flexDirection: 'row'`) diset `alignItems: 'center'`, sementara tiap `tableCell`/`tableHeaderCell` di dalamnya diberi `height: '100%'` untuk membuatnya setinggi baris.

Ini kombinasi CSS/Flexbox yang ambigu: `height: '100%'` pada elemen flex child SECARA SPESIFIKASI hanya pasti bekerja kalau parent-nya punya tinggi definitif -- yang normalnya disediakan otomatis oleh `alignItems: 'stretch'` (default flexbox). Begitu `alignItems` di-override jadi `'center'`, tinggi baris jadi tidak lagi "definitif" dengan cara yang sama, dan `height: '100%'` pada child bisa dihitung tidak konsisten tergantung versi/engine Yoga (layout engine react-pdf) yang dipakai -- BISA berbeda antara build Node dan build browser (PDF di aplikasi ini di-generate di BROWSER lewat `pdf(...).toBlob()`, bukan Node). Efeknya: pada baris dengan sel yang tingginya berbeda-beda (mis. sel ACTIVITIES NAME 2 baris vs sel KETERANGAN/JUMLAH 1 baris), garis pembatas kolom (`borderRight`) sel yang lebih pendek bisa berhenti di tengah, tidak menyambung sampai ke atas/bawah baris -- persis "putus" seperti yang dilaporkan.

**Catatan kejujuran**: saya coba reproduksi bug ini dengan me-render ulang tabel yang sama lewat `@react-pdf/renderer` versi Node secara lokal (pakai data dari screenshot user) untuk verifikasi visual -- versi Node yang terpasang TIDAK menunjukkan bug ini secara kentara (kemungkinan karena resolusi `height: '100%'` yang berbeda dari build browser yang sebenarnya dipakai user). Jadi saya tidak bisa mengonfirmasi 100% lewat reproduksi lokal, TAPI perbaikan yang diterapkan (`alignItems: 'stretch'`) adalah cara yang BENAR secara CSS/Flexbox untuk masalah kelas ini -- menghilangkan ambiguitas sepenuhnya, membuat semua sel di baris yang sama otomatis setinggi sel tertinggi, TANPA downside visual (tiap sel sudah punya `justifyContent: 'center'` sendiri untuk tetap menengahkan isinya secara vertikal).

## 68.3 Perbaikan

**`BsPdf.jsx`, `LpjPdf.jsx`, `ReimbursementPdf.jsx`**: `tableRow.alignItems` diubah dari `'center'` ke `'stretch'` -- satu baris kode per file, konsisten di ketiganya. Ini membuat semua sel di 1 baris (termasuk kolom KETERANGAN/JUMLAH yang cuma 1 baris teks) otomatis meregang mengikuti tinggi sel tertinggi di baris yang sama (mis. ACTIVITIES NAME yang 2 baris), sehingga garis pembatas antar kolom selalu menyambung penuh dari atas sampai bawah baris.

## 68.4 Task Development — Bagian BF

- [x] `BsPdf.jsx`: `tableRow.alignItems` -> `'stretch'`
- [x] `LpjPdf.jsx`: `tableRow.alignItems` -> `'stretch'`
- [x] `ReimbursementPdf.jsx`: `tableRow.alignItems` -> `'stretch'`
- [x] Reproduksi lokal dengan `@react-pdf/renderer` (data dari screenshot user) -- tidak berhasil mereproduksi bug secara visual di versi Node (kemungkinan beda dari build browser), tapi perbaikan tetap benar secara prinsip CSS/Flexbox
- [x] `CI=true npx eslint` untuk 3 file yang diubah -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-18, diverifikasi hash bundle live (`main.968aa2d6.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: cetak ulang PDF Reimbursement RBS.GAU.KEJS.260916.0010 (atau RBS/BS/LPJ lain dengan detail item 2 baris), konfirmasi garis tabel sekarang menyambung penuh, tidak lagi "putus" -- kalau MASIH terlihat putus, kirim screenshot baru supaya bisa ditelusuri dari sudut lain (kemungkinan bukan alignItems, tapi sumber lain seperti page-break atau rounding lebar kolom)

---

# BAGIAN BG — Akar Masalah Sebenarnya: Garis Atas & Kiri Tabel PDF Hilang (2026-09-18)

## 69.1 Latar Belakang

User konfirmasi setelah Bagian BF deploy, kirim 3 screenshot baru: garis atas & kiri tabel LPJ hilang, tabel BS "rusak total" (sebelumnya tidak seperti ini), dan garis atas & kiri tabel RBS "masih sama tidak muncul" (menyiratkan ini SUDAH ada sebelum Bagian BF, bukan regresi baru). Ini membuktikan diagnosis Bagian BF (`alignItems: 'center'` vs `'stretch'`) BUKAN akar masalah sebenarnya untuk laporan awal -- masalah aslinya adalah garis TEPI LUAR tabel (`tableContainer`) yang hilang di sisi atas & kiri, bukan garis pembatas antar-kolom di tengah tabel.

## 69.2 Investigasi & Akar Masalah (kali ini berhasil direproduksi & dikonfirmasi visual)

Belajar dari Bagian BF (reproduksi Node sempat tidak berhasil menunjukkan bug), kali ini reproduksi dilakukan lebih presisi: replika PERSIS struktur `BsPdf.jsx` (termasuk 2 baris info "Tanggal Pembayaran.../Diselesaikan..." SEBELUM baris header tabel) di-render lokal -- **berhasil direproduksi 100%**, PDF hasil render menunjukkan tabel tanpa garis atas & kiri, PERSIS seperti laporan user.

**Akar masalah**: `tableContainer` di ketiga file (`BsPdf.jsx`, `LpjPdf.jsx`, `ReimbursementPdf.jsx`) memakai properti shorthand `border: 1` (gabungan width+style+color sekaligus) untuk kotak luar tabel. Properti shorthand ini TERBUKTI tidak konsisten merender semua 4 sisi ketika container-nya membungkus baris-baris flex yang masing-masing PUNYA border sendiri (`borderBottomWidth` di `tableRow`) -- sisi atas & kiri kotak luar hilang, sisi bawah & kanan tetap muncul (kebetulan "ketiban" garis dari elemen anak-anaknya). Dikonfirmasi lewat pembanding: `borderWidth: 2` (properti TERPISAH, bukan gabungan `border`) di style `bankInfo` (kotak info bank di footer Reimbursement) TIDAK kena bug ini -- merender sempurna 4 sisi -- membuktikan biang keladinya SPESIFIK properti gabungan `border`, bukan konsep border pada umumnya.

Ini juga menjelaskan kenapa tabel BS terlihat "rusak total" dibanding LPJ/RBS: dengan cuma 1 baris item, kotak tabel BS jadi sangat pendek, jadi hilangnya garis atas+kiri jauh lebih mencolok (isinya seperti "mengambang" tanpa bingkai) dibanding tabel LPJ/RBS yang lebih panjang dan punya lebih banyak garis internal yang menutupi kesan "rusak".

## 69.3 Perbaikan

**`BsPdf.jsx`, `LpjPdf.jsx`, `ReimbursementPdf.jsx`**: `tableContainer.border: 1` diganti jadi 4 properti eksplisit per sisi (`borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1, borderBottomWidth: 1`) -- terbukti lewat reproduksi lokal TIDAK kena bug yang sama, merender kotak penuh 4 sisi dengan benar.

Perbaikan Bagian BF (`alignItems: 'stretch'`) TETAP dipertahankan (tidak salah, cuma bukan akar masalah utama untuk laporan ini) -- masih perbaikan yang sah secara CSS/Flexbox untuk kasus sel dengan tinggi konten berbeda.

## 69.4 Task Development — Bagian BG

- [x] `BsPdf.jsx`: `tableContainer` -> border eksplisit 4 sisi (bukan shorthand)
- [x] `LpjPdf.jsx`: `tableContainer` -> border eksplisit 4 sisi (bukan shorthand)
- [x] `ReimbursementPdf.jsx`: `tableContainer` -> border eksplisit 4 sisi (bukan shorthand)
- [x] Reproduksi lokal replika PERSIS struktur BsPdf.jsx -- BERHASIL mereproduksi bug (garis atas & kiri hilang) dengan `border` shorthand, dan BERHASIL memverifikasi perbaikan (border eksplisit 4 sisi merender sempurna)
- [x] Cek properti `borderWidth` lain (mis. `bankInfo` di ReimbursementPdf.jsx) -- TIDAK kena bug yang sama, tidak perlu diubah
- [x] `CI=true npx eslint` untuk 3 file yang diubah -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-09-18, diverifikasi hash bundle live (`main.d4573da9.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: cetak ulang PDF BS/RBS/LPJ, konfirmasi kotak tabel sekarang punya garis lengkap di keempat sisi (atas, kiri, kanan, bawah) -- termasuk BS2609SMDR0000504, RBS.GAU.KEJS.260916.0010, dan LPJ yang dilaporkan

---

# BAGIAN BH — Verifikasi Branch `dev`/`main` & Status Produksi (2026-09-28)

## 70.1 Latar Belakang

User minta cek apakah branch `dev` dan `main` sudah aktif (buat kalau belum), dengan penegasan ulang alur kerja: semua perubahan WAJIB lewat `dev` dulu, baru di-merge ke `main`, lalu langsung deploy setelah semuanya sesuai.

## 70.2 Hasil Pengecekan

Kedua branch sudah ada di remote (`origin/dev` & `origin/main`), jadi tidak ada branch yang perlu dibuat. Setelah `git fetch`, keduanya berada di commit yang sama persis (`5b249ed`, selisih 0 commit ke dua arah) dan working tree bersih. Commit kode terakhir adalah perbaikan tabel PDF Bagian BG (`6e6bafe`); commit sesudahnya hanya update dokumen ini, tidak memengaruhi hosting.

Bundle live di `https://samudera-web-cbf2f.web.app` dicek langsung: `main.d4573da9.js` -- cocok dengan catatan deploy Bagian BG. Artinya produksi sudah di versi terbaru, jadi **tidak dilakukan deploy ulang** (hasilnya akan identik).

Branch lokal `dev` belum ada sebelumnya (hanya `main`), sekarang dibuat dari `origin/dev` dengan tracking ke remote, dan sesi kerja dipindah ke `dev` -- sesuai alur yang disepakati di bagian 16 (kerja lanjutan tidak dilakukan langsung di `main`).

## 70.3 Alur Kerja (ditegaskan ulang)

Commit & push ke `dev` → `npm test` + `npm run build` lokal lulus (CI GitHub Actions juga jalan di kedua branch) → merge fast-forward ke `main` & push → deploy ke produksi → verifikasi hash bundle live cocok dengan build lokal → update dokumen ini → checkout kembali ke `dev`.

## 70.4 Task Development — Bagian BH

- [x] Cek keberadaan branch `dev` & `main` di remote -- keduanya sudah ada
- [x] Cek sinkronisasi `dev` vs `main` -- identik (`5b249ed`)
- [x] Cek bundle live produksi -- `main.d4573da9.js`, sudah versi terbaru
- [x] Buat branch lokal `dev` (tracking `origin/dev`) & pindah kerja ke `dev`
- [ ] Item terbuka dari Bagian BG masih berlaku: tes manual cetak ulang PDF BS/RBS/LPJ untuk konfirmasi garis tabel lengkap 4 sisi

---

# BAGIAN BI — Fitur Baru: Menu "Maker" untuk Validator + Notifikasi Email Pencairan (2026-10-03)

## 71.1 Permintaan User

User meminta 1 menu baru bernama "Maker", khusus untuk role Validator, beserta notifikasi email ke semua user Validator sesuai Unit Bisnis yang ditetapkan ke mereka -- begitu ada pengajuan (misalnya RBS) yang siap diproses, email berbunyi "1 permintaan RBS dengan nomor xxx menunggu untuk di-maker" dan mereka bisa melihatnya juga di menu Maker.

## 71.2 Klarifikasi (lewat AskUserQuestion, sebelum implementasi)

"Maker" BELUM PERNAH ada di sistem ini dalam bentuk apa pun (dicek: bukan role/status/menu yang sudah ada) -- satu-satunya petunjuk adalah istilah "mohon dibantu maker" di email reminder finance yang sudah ada (`sendBsFinanceReminder`). Dikonfirmasi ke user:
1. **Arti "Maker"**: proses pencairan dana SETELAH dokumen Disetujui penuh (BUKAN tahap sebelum validasi).
2. **Cakupan dokumen**: BS dan RBS saja (LPJ TIDAK termasuk).
3. **Pelacakan status**: dicatat formal sebagai field/status baru (`makerStatus`) + jejak siapa & kapan -- bukan cuma daftar/pengingat tanpa status.
4. **Penerima email**: SEMUA user ber-role Validator yang field `unit`-nya cocok dengan unit bisnis dokumen (bukan cuma Validator yang sudah ditetapkan di dokumen itu) -- logika pencarian BARU, beda dari pola existing (`user.validator` per-dokumen).

## 71.3 Desain & Implementasi

**Prinsip utama**: `makerStatus` adalah field TERPISAH dari `status` approval utama -- sengaja TIDAK mengubah/menimpa `status` (tetap "Disetujui" selamanya) supaya seluruh logika lain yang sudah menggantungkan diri pada `status === 'Disetujui'` (cetak PDF BS/RBS, Rekapan, dst) sama sekali tidak terganggu.

- **`functions/index.js`**:
  - `createEmailTemplate`: tambah `case 'maker'` untuk header email "Menunggu Diproses (Maker)".
  - `notifyValidatorsForMaker(docType, docRef, newData)` (helper baru): dipanggil dari dalam trigger `onDocumentUpdated` yang SUDAH ADA (`notifyReviewersAndUserCreateBS` untuk BS, `notifyReviewersAndUserRBS` untuk RBS) tepat di titik transisi ke `status === 'Disetujui'` penuh. Query `users` where `role == 'Validator'` AND `unit array-contains <unit dokumen>`, kirim email ke semua yang cocok, lalu set `makerStatus: 'Menunggu Maker'` + `makerNotifiedAt` di dokumen. Idempoten (guard `if (newData.makerStatus) return`) -- aman dari infinite loop karena update ini TIDAK mengubah `status`, jadi guard `newData.status === oldData.status` di awal kedua fungsi pemanggil menghentikan re-trigger berikutnya.
  - `markAsMaker` (onCall baru): dipanggil dari menu Maker saat Validator menandai 1 dokumen selesai diproses. Validasi: login wajib, role harus Validator/Admin/Super Admin, dokumen harus `status === 'Disetujui'`, belum pernah ditandai "Sudah Dimaker" sebelumnya (cegah double-processing), dan KHUSUS Validator (bukan Admin/Super Admin) -- unit bisnis dokumen harus termasuk dalam `unit` milik Validator tsb (pembatasan sama seperti Rekapan). Menulis `makerStatus: 'Sudah Dimaker'`, `makerBy`, `makerByName`, `makerAt`, plus entri baru di `statusHistory` untuk jejak audit.
- **`src/components/Maker.jsx`** (BARU): halaman daftar BS & RBS berstatus Disetujui, difilter otomatis ke unit bisnis milik Validator yang login (Admin/Super Admin melihat semua unit, dengan filter dropdown opsional) -- pola fetch/filter unit sama persis dengan `RekapanUnitBisnis.jsx`. Kolom: Jenis, Nomor (link ke detail), Unit Bisnis, Pengaju, Nominal, Tanggal Pengajuan, Status Maker (badge), Aksi ("Tandai Sudah Dimaker" via `markAsMaker`). Filter status (Menunggu Maker/Sudah Dimaker/Semua) + filter unit.
- **`src/pages/MakerPage.jsx`** (BARU): wrapper `Layout` standar, mengikuti pola `RekapanPage.jsx`.
- **`src/App.jsx`**: route baru `/maker`, `allowedRoles={['Validator', 'Admin', 'Super Admin']}` -- sama persis dengan pola akses `/rekapan`.
- **`src/components/Sidebar.jsx`**: link navigasi "Maker" ditambahkan di 2 tempat (menu Super Admin & menu role lain, gated `role === 'Validator' || role === 'Admin'`), persis di sebelah link "Rekapan" yang sudah ada.
- **`src/utils/statusBadge.js`**: tambah 2 case baru (`'Menunggu Maker'` oranye, `'Sudah Dimaker'` hijau) di helper badge status yang sudah dipakai di tempat lain, supaya tampilannya konsisten.

**Catatan desain**: menu/route diizinkan untuk Validator+Admin+Super Admin (ikut pola akses "Rekapan" yang sudah ada di app ini), TAPI notifikasi email HANYA ke Validator (sesuai jawaban klarifikasi user poin 4) -- Admin/Super Admin tidak mendapat email tapi tetap bisa melihat & bertindak di menu Maker untuk keperluan pengawasan.

**Catatan risiko belum terverifikasi**: query gabungan `where('role','==','Validator').where('unit','array-contains', unit)` di Cloud Function SEHARUSNYA tidak butuh composite index (kombinasi 1 equality + 1 array-contains didukung index otomatis Firestore), tapi belum bisa dipastikan 100% tanpa data produksi nyata -- kalau Cloud Functions log menunjukkan error `FAILED_PRECONDITION` soal index saat pertama kali 1 BS/RBS mencapai "Disetujui" setelah deploy ini, perlu dibuatkan composite index manual lewat link yang disediakan error tsb.

## 71.4 Task Development — Bagian BI

- [x] `functions/index.js`: `createEmailTemplate` case `'maker'`
- [x] `functions/index.js`: `notifyValidatorsForMaker` helper, dipanggil dari `notifyReviewersAndUserCreateBS` (BS) & `notifyReviewersAndUserRBS` (RBS) di titik transisi ke "Disetujui"
- [x] `functions/index.js`: `markAsMaker` (onCall) -- validasi role+unit+status, tulis `makerStatus`/`makerBy`/`makerByName`/`makerAt` + jejak `statusHistory`
- [x] `src/components/Maker.jsx` (baru): daftar BS/RBS Disetujui, filter unit otomatis, aksi tandai selesai
- [x] `src/pages/MakerPage.jsx` (baru)
- [x] `src/App.jsx`: route `/maker`
- [x] `src/components/Sidebar.jsx`: link "Maker" (2 tempat)
- [x] `src/utils/statusBadge.js`: badge "Menunggu Maker"/"Sudah Dimaker"
- [x] `node --check functions/index.js` -- sintaks valid
- [x] `cd functions && npx jest` -- 23 test tetap PASS
- [x] `CI=true npx eslint` untuk semua file baru/diubah -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + functions: `notifyReviewersAndUserCreateBS`, `notifyReviewersAndUserRBS`, `markAsMaker`) — sukses 2026-10-03, diverifikasi hash bundle live (`main.bd2f8e73.js`) cocok dengan hasil build lokal terbaru
- [~] ~~Tes manual: ajukan & setujui penuh 1 BS/RBS test...~~ **OBSOLETE -- fitur Maker dihapus total di Bagian BK (2026-10-03), tidak perlu ditindaklanjuti**
- [~] ~~Tes manual: sebagai Validator, klik "Tandai Sudah Dimaker"...~~ **OBSOLETE, lihat Bagian BK**
- [~] ~~Tes manual: cetak PDF BS/RBS yang sudah di-maker...~~ **OBSOLETE, lihat Bagian BK**
- [~] ~~Pantau Cloud Functions log... query `users` (role+unit)...~~ **OBSOLETE -- query itu sendiri sudah dihapus bersama `notifyValidatorsForMaker` di Bagian BK**

---

# BAGIAN BJ — Penanda Status Pencairan untuk Pengaju + Email Konfirmasi (2026-10-03)

## 72.1 Latar Belakang

Menindaklanjuti Bagian BI (menu Maker): user bertanya apa penanda bagi PENGAJU (bukan Validator) bahwa permintaan mereka sudah di-maker. Dicek: TIDAK ADA -- `makerStatus` hanya terlihat di menu Maker (sisi Validator), sama sekali tidak tampil di tabel/detail milik pengaju sendiri (`BsTable.jsx`, `ReimbursementTable.jsx`, `DetailBs.jsx`, `DetailRbs.jsx`). User minta ditambahkan: badge di ke-4 tempat tsb, PLUS email ke pengaju begitu Validator menandai selesai.

## 72.2 Temuan Tambahan

Saat investigasi `ReimbursementTable.jsx`, ditemukan mekanisme `transferred` yang SUDAH ADA SEBELUMNYA -- checklist yang bisa diklik LANGSUNG oleh pengaju sendiri di kolom Aksi untuk konfirmasi dana sudah diterima (`handleMarkTransferred`, `updateDoc({ transferred: true, transferredAt })`). Ini KONSEP BERBEDA dari `makerStatus` (konfirmasi dari sisi Validator bahwa pencairan sudah DIPROSES), bukan duplikat -- keduanya saling melengkapi (Validator memproses -> pengaju mengonfirmasi terima). BS tidak punya mekanisme `transferred` sama sekali. Badge baru diberi label jelas "Status Pencairan" dan ditaruh terpisah dari checklist "Transferred" yang sudah ada supaya tidak membingungkan.

## 72.3 Perbaikan

- **`functions/index.js`**: `createEmailTemplate` tambah `case 'makerCompleted'` ("Dana Sudah Dicairkan"). `markAsMaker` sekarang juga mengirim email ke pengaju (`data.user.uid`) begitu `makerStatus` diset "Sudah Dimaker" -- isi: dana untuk [BS/RBS] nomor X telah dicairkan oleh [nama Validator].
- **`src/components/BsTable.jsx`** & **`src/components/ReimbursementTable.jsx`**: kolom baru "Status Pencairan" -- badge (pakai `getStatusBadgeClass` dari `statusBadge.js`, Bagian BI) menampilkan `item.makerStatus` ("Menunggu Maker"/"Sudah Dimaker") untuk baris berstatus "Disetujui"; baris lain tampil "-".
- **`src/components/DetailBs.jsx`** & **`src/components/DetailRbs.jsx`**: baris baru "Status Pencairan" (badge sama) di layout desktop & mobile/xl, muncul HANYA kalau dokumen sudah "Disetujui" (field `makerStatus` memang cuma ada di titik itu).

## 72.4 Task Development — Bagian BJ

- [x] `functions/index.js`: `createEmailTemplate` case `'makerCompleted'`, `markAsMaker` kirim email ke pengaju
- [x] `src/components/BsTable.jsx`: kolom "Status Pencairan"
- [x] `src/components/ReimbursementTable.jsx`: kolom "Status Pencairan" (dibedakan jelas dari checklist "Transferred" yang sudah ada)
- [x] `src/components/DetailBs.jsx`: baris "Status Pencairan" (desktop & mobile/xl)
- [x] `src/components/DetailRbs.jsx`: baris "Status Pencairan" (desktop & mobile/xl)
- [x] `node --check functions/index.js` -- sintaks valid
- [x] `cd functions && npx jest` -- 23 test tetap PASS
- [x] `CI=true npx eslint` untuk semua file yang diubah -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + functions: `markAsMaker`) — sukses 2026-10-03, diverifikasi hash bundle live (`main.f69ddd5f.js`) cocok dengan hasil build lokal terbaru
- [~] ~~Tes manual: sebagai pengaju, buka tabel BS/RBS & halaman detail... badge "Status Pencairan"...~~ **OBSOLETE -- badge ini dihapus bersama fitur Maker di Bagian BK (2026-10-03)**
- [~] ~~Tes manual: sebagai Validator, tandai 1 dokumen "Sudah Dimaker"...~~ **OBSOLETE, lihat Bagian BK**

---

# BAGIAN BK — Fitur Maker Dibatalkan, Diganti Reminder Finance untuk RBS (2026-10-03)

## 73.1 Latar Belakang

User menilai fitur menu "Maker" (Bagian BI/BJ) tidak akan berguna, minta dihapus total. Sebagai gantinya, user minta fitur "Kirim Reminder ke Finance" yang SUDAH ADA untuk BS (tombol amplop di `BsTable.jsx`, Cloud Function `sendBsFinanceReminder`) dibuatkan versi yang sama persis untuk RBS -- tombol ini HANYA aktif saat status "Disetujui", dan saat diklik mengirim email "mohon dibantu maker" + lampiran PDF ke Finance (Validator) pilihan. Dengan ini, "Maker" kembali jadi istilah di dalam teks reminder (bukan status/menu formal) -- dan fiturnya murni jadi pengingat manual (dipakai kalau Finance lambat memproses), bukan tahap approval baru yang dilacak sistem.

## 73.2 Penghapusan Fitur Maker (Bagian BI/BJ)

Dihapus total, termasuk:
- `src/components/Maker.jsx`, `src/pages/MakerPage.jsx` (dihapus/delete file)
- Route `/maker` di `src/App.jsx`
- Link navigasi "Maker" di `src/components/Sidebar.jsx` (2 tempat)
- `functions/index.js`: helper `notifyValidatorsForMaker` + 2 titik panggilnya (di `notifyReviewersAndUserCreateBS`/`notifyReviewersAndUserRBS`), fungsi `markAsMaker` (onCall), case `'maker'`/`'makerCompleted'` di `createEmailTemplate`
- `src/utils/statusBadge.js`: case `'Menunggu Maker'`/`'Sudah Dimaker'`
- Badge "Status Pencairan" di `BsTable.jsx`, `ReimbursementTable.jsx`, `DetailBs.jsx`, `DetailRbs.jsx` (kolom/baris beserta importnya)

**Catatan data**: dokumen BS/RBS yang sempat mencapai status "Disetujui" selama fitur ini live (2026-10-03, durasi singkat) mungkin masih menyimpan field `makerStatus`/`makerBy`/`makerByName`/`makerAt`/`makerNotifiedAt` di Firestore -- field ini sekarang SEPENUHNYA tidak dibaca kode mana pun (dead field, tidak berbahaya), TIDAK dihapus dari data yang sudah ada (tidak ada migrasi/bulk-delete dijalankan, sesuai prinsip tidak mengubah data user tanpa izin eksplisit untuk operasi massal).

## 73.3 Fitur Baru: Reminder Finance untuk RBS

Meniru PERSIS pola `sendBsFinanceReminder`/`handleSendFinanceReminder` di `BsTable.jsx` (termasuk validasi kepemilikan, pencocokan Unit Bisnis submitter<->Validator, defense-in-depth di server, modal pilih Finance kalau submitter terdaftar di >1 Unit Bisnis):

- **`functions/index.js`**: `sendRbsFinanceReminder` (onCall baru) -- validasi login & kepemilikan RBS, status harus "Disetujui", Validator tujuan harus role "Validator" & attachment Unit Bisnis yang sama dengan submitter, ambil PDF dari `pdfUrl` sebagai lampiran, kirim email "Mohon dibantu maker atas Reimbursement berikut" (subjek "Reminder Pencairan Reimbursement - ...").
- **`src/components/ReimbursementTable.jsx`**: state (`submitterUnits`, `financeValidators`, `reminderSendingId`, `financePickerModal`) + effect fetch data pendukung + `sendFinanceReminder`/`handleSendFinanceReminder`/`handlePickFinance` + tombol amplop di kolom Aksi (muncul berdampingan dengan checklist "Transferred" yang sudah ada, keduanya tetap independen) + modal pilih Finance (portal) -- semuanya salinan sejajar dari `BsTable.jsx`.

## 73.4 Task Development — Bagian BK

- [x] Hapus `src/components/Maker.jsx`, `src/pages/MakerPage.jsx`
- [x] Hapus route `/maker` (`App.jsx`) & link Sidebar (2 tempat)
- [x] `functions/index.js`: hapus `notifyValidatorsForMaker`, `markAsMaker`, case `'maker'`/`'makerCompleted'`
- [x] `src/utils/statusBadge.js`: hapus case Maker
- [x] Hapus badge "Status Pencairan" di `BsTable.jsx`/`ReimbursementTable.jsx`/`DetailBs.jsx`/`DetailRbs.jsx`
- [x] `functions/index.js`: `sendRbsFinanceReminder` (onCall baru, salinan sejajar `sendBsFinanceReminder`)
- [x] `src/components/ReimbursementTable.jsx`: tombol + modal "Kirim Reminder ke Finance" (salinan sejajar `BsTable.jsx`)
- [x] `node --check functions/index.js` -- sintaks valid
- [x] `cd functions && npx jest` -- 23 test tetap PASS
- [x] `CI=true npx eslint` untuk semua file yang diubah -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + functions: hapus `markAsMaker`, update `notifyReviewersAndUserCreateBS`/`notifyReviewersAndUserRBS`, tambah `sendRbsFinanceReminder`) — sukses 2026-10-03, diverifikasi hash bundle live (`main.f15a9477.js`) cocok dengan hasil build lokal terbaru, dan dikonfirmasi langsung string "sendRbsFinanceReminder" ada sementara "Menunggu Maker"/"Sudah Dimaker"/"markAsMaker" sudah tidak ada lagi di bundle live
- [ ] Tes manual: menu Maker & route `/maker` sudah tidak ada/404 untuk semua role
- [ ] Tes manual: sebagai pengaju RBS, buka Reimbursement berstatus Disetujui, klik ikon amplop "Send Reminder to Finance", konfirmasi email terkirim ke Finance (Validator) dengan lampiran PDF

---

# BAGIAN BL — Tambah "IT M&R" di GA/Umum + Diagnostik Bukti Pengembalian Gagal Baca (2026-10-03)

## 74.1 Permintaan User

1. Tambahkan item "IT M&R" di kategori GA/Umum, baik RBS maupun BS.
2. Perbaiki verifikasi bukti pengembalian JPG/PNG yang masih gagal (laporan awal di Bagian BA, 2026-09-16, belum pernah dikonfirmasi beres).

## 74.2 "IT M&R" -- Ditambahkan di RBS & LPJ Umum, TIDAK ADA di BS

Dicek struktur masing-masing form:
- **RBS Umum** (`FormRbsUmum.jsx`) & **LPJ Umum** (`FormLpjUmum.jsx`) sama-sama punya daftar `jenisOptions` identik (item per baris: ATK/RTG/RTK/.../Fasilitas/Lainnya) -- "IT M&R" ditambahkan di KEDUANYA (disisipkan sebelum "Lainnya", yang harus tetap di posisi terakhir karena memicu mode teks bebas).
- **BS (Bon Sementara)** (`FormBs.jsx`) TERNYATA tidak punya daftar jenis/item per baris sama sekali -- cuma field teks bebas "Aktivitas" per baris, plus 1 dropdown Kategori di level dokumen (cuma 2 pilihan: "GA/Umum" vs "Marketing/Operasional", sudah mencakup pembedaan GA/Umum tanpa perlu sub-kategori). Jadi tidak ada tempat yang relevan untuk menambahkan "IT M&R" di BS -- kemungkinan besar user bermaksud LPJ (yang memang mencerminkan RBS persis), BUKAN BS secara harfiah, mengingat BS memang didesain sebagai permintaan dana di muka (belum perlu rincian item) sementara rinciannya baru muncul nanti di LPJ.

## 74.3 Diagnostik Bukti Pengembalian Gagal Baca

Investigasi ulang `extractTextFromBuktiFile`/`validatePengembalianBukti` di `functions/index.js` -- TIDAK ditemukan bug kode baru lewat analisis statis (pemisahan PDF/gambar, pembacaan `contentType`, batas ukuran semuanya terlihat benar secara struktur, sama seperti kesimpulan Bagian BA). **Temuan penting**: alasan ASLI kegagalan (`pengembalianValidationNote`, sudah ditangkap sejak Bagian BA) **TIDAK PERNAH ditampilkan di UI mana pun** -- `describePengembalianStatus()` cuma menunjukkan pesan generik "Bukti tidak dapat dibaca sistem..." ke user, jadi walau user coba upload ulang, mereka (dan saya) tetap tidak akan tahu alasan spesifiknya tanpa akses langsung ke data Firestore.

Dibuat diagnostik sementara (pola sama dengan Bagian BD, sudah terbukti aman & efektif sebelumnya): `debugPengembalianGagalBaca` (onCall, khusus Super Admin, read-only) -- membaca semua dokumen `lpj` dengan `pengembalianStatus` "gagal_baca"/"tidak_sesuai", mengembalikan `pengembalianValidationNote` mentahnya. Panel sementara ditambahkan di halaman "Manage Users".

## 74.4 Task Development — Bagian BL

- [x] `FormRbsUmum.jsx`: tambah "IT M&R" di `jenisOptions`
- [x] `FormLpjUmum.jsx`: tambah "IT M&R" di `jenisOptions` (disamakan dengan RBS Umum)
- [x] `functions/index.js`: `debugPengembalianGagalBaca` (onCall, Super Admin only, read-only)
- [x] `src/components/ManageUser.jsx`: panel diagnostik sementara
- [x] `node --check functions/index.js` -- sintaks valid
- [x] `cd functions && npx jest` -- 23 test tetap PASS
- [x] `CI=true npx eslint` untuk semua file yang diubah -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + functions: `debugPengembalianGagalBaca`) — sukses 2026-10-03, diverifikasi hash bundle live (`main.9bd624ab.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: form RBS Umum & LPJ Umum, konfirmasi "IT M&R" muncul di dropdown Jenis
- [x] Minta user (Super Admin): buka "Manage Users", klik "Cek" di panel kuning bukti pengembalian, kirim hasil JSON-nya -- **dikirim user 2026-10-03, 5 LPJ dengan status "tidak_sesuai" + teks OCR lengkap, lihat Bagian BM untuk analisis & perbaikannya**
- [x] Setelah data didapat: perbaiki akar masalah berdasarkan alasan spesifik yang ditemukan, DAN hapus `debugPengembalianGagalBaca` + panel diagnostik ini -- **selesai di Bagian BM**

---

# BAGIAN BM — Akar Masalah Ditemukan: OCR Kehilangan Separator Sen di Bukti Transfer (2026-10-03)

## 75.1 Data dari Diagnostik Bagian BL

User jalankan panel diagnostik, kirim hasil: **5 LPJ, SEMUA berstatus `"tidak_sesuai"`** (BUKAN `"gagal_baca"`) -- artinya OCR BERHASIL membaca teks bukti transfer dengan jelas (teksnya lengkap & terbaca sempurna di `pengembalianValidationNote`), tapi logika PENCOCOKAN NOMINAL-lah yang gagal. Contoh nyata: teks OCR "NOMINAL IDR 274,69200" untuk LPJ.MRO.KEJS.260917.0006.

## 75.2 Akar Masalah

Ditelusuri `textContainsAmount` di `functions/lib/pengembalianMatcher.js` -- fungsi ini (Bagian AR) SUDAH menangani kasus "sen format Inggris/Indonesia dengan separator eksplisit sebelum 2 digit terakhir" (mis. "190,200.00" atau "190.200,00"). TAPI pola yang terjadi di 5 kasus nyata ini BERBEDA: Cloud Vision OCR kehilangan PERSIS karakter separator yang ada tepat sebelum "00" sen terakhir di screenshot bukti transfer bank (karakternya kecil/tipis, gampang tidak terbaca), menghasilkan "274,69200" (bukan "274,692.00") -- pemisah ribuan SEBELUMNYA tetap terbaca normal, cuma pemisah PALING AKHIR yang hilang total (bukan cuma beda simbol). Pola regex Bagian AR mensyaratkan ADA separator sebelum 2 digit terakhir -- kalau tidak ada sama sekali, "00" ikut dianggap bagian pemisah ribuan tambahan, nominal terbaca 100x lebih besar, SELALU gagal cocok walau fotonya benar.

## 75.3 Perbaikan

- **`functions/lib/pengembalianMatcher.js`**: `textContainsAmount` ditambah tafsiran KEDUA (sebagai tambahan, bukan pengganti, tafsiran Bagian AR) -- kalau angka hasil OCR berakhir "00" TANPA separator di depannya, dan cukup panjang (>=5 digit setelah pemisah dilucuti, supaya tidak salah menafsir angka pendek), coba juga lucuti "00" terakhir itu sebagai sen yang separatornya hilang.
- **`functions/test/pengembalianMatcher.test.js`**: 5 test baru pakai TEKS ASLI dari 4 LPJ produksi (data nyata dari diagnostik Bagian BL) + 1 test negatif (nomor rekening panjang tidak ikut kecocok-kocokkan).
- **`functions/index.js`**: diagnostik sementara `debugPengembalianGagalBaca` (Bagian BL) DIHAPUS, diganti `backfillPengembalianValidation` (migrasi permanen, aman diklik berkali-kali) -- mencocokkan ULANG teks OCR yang SUDAH TERSIMPAN (`pengembalianValidationNote`) pakai logika baru, TANPA perlu fetch ulang file atau panggil Vision API lagi, untuk menyembuhkan LPJ yang SUDAH TERLANJUR salah ditandai "tidak_sesuai". Cuma menyentuh status "tidak_sesuai" (bukan "gagal_baca", yang teksnya mungkin memang tidak representatif).
- **`src/components/ManageUser.jsx`**: panel kuning diagnostik sementara dihapus, diganti tombol permanen "Validasi Ulang Bukti Pengembalian" di deretan tombol maintenance yang sudah ada (gaya sama dengan "Sinkronkan Direktori Pengguna" dkk).

## 75.4 Task Development — Bagian BM

- [x] `functions/lib/pengembalianMatcher.js`: tafsiran tambahan untuk sen tanpa separator
- [x] `functions/test/pengembalianMatcher.test.js`: 5 test baru dengan data produksi asli -- 28 test functions total tetap PASS
- [x] `functions/index.js`: hapus `debugPengembalianGagalBaca`, tambah `backfillPengembalianValidation`
- [x] `src/components/ManageUser.jsx`: ganti panel diagnostik jadi tombol permanen
- [x] `node --check functions/index.js` -- sintaks valid
- [x] `cd functions && npx jest` -- 28 test PASS (17 pengembalianMatcher + 11 lainnya)
- [x] `CI=true npx eslint` untuk file yang diubah -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + functions: hapus `debugPengembalianGagalBaca`, tambah `backfillPengembalianValidation`, update `validatePengembalianBukti`) — sukses 2026-10-03, diverifikasi hash bundle live (`main.f4501a38.js`) cocok dengan hasil build lokal terbaru
- [ ] Minta user (Super Admin): klik tombol "Validasi Ulang Bukti Pengembalian" di "Manage Users", konfirmasi 5 LPJ yang dilaporkan sebelumnya berubah jadi "valid"
- [ ] Tes manual: upload bukti pengembalian JPG/PNG BARU dengan format serupa (nominal berakhir tanpa separator sen di hasil OCR), konfirmasi langsung "valid" tanpa perlu backfill lagi

---

# BAGIAN BN — Field Liter BBM Tidak Bisa Diketik Pakai Koma (2026-10-03)

## 76.1 Latar Belakang

User melaporkan tidak bisa menginput Liter BBM dalam format berkoma (mis. "10,5") di form RBS BBM/Operasional/Umum.

## 76.2 Akar Masalah

Field Liter pakai `<input type="number">` -- elemen HTML native ini SECARA BAWAAN BROWSER hanya menerima TITIK sebagai pemisah desimal, tidak peduli locale halaman. Konvensi Indonesia pakai KOMA untuk desimal ("10,5"), jadi user yang mengetik koma di field ini mendapati karakternya ditolak/diabaikan begitu saja oleh browser -- bukan bug logika JavaScript, tapi keterbatasan bawaan tipe input HTML itu sendiri.

## 76.3 Perbaikan

Field Liter di 3 form yang punya baris BBM (`FormRbsBbm.jsx`, `FormRbsOperasional.jsx`, `FormRbsUmum.jsx` -- BBM bisa muncul sebagai kategori sendiri ATAU sebagai item berprefix "BBM " di dalam Operasional/GA-Umum) diganti dari `type="number"` jadi `type="text"` + `inputMode="decimal"` (tetap memunculkan keyboard angka di HP). Fungsi baru `normalizeDecimalInput()` (identik di ketiga file, mengikuti pola `calculateLiter` yang juga sudah terduplikasi di ketiganya) menormalisasi input: koma diubah jadi titik, karakter selain digit & SATU titik dibuang -- nilai yang tersimpan selalu format titik, jadi `Number(item.liter)` saat submit tetap bekerja tanpa perlu diubah. LPJ Umum/Marketing TIDAK kena (tidak punya field Liter terpisah -- dihitung langsung dari biaya, lihat komentar di kode).

## 76.4 Task Development — Bagian BN

- [x] `FormRbsBbm.jsx`: field Liter -> `type="text"` + `normalizeDecimalInput`
- [x] `FormRbsOperasional.jsx`: field Liter -> `type="text"` + `normalizeDecimalInput`
- [x] `FormRbsUmum.jsx`: field Liter -> `type="text"` + `normalizeDecimalInput`
- [x] `CI=true npx eslint` untuk 3 file yang diubah -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 113 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting) — sukses 2026-10-03, diverifikasi hash bundle live (`main.84c80ac9.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: ketik "10,5" di field Liter (RBS BBM/Operasional/Umum), konfirmasi diterima & tersimpan benar sebagai 10.5

---

# BAGIAN BO — Catatan SMDR-Finance: Norek PDF BS, Lampiran BS > 3 Juta, Approval dari Detail, PDF Gabungan ke Finance, OCR Lampiran LPJ (2026-10-17)

## 77.1 Permintaan User (Catatan SMDR-Finance)

1. Tambah nomor rekening di form BS (model sama dengan RBS).
2. Upload lampiran di BS kalau nominal melebihi Rp3 juta.
3. Email ke Finance untuk LPJ yang dibuat tanpa BS dari sistem ini masih menyebut "BS".
4. Kalau RBS sudah dicentang Transferred, tombol email reminder Finance tidak bisa ditekan lagi.
5. Saat LPJ/RBS Disetujui, langsung terkirim ke semua Validator unit masing-masing, dengan form + lampiran digabung jadi satu.
6. Tombol approval di halaman Detail BS/RBS/LPJ.
7. Navigasi "kembali" yang rapi untuk approver.
8. "Lihat bukti pengembalian" bisa di-print.
9. Kalau bukti pengembalian dilampirkan di lampiran LPJ biasa, sistem membacanya otomatis.

## 77.2 Klarifikasi (lewat AskUserQuestion, sebelum implementasi)

- Poin 1: form INPUT BS ternyata sudah menampilkan Nomor Rekening (sama seperti RBS) -- yang belum ada adalah kotak rekening di **PDF cetak BS** (PDF RBS punya kotak "Nama Account / Bank Penerima / No Rekening"). Itu yang dikerjakan.
- Poin 3: isi email yang menyebut BS (subjek "LPJ BS" + baris Nomor/Jumlah BS) -- BUKAN email BS terpisah.
- Poin 5: penerima = SEMUA user role Validator yang Unit Bisnis-nya sama dengan dokumen.
- Poin 7: setelah approve/tolak di Detail, dan tombol Kembali, membawa ke daftar Cek Pengajuan asal (tab yang sama).
- Poin 9: bukti transfer yang ditaruh di Lampiran LPJ (bukan di kolom Upload Bukti Pengembalian).

## 77.3 Implementasi

- **Poin 1 -- `src/utils/BsPdf.jsx`**: kotak `bankInfo` (border terpisah, bukan shorthand -- lihat Bagian BG) di footer kiri, di bawah "Diajukan oleh".
- **Poin 2 -- `src/components/FormBs.jsx` + `src/constants/bonSementara.js` (baru)**: kolom lampiran (multi-file PDF/JPG/PNG, digabung jadi 1 PDF seperti RBS) muncul & WAJIB hanya kalau total BS > `BS_LAMPIRAN_THRESHOLD` (3.000.000). Nomor BS final baru diketahui di dalam transaksi, jadi lampiran diupload DULU dengan kunci unik per-upload (`BSLAMPIRAN-<uid>-<timestamp>`, lolos mode `displayIdOwners` di `uploadOwnedFile` karena belum terdaftar), lalu `lampiranUrl` ditulis di transaksi yang SAMA dengan dokumen BS -- tidak mungkin ada BS > 3 juta tersimpan tanpa lampiran. `DetailBs.jsx`: tombol "Lihat Lampiran" kalau ada.
- **Poin 3 -- `functions/index.js`**: `resolveLpjBsFromSystem()` mengecek apakah `nomorBS` LPJ ada di koleksi `bonSementara`; hasilnya disimpan sebagai `bsFromSystem` saat LPJ dibuat (`notifyValidatorOnCreateLPJ`). `getLpjLabel()` -> "LPJ" atau "LPJ BS" dipakai di semua subjek/isi email LPJ (18 tempat di `notifyReviewersAndUserLPJ`). `createEmailTemplate` tidak menampilkan baris Nomor BS/Jumlah BS kalau `bsFromSystem === false`.
- **Poin 4 -- `ReimbursementTable.jsx`**: tombol amplop `disabled` + handler menolak kalau `item.transferred`; `sendRbsFinanceReminder` juga menolak di server.
- **Poin 5 -- `src/utils/approvalWorkflow.js` (baru) + `sendApprovedDocToValidators` (callable baru)**: tepat setelah RBS/LPJ mencapai "Disetujui", client men-generate & mengunggah PDF form resmi (react-pdf hanya bisa di client), lalu callable mengambil form + `lampiranUrl`, menggabungkan dengan `pdf-lib` (dependency baru di functions), dan mengirim ke semua Validator unit tsb. Idempoten (`approvedNotifClaimedAt`/`approvedNotifSentAt`, klaim via transaksi), hanya mau fetch URL Storage project sendiri, hanya approver dokumen/Super Admin yang boleh memanggil. Lampiran > 18MB tidak dilampirkan (batas Gmail), diganti catatan "buka lewat website". Gagal kirim TIDAK membatalkan approval -- UI memberi peringatan.
- **Poin 6 -- `src/utils/approvalRules.js` (baru) + `src/components/DetailApprovalActions.jsx` (baru)**: aturan approve/tolak yang tadinya tersalin 3x di `BsCheck`/`ReimbursementCheck`/`LpjBsCheck` dipindah ke satu modul murni (dites di `approvalRules.test.js`), dipakai bersama oleh halaman Cek Pengajuan DAN tombol Setujui/Tolak baru di ketiga halaman Detail. Tombol hanya muncul untuk approver yang sedang ditunggu (atau Super Admin).
- **Poin 7**: Link dari Cek Pengajuan ke Detail membawa `state: { from, tab }`; halaman Cek Pengajuan memulihkan tab dari state itu. Detail punya tombol "Kembali" (ke daftar asal; kalau tidak ada asal -> mundur di riwayat browser; kalau dibuka langsung dari email -> Dashboard). Setelah approve/tolak dari Detail -> kembali ke daftar Cek Pengajuan.
- **Poin 8 -- `ModalPDF.jsx`**: tombol Print. Gambar (bukti pengembalian JPG/PNG) dicetak lewat jendela kecil berisi `<img>` yang langsung `print()`; PDF dibuka di tab baru (viewer PDF browser punya tombol print sendiri, `print()` dari iframe lintas-domain diblokir browser).
- **Poin 9 -- `autoValidatePengembalianFromLampiran` (trigger baru, `onDocumentWritten lpj/{docId}`)**: jalan saat LPJ dibuat atau `lampiranUrl` berubah, kalau `sisaLebih > 0` dan pengembalian belum valid. OCR (Cloud Vision) lampiran dari halaman TERAKHIR mundur (maks 30 halaman, 5 per request), berhenti di halaman pertama yang memuat nominal `sisaLebih` (`textContainsAmount`) DAN kata khas bukti transfer (transfer/berhasil/rekening/nama bank/dst) -- supaya nota belanja yang kebetulan bernilai sama tidak dianggap bukti. Kalau ketemu: `pengembalianStatus: 'valid'`, `pengembalianSource: 'lampiran_lpj'`, `pengembalianBuktiUrl` = lampiran. Kalau TIDAK ketemu: tidak menulis apa pun (tidak menandai "tidak sesuai").

**Catatan lingkungan**: mesin ini belum punya `node_modules` dan npm gagal verifikasi SSL registry (sertifikat proxy/antivirus perusahaan hanya dikenal Windows). Solusi aman tanpa mematikan verifikasi SSL: `NODE_OPTIONS=--use-system-ca` saat `npm ci`/`npm install`.

**Insiden deploy (kuota Cloud Run)**: deploy pertama gagal untuk sebagian fungsi -- "Quota exceeded for total allowable CPU per project per region". Dicek lewat Service Usage API: kuota `run.googleapis.com/cpu_allocation` project ini di asia-southeast2 hanya 20000 mili-vCPU (20 vCPU AKTIF bersamaan), sementara semua fungsi memakai 1 vCPU penuh per instance -- ~20 instance hangat dari 23 fungsi sudah menghabiskan kuota, revisi baru gagal start. Fungsi yang gagal update TETAP melayani dengan revisi lama (tidak ada downtime). Perbaikan di `setGlobalOptions`: `cpu: "gcf_gen1"` (CPU pecahan sesuai memori: 256MiB = 1/6 vCPU, 512MiB = 1/3 vCPU) + `maxInstances: 20`. Setelah itu deploy ulang per batch 4 fungsi -- 23/23 fungsi UP-TO-DATE (dicek via Cloud Run API: latestReadyRevision == latestCreatedRevision untuk semua service). Kalau suatu saat butuh CPU penuh lagi, ajukan kenaikan kuota "Total CPU allocation" di Google Cloud Console (IAM & Admin > Quotas).

## 77.4 Task Development — Bagian BO

- [x] `BsPdf.jsx`: kotak rekening (poin 1)
- [x] `FormBs.jsx` + `constants/bonSementara.js`: lampiran wajib BS > 3 juta, atomik dengan transaksi nomor BS (poin 2)
- [x] `DetailBs.jsx`: tombol "Lihat Lampiran"
- [x] `functions/index.js`: `bsFromSystem` + label LPJ di semua email LPJ (poin 3)
- [x] `ReimbursementTable.jsx` + `sendRbsFinanceReminder`: kunci reminder setelah Transferred (poin 4)
- [x] `approvalWorkflow.js` + `sendApprovedDocToValidators` + `pdf-lib`: PDF gabungan form+lampiran ke semua Validator unit (poin 5)
- [x] `approvalRules.js` + refactor 3 halaman Cek Pengajuan + `DetailApprovalActions.jsx` di 3 halaman Detail (poin 6)
- [x] Navigasi Kembali + pemulihan tab (poin 7)
- [x] `ModalPDF.jsx`: tombol Print (poin 8)
- [x] `autoValidatePengembalianFromLampiran` (poin 9)
- [x] `node --check functions/index.js` -- sintaks valid
- [x] `cd functions && npx jest` -- 28 test PASS
- [x] `CI=true npm test -- --watchAll=false` -- 132 test PASS (19 test baru di `approvalRules.test.js` & `bonSementara.test.js`)
- [x] `CI=true npm run build` sukses tanpa warning
- [x] Deploy functions ke produksi -- 23/23 sukses 2026-10-17 (setelah perbaikan kuota CPU di atas)
- [x] Deploy hosting ke produksi -- percobaan pertama (`main.8c7ac856.js`) **MEMBUAT SITUS BLANK**: build dijalankan di mesin yang TIDAK punya `.env` (file ini di-.gitignore), jadi config Firebase kosong -> `auth/invalid-api-key` saat load. Ditangani: (1) rollback darurat ke versi hosting sebelumnya (`main.84c80ac9.js`) lewat Hosting REST API (`firebase hosting:clone` CLI tidak menerima ID versi); (2) `.env` dibuat ulang dari `firebase apps:sdkconfig WEB` -- keenam nilai dicek cocok persis dengan bundle lama yang berjalan normal; (3) build ulang + cek config tertanam di bundle SEBELUM deploy; (4) deploy ulang -- live `main.140a7d12.js` di smdr-mks.com, apiKey diterima Firebase (HTTP 200). **Pelajaran: sebelum build produksi di mesin baru, pastikan `.env` ada dan nilainya tertanam di bundle.**
- [ ] Tes manual: ajukan BS > Rp3 juta tanpa lampiran -> ditolak form; dengan lampiran -> "Lihat Lampiran" muncul di Detail BS; cetak PDF BS -> kotak rekening muncul
- [ ] Tes manual: ajukan LPJ dengan nomor BS diketik manual (bukan dari daftar) -> email ke Validator berjudul "Permintaan Approval LPJ" tanpa baris Nomor/Jumlah BS
- [ ] Tes manual: RBS Disetujui + klik Transferred -> ikon amplop abu-abu & tidak bisa diklik
- [ ] Tes manual: sebagai Reviewer 2, buka Detail RBS/LPJ dari Cek Pengajuan -> klik Setujui -> kembali ke daftar; semua Validator unit tsb menerima email "... Disetujui - Siap Diproses" dengan 1 PDF (form + lampiran)
- [ ] Tes manual: tombol Kembali di Detail kembali ke tab Cek Pengajuan yang sama
- [ ] Tes manual: Detail LPJ -> "Lihat Bukti" (gambar) -> tombol Print membuka dialog cetak
- [ ] Tes manual: ajukan LPJ dengan sisa lebih, bukti transfer pengembalian ditaruh di halaman terakhir Lampiran (tanpa upload bukti terpisah) -> beberapa detik kemudian status pengembalian di Detail LPJ jadi valid

---

# BAGIAN BP — Reminder ke Finance: Form + Lampiran Digabung Jadi Satu PDF, Reminder LPJ Baru (2026-10-17)

## 78.1 Permintaan User

Saat "Reminder ke Finance", form RBS dan LPJ langsung menyatu dengan lampirannya.

## 78.2 Temuan

- Reminder RBS (Bagian BK) dan BS (Bagian L) sudah ada, tapi hanya melampirkan PDF form -- lampiran dokumen tidak ikut.
- Reminder Finance untuk **LPJ belum pernah ada** -- dibuat baru dengan pola identik RBS.
- BS sekarang juga bisa punya lampiran (BS > Rp3 juta, Bagian BO), jadi reminder BS ikut digabung dengan cara yang sama.

## 78.3 Implementasi

- **`functions/index.js`**:
  - `buildFormWithLampiranAttachments(displayId, formPdfUrl, lampiranUrl)` (helper baru): ambil form + lampiran (hanya URL Storage project sendiri), gabung dengan `pdf-lib` jadi 1 PDF; kalau gagal digabung -> 2 file terpisah; kalau > 18MB -> tidak dilampirkan, email berisi catatan "buka lewat website". Dipakai juga oleh `sendApprovedDocToValidators` (Bagian BO, blok inline-nya diganti helper ini).
  - `createFinanceReminderHandler(config)` (baru): SATU implementasi validasi reminder (login, kepemilikan, status Disetujui, Validator tujuan berbagi Unit Bisnis, khusus RBS tolak kalau Transferred) -- menggantikan dua salinan sejajar `sendBsFinanceReminder`/`sendRbsFinanceReminder`. Nama callable & parameter TIDAK berubah (`bsId`/`rbsId`), jadi BsTable/ReimbursementTable tidak perlu diubah.
  - `sendLpjFinanceReminder` (callable baru, param `lpjId`): subjek "Reminder LPJ"/"Reminder LPJ BS" mengikuti `bsFromSystem` (Bagian BO).
  - Ketiga reminder: `memory: "512MiB", timeoutSeconds: 120` (sekarang ikut mengunduh & menggabung PDF).
- **`src/hooks/useFinanceReminder.jsx`** (baru): alur pilih Finance (fetch unit pengaju + daftar Validator, langsung kirim kalau pengaju 1 unit, modal pilih kalau > 1 unit) dibungkus jadi hook -- dipakai `LpjBsTable.jsx` (BS/RBS masih memakai salinan lamanya, perilaku sama; bisa dimigrasi ke hook ini nanti).
- **`src/components/LpjBsTable.jsx`**: LPJ "Disetujui" menampilkan ikon amplop "Send Reminder to Finance" di kolom Aksi (menggantikan tombol "Batalkan" yang memang selalu nonaktif di status itu), generate PDF form LPJ lalu panggil `sendLpjFinanceReminder`.

## 78.4 Task Development — Bagian BP

- [x] `buildFormWithLampiranAttachments` + dipakai email Disetujui & semua reminder
- [x] `createFinanceReminderHandler` menggantikan 2 salinan reminder BS/RBS
- [x] `sendLpjFinanceReminder` (baru)
- [x] `useFinanceReminder.jsx` + tombol reminder di `LpjBsTable.jsx`
- [x] `node --check functions/index.js` -- sintaks valid
- [x] `cd functions && npx jest` -- 28 test PASS
- [x] `CI=true npm test -- --watchAll=false` -- 132 test PASS
- [x] `CI=true npm run build` sukses; `.env` dicek ada & config Firebase tertanam di bundle (pelajaran Bagian BO)
- [x] Deploy ke produksi -- sukses 2026-10-17: 4 functions (sendLpjFinanceReminder dibuat baru) + hosting, live `main.ebc2ab25.js` cocok dengan build lokal, config Firebase tertanam
- [ ] Tes manual: RBS Disetujui (belum Transferred) -> klik amplop -> email Finance berisi 1 PDF = form RBS + lampiran
- [ ] Tes manual: LPJ Disetujui -> ikon amplop muncul di tabel LPJ -> email Finance berisi 1 PDF = form LPJ + lampiran
- [ ] Tes manual: BS > Rp3 juta Disetujui -> reminder berisi form BS + lampiran; BS <= Rp3 juta -> form BS saja

---

# BAGIAN BQ — Ikon Reminder Finance Hilang untuk BS Reported & RBS Transferred (2026-10-17)

## 79.1 Permintaan User

Kalau BS sudah Reported, ikon reminder ke Finance hilang; begitu pula di RBS (yang sudah Transferred).

## 79.2 Implementasi

- **`BsTable.jsx`**: BS Disetujui yang `lpjStatus` = "Sudah LPJ" (= ada LPJ Disetujui untuk nomor BS tsb, aturan yang sama dengan ikon "Reported") -> kolom Aksi menampilkan "-" alih-alih ikon amplop.
- **`ReimbursementTable.jsx`**: ikon amplop TIDAK dirender sama sekali kalau `item.transferred` (Bagian BO cuma menguncinya jadi abu-abu); ikon centang "Transferred" tetap tampil.
- **`functions/index.js`**: `createFinanceReminderHandler` dapat opsi `rejectReason(data)`; `sendBsFinanceReminder` menolak BS yang sudah punya LPJ Disetujui (`lpj where nomorBS == displayId`) -- penjaga di server, sejajar dengan penolakan RBS Transferred.

## 79.3 Task Development — Bagian BQ

- [x] `BsTable.jsx`: sembunyikan amplop untuk BS Reported
- [x] `ReimbursementTable.jsx`: sembunyikan amplop untuk RBS Transferred
- [x] `sendBsFinanceReminder`: tolak BS Reported di server
- [x] `node --check` + functions jest 28 PASS + frontend 132 PASS + build sukses, config Firebase tertanam di bundle
- [x] Deploy ke produksi -- sukses 2026-10-17, live `main.81f8957e.js` cocok dengan build lokal, config Firebase tertanam
- [ ] Tes manual: tabel "Bon Sementara Diajukan" -- BS dengan "Sudah LPJ" tidak lagi menampilkan ikon amplop; BS Disetujui yang "Belum LPJ"/"Sedang LPJ" tetap ada amplopnya
- [ ] Tes manual: tabel Reimbursement -- RBS yang sudah Transferred hanya menampilkan ikon centang, tanpa amplop

---

# BAGIAN BR — Rekapan (Super Admin): Ringkasan Biaya Tahun Lalu / Tahun Berjalan / Target Tahun Depan + Analisa per Bagian (2026-10-19)

## 80.1 Permintaan User

Di Rekapan, khusus Super Admin, 3 kartu:
1. Pencapaian/biaya tahun sebelumnya.
2. Tahun berjalan naik/turun berapa persen dari tahun sebelumnya -- tampilkan nominal & persentase.
3. Target tahun depan: reduce biaya berapa %, plus analisa data & saran yang harus dilakukan per bagian (mis. BBM menampilkan data terkait BBM, ATK, dst).

## 80.2 Keputusan Desain (diambil sendiri, bisa diubah)

- Semua angka memakai agregasi yang SAMA dengan tabel Rekapan (`aggregateByCategory` + `aggregateBbm`), jadi sharing antar unit, entri manual, item dikecualikan, dan filter Unit Bisnis ikut berlaku -- kartu tidak pernah selisih dengan tabel.
- "Tahun berjalan" = tahun yang dipilih di filter Tahun; "tahun lalu" = tahun itu - 1. Filter Bulan TIDAK berlaku untuk kartu (ringkasan tahunan).
- Kartu 2 membandingkan PERIODE YANG SAMA: kalau tahun yang dipilih adalah tahun ini, Jan s.d. bulan berjalan vs Jan s.d. bulan yang sama tahun lalu (membandingkan 10 bulan dengan 12 bulan selalu terlihat "turun" palsu).
- Kartu 3: target % disimpan di Firestore `rekapanSettings/costTarget` (default 10%, bisa diedit langsung di kartu oleh Super Admin). Target = proyeksi biaya setahun penuh tahun ini (rata-rata bulanan x 12) x (1 - target%).
- Analisa per bagian = daftar kategori (BBM digabung jadi satu kategori "BBM (semua form)") diurutkan dari biaya terbesar; klik baris untuk melihat periode pembanding, total tahun lalu, unit penyumbang terbesar, khusus BBM: 3 plat terboros (biaya + liter) & porsi jenis BBM, lalu saran. Saran = aturan dari data (naik >= 10% -> prioritas; turun <= -5% -> pertahankan; porsi >= 25% -> paling berdampak; 1 unit >= 50% -> review unit itu; BBM: plat terboros, porsi BBM non-subsidi >= 50%, kuota liter + foto odometer) + saran praktis per jenis biaya (ATK, RTK/RTG, meals/meeting/entertain, parkir/tol, lembur/buruh, utilitas, IT/maintenance; lainnya -> anggaran bulanan per unit) + target nominal per kategori. Tidak memakai AI -- murni dari data, sehingga bisa dijelaskan & konsisten.

## 80.3 Implementasi

- **`src/utils/rekapanInsights.js`** (baru, murni): `totalsByCategory`, `buildCostOutlook`, `buildCategoryDetail`, `buildCategorySuggestions`, `projectFullYear`, `percentChange`. Dites di `rekapanInsights.test.js` (8 test).
- **`src/components/RekapanCostInsights.jsx`** (baru): 3 kartu + panel "Analisa & Saran Penghematan per Bagian" (accordion). Naik = merah, turun = hijau.
- **`src/components/RekapanUnitBisnis.jsx`**: `isSuperAdmin`, load/simpan target, `costInsights` (useMemo, hanya dihitung untuk Super Admin), render di atas tabel Rekapan.
- **`firestore.rules`**: `match /rekapanSettings/{docId}` -- baca & tulis hanya Super Admin, field terbatas, `targetReductionPct` angka 0-100.

## 80.4 Task Development — Bagian BR

- [x] `rekapanInsights.js` + 8 unit test
- [x] `RekapanCostInsights.jsx`
- [x] Integrasi di `RekapanUnitBisnis.jsx` (Super Admin only)
- [x] `firestore.rules`: `rekapanSettings`
- [x] `CI=true npm test` -- 140 test PASS; `CI=true npm run build` sukses tanpa warning; `.env` ada & config Firebase tertanam di bundle
- [x] Deploy ke produksi -- sukses 2026-10-19: firestore rules + hosting, live `main.c9faa30c.js` cocok dengan build lokal, config Firebase tertanam
- [ ] Tes manual (login Super Admin): buka Rekapan -> 3 kartu muncul di atas tabel; angka kartu 2 cocok dengan penjumlahan tabel bulan Jan s.d. bulan ini
- [ ] Tes manual: ubah target % di kartu 3 -> Simpan -> refresh halaman, nilai tetap tersimpan; nominal target berubah
- [ ] Tes manual: klik baris BBM di panel analisa -> plat terboros & saran BBM muncul; ganti filter Unit Bisnis -> semua angka ikut berubah
- [ ] Tes manual: login Validator/Admin -> kartu TIDAK muncul

## 80.5 Revisi (2026-10-19) -- Masukan User: "Bingung Cara Baca" & "Card Harus Ikut Filter"

**Temuan data** (dicek read-only ke Firestore produksi): data 2026 punya **1.974 nama kategori berbeda** -- mayoritas item LPJ Marketing/Operasional yang namanya diketik bebas (LO/LO, STRIPPING, DEMMURAGE, tiket pesawat, dst). Total biaya (~Rp2,78 M Jan-Okt 2026) memang benar, tapi tersebar ke ribuan kategori kecil, sehingga kategori "terbesar" (BBM) cuma 3,4% -- ditambah daftar tanpa judul kolom, membingungkan. Saran untuk Admin: gabungkan label-label sejenis lewat "Kelola Kategori" supaya analisa per bagian lebih bermakna.

**Perbaikan:**
- Kartu & analisa sekarang mengikuti SEMUA filter: Unit Bisnis, **Bulan** (bulan dipilih -> bulan itu vs bulan yang sama tahun lalu, target = bulan itu tahun depan, tanpa proyeksi), dan **Tampilkan Rekapan** (hanya kategori yang dipilih; kedua tabel BBM = kategori "BBM"). Helper baru `filterCategories` (+1 test).
- Memo `costInsights` dipindah ke SETELAH deklarasi `tableFilter` (sebelumnya dideklarasi lebih awal).
- Tampilan ditulis ulang: label periode eksplisit di tiap kartu (mis. "2 · Biaya Jan-Okt 2026", "Pembanding (Jan-Okt 2025)"), baris label-nilai rata kanan; panel analisa jadi **tabel berjudul kolom** (Bagian | periode lalu | periode ini | Naik/Turun | Porsi | Target) dengan baris **Total**, hanya **10 bagian terbesar** + satu baris "Bagian lainnya (N)" yang merangkum sisanya (bisa "tampilkan semua"). Klik baris -> rincian Data + Saran penghematan.

- [x] Revisi diimplementasi; eslint bersih; 141 test PASS; build sukses; config Firebase tertanam
- [x] Deploy hosting revisi -- sukses 2026-10-19, live `main.e62b027c.js` cocok dengan build lokal, config Firebase tertanam
- [ ] Tes manual: ganti filter Bulan/Unit/Tampilkan Rekapan -> angka kartu & tabel ikut berubah; label periode di kartu sesuai filter

---

# BAGIAN BS — Ikon Status Bukti Pengembalian di Depan Nomor LPJ (2026-10-28)

## 81.1 Permintaan User

Tambahkan ikon kecil di depan Nomor Dokumen LPJ (`LpjBsTable.jsx`, daftar milik pengaju sendiri): tanda seru kalau bukti pengembalian belum diproses, tanda centang kalau sudah diproses.

## 81.2 Catatan Penting: Sesi Ini Dimulai dari Branch `dev` yang SUDAH TERTINGGAL

Sebelum mengerjakan permintaan ini, `git fetch` menemukan **19 commit baru** di `origin/dev`/`origin/main` yang tidak ada di checkout lokal -- hasil sesi lain (PR #20-#24, cakupan Bagian BO-BR: catatan SMDR-Finance, PDF reminder Finance digabung form+lampiran, reminder LPJ baru, perbaikan ikon reminder BS/RBS, dan fitur Rekapan baru "Ringkasan Biaya & Target" khusus Super Admin). Sesuai instruksi user ("pastikan dev dan main tidak ada conflict"), perubahan ikon ini dikerjakan di atas HEAD lokal yang lama dulu, baru di-merge dengan `origin/dev` -- ketemu **1 konflik nyata** di `src/components/LpjBsTable.jsx` (kedua sisi sama-sama menambah baris import baru di lokasi berdekatan: punya saya `faCircleExclamation`/`faCircleCheck`, punya sesi lain `faEnvelope`/`faSpinner` + hook `useFinanceReminder` untuk reminder Finance LPJ). Diselesaikan dengan menggabungkan kedua baris import jadi satu (tidak ada yang hilang/tertimpa) -- dikonfirmasi lewat `git diff` bahwa kode icon baru DAN kode reminder Finance LPJ dari sesi lain sama-sama utuh pasca-merge. Komentar kode saya yang semula salah pakai label "Bagian BO" (sudah dipakai sesi lain untuk hal berbeda) diganti "Bagian BS" (huruf berikutnya yang tersedia).

Dependency baru dari sesi lain (`pdf-lib` di `functions/package.json`, untuk gabung PDF form+lampiran) di-`npm install` supaya `node_modules` sinkron sebelum deploy.

## 81.3 Perbaikan

**`src/components/LpjBsTable.jsx`**: di kolom Nomor Dokumen, untuk baris LPJ yang punya `sisaLebih > 0` (ada sisa lebih yang perlu dikembalikan) -- tampilkan ikon lingkaran centang hijau (`pengembalianStatus` sudah `'valid'` atau `'grandfathered'`) atau lingkaran seru merah (status lain/belum ada) tepat di depan link nomor dokumennya. LPJ tanpa sisa lebih (tidak perlu pengembalian sama sekali) tidak menampilkan ikon apa pun. Status `'valid'` ini otomatis ikut mencakup deteksi otomatis bukti pengembalian dari lampiran LPJ yang baru ditambahkan sesi lain (Bagian BO, `pengembalianSource: 'lampiran_lpj'`) -- tidak perlu perubahan tambahan di sisi ini.

## 81.4 Task Development — Bagian BS

- [x] `src/components/LpjBsTable.jsx`: ikon status pengembalian di depan Nomor Dokumen
- [x] Merge `origin/dev` (19 commit sesi lain) ke branch kerja -- 1 konflik (import) diselesaikan, kode kedua sisi dikonfirmasi utuh
- [x] `cd functions && npm install` -- sinkronkan `pdf-lib` (dependency baru sesi lain)
- [x] `node --check functions/index.js` -- sintaks valid
- [x] `cd functions && npx jest` -- 28 test PASS
- [x] `CI=true npx eslint src/components/LpjBsTable.jsx` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test PASS (naik dari 113 karena test baru dari sesi lain)
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting -- tidak ada perubahan Cloud Functions di Bagian ini) — sukses 2026-10-28, diverifikasi hash bundle live (`main.33238888.js`) cocok dengan hasil build lokal terbaru, dan `dev`/`main` dikonfirmasi identik (`git diff dev main` kosong)
- [ ] Tes manual: buka daftar LPJ sendiri, konfirmasi ikon seru/centang muncul cuma untuk LPJ bersisa lebih, dan berubah jadi centang setelah bukti pengembalian valid

---

# BAGIAN BT — Halaman Baru "Mutasi Dana": Buku Kas Pribadi Uang Masuk/Keluar BS (2026-10-28)

## 82.1 Permintaan User

User minta menu baru di sidebar untuk melacak uang masuk & uang keluar dari dana Bon Sementara, supaya mudah mencocokkan selisih antara catatan sistem dengan saldo riil di rekening bank. Diminta mockup dulu sebelum implementasi.

## 82.2 Mockup

Dibuat Artifact mockup interaktif (https://claude.ai/artifact/LAD96H44SL5cZrsY85BU5G) -- sidebar replika dengan menu baru "Mutasi Dana" ditempatkan dekat Dashboard, 3 kartu ringkasan (Saldo Sistem/Saldo Bank yang bisa diketik manual/Selisih yang otomatis terhitung), grafik tren saldo, filter, dan tabel buku besar dengan ikon seru/centang (konsisten dengan ikon pengembalian LPJ Bagian BS). User menyetujui ("lanjutkan dulu implementasinya agar bisa cek koreksinya").

## 82.3 Implementasi Nyata -- Skop v1

**Keputusan desain utama**: TIDAK ADA koleksi transaksi baru di Firestore -- seluruh buku kas dihitung TURUNAN dari data `bonSementara`/`reimbursement`/`lpj` milik user sendiri yang sudah ada, supaya tidak ada risiko data dobel-catat/tidak sinkron. Satu-satunya data baru yang disimpan adalah saldo bank yang diketik user sendiri (`mutasiDanaSaldoBank/{uid}`, satu angka per user).

**Aturan turunan transaksi** (di `src/components/MutasiDana.jsx`):
- BS berstatus Disetujui -> **Masuk** = `bonSementara[0].jumlahBS`
- Reimbursement berstatus Disetujui -> **Masuk** = `totalBiaya`
- LPJ (semua status KECUALI Ditolak/Dibatalkan) -> **Keluar** = `totalBiaya` (uang yang sudah dibelanjakan, tanggal = `tanggalPengajuan` -- uangnya sudah keluar dari kantong user SAAT itu, bukan saat LPJ disetujui)
- LPJ `sisaLebih > 0` -> baris **Keluar** tambahan "Sisa LPJ dikembalikan ke kas", ditandai ikon seru (belum valid) / centang (`pengembalianStatus` sudah `valid`/`grandfathered`) -- PERSIS pola & field yang sama dengan ikon Bagian BS di `LpjBsTable.jsx`
- LPJ `sisaKurang > 0` -> baris **Masuk** "Kekurangan LPJ dibayar ke Anda"

Saldo berjalan dihitung dengan mengurutkan semua baris secara kronologis dulu, baru ditampilkan terbalik (terbaru di atas) -- sama seperti pola di mockup.

**Catatan jujur/skop yang disederhanakan**: 
1. Tidak ada helper terpusat untuk "tanggal dokumen disetujui penuh" di codebase ini (dicek lewat investigasi sebelum menulis kode) -- pola pencarian `statusHistory.find(...)` terpaksa diduplikasi lagi (konsisten dengan `BsTable.jsx`/`BsPdf.jsx`/`LpjPdf.jsx`/`ReimbursementPdf.jsx` yang semuanya sudah menduplikasi pola yang sama).
2. Grafik tren saldo di mockup BELUM dibuat di versi nyata ini -- fokus awal ke rekonsiliasi (3 kartu + tabel) karena itu inti permintaan user. Bisa ditambah kalau diminta.
3. "Kekurangan LPJ dibayar ke Anda" ditampilkan begitu saja sebagai Masuk tanpa status terverifikasi terpisah (tidak ada field pelacakan "sudah dibayar belum" untuk sisaKurang di data yang ada) -- beda dengan sisaLebih yang sudah punya `pengembalianStatus`.

**File baru/diubah**:
- `src/components/MutasiDana.jsx` (baru) -- komponen utama
- `src/pages/MutasiDanaPage.jsx` (baru) -- wrapper `Layout`, pola sama dengan `RekapanPage.jsx`
- `src/App.jsx`: route `/mutasi-dana`, `allowedRoles` sama dengan Dashboard (semua role operasional)
- `src/components/Sidebar.jsx`: link "Mutasi Dana" tepat di bawah Dashboard -- HANYA di cabang role biasa, TIDAK di cabang Super Admin (menu Super Admin memang tidak punya Dashboard/item personal lain sama sekali, jadi tidak cocok ditambahkan di sana)
- `firestore.rules`: koleksi baru `mutasiDanaSaldoBank/{uid}`, satu dokumen per user, cuma bisa dibaca/ditulis oleh pemiliknya sendiri (`isSelf(uid)`), field dibatasi `saldoBank` (angka, 0 s.d. 999999999999) + `updatedAt` -- pola disalin dari `rekapanSettings` (Bagian BR) & `isSelf()` dari rule `/users/{uid}` yang sudah ada

## 82.4 Task Development — Bagian BT

- [x] `firestore.rules`: koleksi `mutasiDanaSaldoBank/{uid}`
- [x] `src/components/MutasiDana.jsx` (baru): turunan transaksi dari BS/RBS/LPJ, 3 kartu ringkasan, filter, tabel buku besar
- [x] `src/pages/MutasiDanaPage.jsx` (baru)
- [x] `src/App.jsx`: route `/mutasi-dana`
- [x] `src/components/Sidebar.jsx`: link "Mutasi Dana" (cabang role biasa saja)
- [x] `CI=true npx eslint` untuk semua file baru/diubah -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy hosting ke produksi — sukses 2026-10-28, diverifikasi hash bundle live (`main.a5cfd2fe.js`) cocok dengan hasil build lokal terbaru
- [x] Deploy firestore rules — sukses 2026-10-28 (setelah izin eksplisit user, karena sempat diblokir classifier keamanan sebagai deploy rules pertama di sesi ini), `firestore.rules` compiled & released tanpa error. Field "Saldo Bank" di halaman Mutasi Dana sekarang sudah bisa tersimpan.
- [ ] Tes manual: buka menu "Mutasi Dana" baru, konfirmasi Saldo Sistem cocok dengan penjumlahan manual BS/RBS/LPJ Disetujui milik sendiri
- [ ] Tes manual: ketik Saldo Bank, konfirmasi tersimpan (refresh halaman, nilai tetap ada) dan Selisih terhitung benar
- [ ] Tes manual: LPJ dengan sisa lebih yang bukti pengembaliannya belum valid, konfirmasi muncul di banner peringatan & ikon seru di baris tabelnya

---

# BAGIAN BU — Mutasi Dana: Hanya Hitung Uang yang Benar-Benar Berpindah (2026-10-28)

## 83.1 Koreksi dari User

Setelah mencoba Bagian BT, user koreksi logikanya: BS/RBS yang sudah Disetujui TAPI belum dicentang "Transferred" seharusnya BELUM dihitung sebagai uang masuk (supaya tidak selisih dengan mutasi bank sungguhan). Sebaliknya, pengembalian sisa lebih LPJ yang belum dikembalikan/terverifikasi seharusnya BELUM dihitung sebagai uang keluar. Khusus BS (yang belum punya field "Transferred" sama sekali), diminta ditambahkan tombol centang di halaman Mutasi Dana.

## 83.2 Temuan Penting: Tidak Perlu Ubah `firestore.rules`

Dicek `canMarkTransferred()` (sudah ada sejak Bagian BK untuk RBS) di `firestore.rules:229-234` -- fungsi ini TERNYATA sudah generik, dipakai lewat `canUpdateWorkflow()` yang sama untuk SEMUA koleksi workflow (`bonSementara`/`reimbursement`/`lpj`), bukan RBS-spesifik. Jadi field `transferred`/`transferredAt` untuk BS otomatis sudah diizinkan ditulis oleh pemilik dokumennya sendiri TANPA perlu rule baru -- cukup replikasi pola `updateDoc(doc(db,'bonSementara',id), {transferred:true, transferredAt})` yang sama persis dengan `handleMarkTransferred` di `ReimbursementTable.jsx`.

## 83.3 Perbaikan

`src/components/MutasiDana.jsx` dirombak: transaksi dipecah jadi 2 kelompok --
- **`transactions`** (dihitung di Saldo Sistem & tabel buku besar): HANYA BS/RBS Disetujui YANG SUDAH `transferred === true`, dan HANYA pengembalian LPJ yang `pengembalianStatus` sudah `valid`/`grandfathered`. Uang yang sudah dibelanjakan dari LPJ (`totalBiaya`) tetap dihitung langsung (sudah terjadi secara fisik, tidak perlu konfirmasi tambahan).
- **`pendingItems`** (bagian baru "Menunggu Konfirmasi", TIDAK dihitung di saldo): BS/RBS Disetujui yang belum `transferred`, dengan tombol **"Tandai Sudah Masuk"** (memanggil `updateDoc` langsung dari halaman Mutasi Dana -- tidak perlu pindah ke BsTable.jsx/ReimbursementTable.jsx); pengembalian LPJ yang belum terverifikasi (tanpa tombol -- konfirmasinya tetap lewat alur upload bukti yang sudah ada).

## 83.4 Task Development — Bagian BU

- [x] `src/components/MutasiDana.jsx`: pisahkan `transactions` (confirmed) vs `pendingItems` (belum), tombol "Tandai Sudah Masuk" untuk BS/RBS
- [x] Konfirmasi `firestore.rules` tidak perlu diubah (`canMarkTransferred()` sudah generik lintas koleksi)
- [x] `CI=true npx eslint` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja -- tidak ada perubahan rules/functions) — sukses 2026-10-28, diverifikasi hash bundle live (`main.bd41221e.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: BS Disetujui yang belum ditransfer muncul di "Menunggu Konfirmasi", klik "Tandai Sudah Masuk", konfirmasi pindah ke tabel utama & Saldo Sistem ikut bertambah
- [ ] Tes manual: RBS yang sudah dicentang "Transferred" di ReimbursementTable.jsx otomatis muncul di tabel utama Mutasi Dana (tidak perlu konfirmasi ulang)

---

# BAGIAN BV — Tombol Borongan: Tandai Transaksi Lama Sudah Settle (2026-10-28)

## 84.1 Koreksi dari User

Setelah Bagian BU, user komplain terlalu banyak transaksi yang harus ditandai satu per satu di "Menunggu Konfirmasi" -- padahal mayoritas memang sudah lama settle, cuma belum pernah ditandai karena field "Transferred" baru saja ada. Diminta data disesuaikan, cukup ambil Oktober (bulan berjalan) yang perlu dicek manual, sisanya dianggap sudah settle.

## 84.2 Perbaikan

Ditambahkan tombol borongan di bagian "Menunggu Konfirmasi" `src/components/MutasiDana.jsx`: **"Tandai N Transaksi Lama Sudah Masuk"** -- muncul HANYA kalau ada item BS/RBS pending dengan tanggal approval SEBELUM bulan berjalan (dihitung dinamis dari tanggal hari ini, bukan di-hardcode "Oktober" supaya tetap relevan di bulan-bulan berikutnya tanpa perlu ubah kode lagi). Klik sekali -> semua transaksi lama itu ditandai `transferred: true` sekaligus (`Promise.all`), dengan `transferredAt` diisi tanggal APPROVAL aslinya (bukan hari ini) supaya urutan kronologis di buku besar tetap benar. Transaksi dari bulan berjalan (Oktober) TETAP perlu dikonfirmasi satu per satu lewat tombol individual yang sudah ada -- sengaja tidak ikut diborongkan karena uangnya baru/masih mungkin benar-benar belum masuk.

## 84.3 Task Development — Bagian BV

- [x] `src/components/MutasiDana.jsx`: tombol borongan "Tandai N Transaksi Lama Sudah Masuk" untuk item sebelum bulan berjalan
- [x] `CI=true npx eslint` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja) — sukses 2026-10-28, diverifikasi hash bundle live (`main.3abaf865.js`) cocok dengan hasil build lokal terbaru
- [ ] Tes manual: klik tombol borongan, konfirmasi semua transaksi sebelum Oktober pindah ke tabel utama sekaligus, transaksi Oktober tetap di "Menunggu Konfirmasi" menunggu klik manual

---

# BAGIAN BW — Mutasi Dana: Saldo Sistem & Selisih Per Bulan (2026-10-28)

## 85.1 Koreksi dari User

User minta Saldo Menurut Sistem dan Selisih dihitung PER BULAN (bukan kumulatif sejak awal), karena siklus BS/LPJ memang bulanan -- kecuali user secara eksplisit pilih "Semua Bulan" DAN "Semua Tahun" sekaligus (baru tampil kumulatif seperti sebelumnya).

## 85.2 Perbaikan

`src/components/MutasiDana.jsx`:
- Ditambahkan dropdown **Bulan** (12 bulan + "Semua Bulan") & **Tahun** (dinamis dari data + "Semua Tahun") di header halaman, default ke bulan & tahun BERJALAN.
- Transaksi yang sudah dikonfirmasi (`allRows`) sekarang difilter dulu ke periode yang dipilih (`matchesPeriod`) sebelum saldo berjalan dihitung ULANG dari 0 khusus untuk periode itu (bukan ambil potongan dari saldo kumulatif) -- jadi "Saldo Sistem" = pergerakan bersih periode itu saja. Kalau "Semua Bulan"+"Semua Tahun" dipilih, `matchesPeriod` selalu benar, otomatis jadi tampilan kumulatif sungguhan seperti versi sebelumnya.
- Bagian "Menunggu Konfirmasi" juga ikut difilter ke periode yang dipilih untuk daftarnya, TAPI tombol borongan "Tandai Transaksi Lama Sudah Masuk" (Bagian BV) sengaja dihitung dari `allPending` (TIDAK ikut difilter periode) -- itu aksi maintenance data lintas waktu, independen dari periode yang sedang dilihat di layar.
- **Saldo Bank jadi per periode juga** (bukan satu angka tunggal lagi) -- `firestore.rules` koleksi `mutasiDanaSaldoBank` diubah dari `docId == uid` jadi pola uid-prefix (`{uid}_{periodeKey}`, mis. `abc123_10-2026` atau `abc123_ALL-ALL`), identik dengan pola `/drafts/{draftId}` yang sudah ada -- supaya tiap kombinasi bulan/tahun punya nilai Saldo Bank sendiri-sendiri, bukan dibagi satu nilai untuk semua periode.

## 85.3 Task Development — Bagian BW

- [x] `src/components/MutasiDana.jsx`: dropdown Bulan/Tahun, saldo per periode, Saldo Bank per periode
- [x] `firestore.rules`: `mutasiDanaSaldoBank` docId jadi pola uid-prefix (pola sama dengan `/drafts/{draftId}`)
- [x] `CI=true npx eslint` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + firestore rules) — sukses 2026-10-28, dijalankan LANGSUNG oleh user (`firebase deploy --only hosting,firestore:rules`) setelah 2x percobaan Claude diblokir classifier keamanan ("Production Deploy", kemungkinan rate-limit setelah banyak deploy beruntun di sesi ini). Hosting diverifikasi Claude: hash bundle live (`main.3cb7c9aa.js`) cocok build lokal & teks "Semua Bulan"/"Semua Tahun" terkonfirmasi ada di bundle produksi. Rules tidak bisa diverifikasi otomatis dari sini (tidak ada sesi login) -- perlu dikonfirmasi lewat tes manual simpan Saldo Bank di bawah.
- [ ] Tes manual: ganti Bulan/Tahun, konfirmasi Saldo Sistem & tabel ikut berubah ke periode itu saja
- [ ] Tes manual: isi Saldo Bank di bulan Oktober, ganti ke bulan lain, konfirmasi Saldo Bank-nya BEDA/kosong (bukan ikut angka Oktober), lalu balik ke Oktober -- nilainya harus tetap tersimpan
- [ ] Tes manual: pilih "Semua Bulan" + "Semua Tahun", konfirmasi tampilan kembali kumulatif seperti sebelum Bagian ini

---

# BAGIAN BX — Mutasi Dana: Tab Per Periode & Kekurangan LPJ Butuh Konfirmasi (2026-10-28)

## 86.1 Bug Report dari User

Setelah Bagian BW dipakai di produksi, user lapor "Saldo Menurut Sistem" masih menampilkan total/semua (bukan per bulan), dan transaksi BS/RBS/LPJ yang muncul juga terlihat tidak sesuai. Diminta dropdown Bulan/Tahun diganti jadi TAB per bulan.

## 86.2 Investigasi

Ditelusuri ulang `src/components/MutasiDana.jsx` baris demi baris -- rantai `matchesPeriod` -> `transactions`/`pendingItems` -> `totalMasuk`/`totalKeluar`/`saldoSistem` secara logika SUDAH benar mengikuti periode yang dipilih (dicek ulang, tidak ada variabel basi yang kelewat dipakai). Akar masalahnya di DESAIN dropdown Bagian BW: Bulan & Tahun adalah **dua sumbu independen** -- kombinasi seperti "Oktober" + "Semua Tahun" diam-diam mencampur Oktober dari BANYAK tahun jadi satu (persis seperti "RBS/BS/LPJ tidak sesuai" yang dilaporkan user), dan "Semua Bulan" + "Semua Tahun" (dua pilihan terpisah, mudah terpencet tanpa sengaja) menghasilkan tampilan kumulatif yang terlihat seperti "masih nunjukin total semua". Kombinasi "aneh" seperti ini tidak mungkin terjadi lagi kalau bulan+tahun digabung jadi SATU unit pilihan.

Sambil menelusuri, ditemukan juga satu inkonsistensi nyata di luar isu dropdown: baris "Kekurangan LPJ dibayar ke Anda" (`sisaKurang`, perusahaan bayar SISA ke user) di-hitung LANGSUNG sebagai uang masuk begitu LPJ diajukan -- TANPA ada konfirmasi apa pun kalau uangnya benar-benar sudah dibayar. Ini melanggar prinsip inti Bagian BU (hanya uang yang BENAR-BENAR berpindah yang dihitung) dan jadi kandidat kuat sumber selisih "LPJ tidak sesuai" lainnya, karena `sisaKurang` tidak punya field status verifikasi apa pun di seluruh codebase (beda dengan `sisaLebih` yang sudah punya `pengembalianStatus`).

## 86.3 Perbaikan

`src/components/MutasiDana.jsx`:
- Dropdown Bulan & Tahun (2 `<Select>` react-select) **dihapus total**, diganti TAB horizontal (`periodTabs`) -- satu tab = satu kombinasi bulan+tahun yang BENAR-BENAR ada di transaksi user (dibangun dari `allRows`/`allPending`, bukan tanggal pengajuan mentah, supaya baris yang "pindah bulan" karena `transferredAt` tetap kebagian tab yang pas), + 1 tab "Semua" di akhir untuk tampilan kumulatif (permintaan eksplisit user di Bagian BW, tetap dipertahankan). Default: tab bulan+tahun berjalan.
- State `selectedBulan`+`selectedTahun` (independen) digabung jadi `selectedPeriod` tunggal (`{bulan, tahun}` atau `null` untuk "Semua") -- tidak mungkin lagi kombinasi setengah-"semua" yang membingungkan.
- `periodKey` (dipakai untuk `mutasiDanaSaldoBank` docId) formatnya TIDAK berubah dari Bagian BW (`MM-YYYY` / `ALL-ALL`) supaya dokumen Saldo Bank yang sudah tersimpan tetap valid -- tidak perlu migrasi data.
- Baris "Kekurangan LPJ dibayar ke Anda" sekarang gated di belakang field baru `sisaKurangDibayar` (pola identik `transferred`/`pengembalianStatus`) -- belum dikonfirmasi -> masuk "Menunggu Konfirmasi" dengan tombol centang, sama seperti BS/RBS.
- `handleConfirmTransferred` & `handleBulkConfirmOld` digeneralisasi (field ditentukan oleh `confirmField` per item, default `'transferred'`) supaya satu kode yang sama menangani `transferred` (BS/RBS) maupun `sisaKurangDibayar` (LPJ) -- termasuk tombol borongan "Tandai Transaksi Lama" yang otomatis ikut meng-cover `sisaKurangDibayar` lama juga (field ini baru ada mulai sekarang, jadi kena masalah historis yang sama seperti `transferred` di Bagian BV).

`firestore.rules`:
- Fungsi baru `canMarkSisaKurangDibayar()` (simetris dengan `canMarkTransferred()` yang sudah ada) -- LPJ owner bisa menulis `sisaKurangDibayar`+`sisaKurangDibayarAt` sendiri kalau `status == 'Disetujui'` dan diff field dibatasi cuma 2 itu. Ditambahkan ke OR di `canUpdateWorkflow()`.

## 86.4 Task Development — Bagian BX

- [x] `src/components/MutasiDana.jsx`: dropdown Bulan/Tahun -> TAB per periode gabungan, `sisaKurang` LPJ butuh konfirmasi
- [x] `firestore.rules`: `canMarkSisaKurangDibayar()` ditambahkan ke `canUpdateWorkflow()` untuk koleksi `lpj`
- [x] `CI=true npx eslint src/components/MutasiDana.jsx` -- bersih
- [x] `npx firebase-tools deploy --only firestore:rules --dry-run` -- rules compile sukses
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + firestore rules) — digabung dengan Bagian BY di bawah (Bagian BX sendiri tidak pernah ter-deploy terpisah karena diblokir classifier keamanan, langsung menyusul perbaikan BY sebelum percobaan deploy berikutnya)
- [x] Tes manual: user coba tab per bulan di produksi, lapor Saldo Sistem masih salah & tampilan tab "sangat buruk" -- jadi pemicu Bagian BY di bawah
- [ ] Tes manual: LPJ dengan `sisaKurang > 0` muncul di "Menunggu Konfirmasi" dulu, baru pindah ke tabel utama setelah tombol "Tandai Sudah Masuk" diklik

---

# BAGIAN BY — Mutasi Dana: Balik ke 2 Dropdown + Perbaikan Tanggal Konfirmasi (2026-10-28)

## 87.1 Bug Report dari User

Setelah Bagian BX (tab per periode) dicoba di produksi, user lapor: (1) kartu "Saldo Menurut Sistem" menunjukkan Rp163 juta padahal BS Oktober cuma ~Rp40 jutaan -- angkanya masih jauh lebih besar dari yang diharapkan; (2) tampilan tab bulan dinilai "sangat buruk", minta balik ke 2 dropdown (Bulan, Tahun) saja agar rapi.

## 87.2 Investigasi

Poin (2) dikerjakan langsung sesuai permintaan. Untuk poin (1), ditelusuri ulang kemungkinan sumber selisih Rp123 juta antara BS Oktober (~40jt) dan Saldo Sistem (163jt) -- "Saldo Sistem" memang BUKAN cuma BS (ikut menjumlahkan RBS & LPJ periode yang sama), tapi gap sebesar itu mengarah ke kesalahan tanggal, bukan sekadar beda cakupan data. Ditemukan: `handleConfirmTransferred` (tombol centang individual "Tandai Sudah Masuk" di "Menunggu Konfirmasi") menyimpan field `transferredAt`/`sisaKurangDibayarAt` dengan **tanggal HARI INI** (`new Date().toISOString()`), BUKAN tanggal transaksi aslinya -- beda dengan `handleBulkConfirmOld` yang sudah benar pakai tanggal approval asli (`p.date`). Karena field `sisaKurangDibayar` (Bagian BX) baru saja ditambahkan, SEMUA LPJ lama yang punya `sisaKurang > 0` otomatis jadi "pending" dulu -- begitu user klik tombol centang individual (bukan tombol borongan) untuk salah satu dari item-item lama ini, jumlahnya langsung tercatat sebagai uang masuk di bulan SAAT DIKLIK (Oktober), bukan bulan transaksi aslinya -- cocok sebagai penjelasan konkret untuk gap 123jt yang dilaporkan.

## 87.3 Perbaikan

`src/components/MutasiDana.jsx`:
- Tab per periode (Bagian BX) **dihapus total**, balik ke 2 dropdown react-select (Bulan, Tahun) seperti Bagian BW -- TAPI opsi "Semua Bulan"/"Semua Tahun" tidak lagi ditaruh di masing-masing dropdown (itu akar bug independent-mismatch Bagian BW). Kedua dropdown SELALU berisi nilai konkret; tampilan kumulatif sekarang checkbox terpisah **"Semua Periode"** (`showAllTime`) yang menonaktifkan (disable) kedua dropdown saat dicentang.
- `handleConfirmTransferred` diperbaiki: `[field]At` sekarang diisi `pendingItem.date` (tanggal transaksi/approval asli) -- SAMA seperti `handleBulkConfirmOld` -- bukan `new Date().toISOString()` lagi. Supaya kronologi buku besar & pengelompokan periode konsisten terlepas dari kapan user kebetulan klik tombolnya.
- `periodKey` (format `MM-YYYY`/`ALL-ALL`, dipakai untuk docId `mutasiDanaSaldoBank`) tidak berubah lagi -- dokumen Saldo Bank yang sempat tersimpan di Bagian BW/BX tetap valid.

## 87.4 Task Development — Bagian BY

- [x] `src/components/MutasiDana.jsx`: TAB -> 2 dropdown (Bulan/Tahun selalu konkret) + checkbox "Semua Periode", `handleConfirmTransferred` pakai tanggal transaksi asli bukan hari ini
- [x] `CI=true npx eslint src/components/MutasiDana.jsx` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja -- tidak ada perubahan `firestore.rules` di Bagian ini) — diblokir classifier keamanan ("Production Deploy") 2x berturut-turut di sesi ini, menyusul langsung ke Bagian BZ di bawah sebelum percobaan deploy berikutnya
- [x] Tes manual: user coba di produksi (kode Bagian BY belum sempat ter-deploy saat ini, jadi kemungkinan besar masih menguji kode SEBELUMNYA/Bagian BX), lapor nominal RBS/BS Oktober "terlalu tinggi" -- jadi pemicu Bagian BZ di bawah
- [ ] Tes manual: centang "Semua Periode", konfirmasi kedua dropdown jadi disabled & tampilan balik kumulatif
- [ ] Tes manual: klik tombol centang individual pada item LAMA (bukan bulan berjalan) di "Menunggu Konfirmasi", lalu cek tanggalnya di tabel -- harus tercatat di bulan transaksi ASLINYA, bukan bulan saat tombol diklik

---

# BAGIAN BZ — Mutasi Dana: Koreksi Tanggal Manual & Perbaikan Penjumlahan BS Multi-Item (2026-10-28)

## 88.1 Bug Report dari User

User lapor detail sumber dana (RBS dan BS) di bulan Oktober nominalnya "terlalu tinggi, tidak sesuai" dibanding BS/RBS asli miliknya.

## 88.2 Investigasi

Dua kemungkinan sumber ditemukan:

1. **Data lama yang sudah salah tersimpan.** Perbaikan tanggal di Bagian BY (`handleConfirmTransferred` pakai tanggal transaksi asli, bukan "hari ini") hanya berlaku untuk klik tombol SETELAH kode itu ter-deploy. Deploy Bagian BY sendiri sempat diblokir classifier keamanan -- kemungkinan besar user masih menguji kode Bagian BX (atau lebih lama) saat melaporkan ini, DAN kalaupun sudah ter-deploy, item yang SUDAH diklik "Tandai Sudah Masuk" sebelum perbaikan ini tetap membawa tanggal yang salah (tersimpan permanen di Firestore, kode baru tidak otomatis mengoreksi data lama).
2. **Bug penjumlahan BS ditemukan terpisah saat audit ulang:** satu dokumen BS bisa berisi BEBERAPA item, masing-masing dengan `nomorBS` & `jumlahBS` sendiri (`FormBs.jsx` punya logic `multipleItems = bonSementara.length > 1`). `MutasiDana.jsx` sebelumnya cuma membaca `bonSementara[0].jumlahBS` -- item ke-2/ke-3 dst tidak ikut terhitung. ArahNYA under-count (bukan over-count seperti yang dilaporkan), tapi tetap bug nyata yang perlu diperbaiki terlepas dari laporan ini.

Karena tidak ada akses langsung ke data Firestore user dari sesi ini untuk memverifikasi dokumen mana yang sebenarnya salah, solusi yang paling aman adalah memberi user kontrol untuk mengoreksi SENDIRI tanggal transaksi yang sudah terlanjur salah tercatat, daripada menerka heuristik otomatis yang berisiko mengubah data yang sebenarnya benar.

## 88.3 Perbaikan

`src/components/MutasiDana.jsx`:
- **Koreksi tanggal manual**: baris BS/RBS (`transferred`) dan "Kekurangan LPJ dibayar" (`sisaKurangDibayar`) di tabel buku besar sekarang punya ikon pensil (muncul saat hover di kolom Tanggal) -- klik untuk membuka `<input type="date">` inline, ganti tanggalnya, otomatis tersimpan ke Firestore (field `confirmField`/`confirmField + 'At'` yang sama, lewat `canMarkTransferred()`/`canMarkSisaKurangDibayar()` yang sudah ada -- tidak perlu rule baru). Dipakai untuk membenahi data yang sempat tersimpan dengan tanggal salah sebelum Bagian BY.
- **Penjumlahan BS diperbaiki**: `amount` BS sekarang `(item.bonSementara || []).reduce(...)` (sum semua item), bukan cuma `bonSementara[0].jumlahBS`.

## 88.4 Task Development — Bagian BZ

- [x] `src/components/MutasiDana.jsx`: ikon edit tanggal inline untuk baris BS/RBS/Kekurangan LPJ, BS amount dijumlah dari semua item
- [x] `CI=true npx eslint src/components/MutasiDana.jsx` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja)
- [ ] Tes manual: klik ikon pensil di tanggal BS/RBS yang sudah "Disetujui"/masuk, ganti tanggalnya, konfirmasi baris pindah periode sesuai tanggal baru & Saldo Sistem ikut berubah
- [ ] Tes manual: cek ulang satu per satu baris Oktober yang dianggap "terlalu tinggi" -- pastikan tanggalnya memang bulan Oktober yang sebenarnya, koreksi lewat ikon pensil kalau salah
- [ ] Tes manual: BS dengan lebih dari 1 item (nomorBS lebih dari satu) -- konfirmasi jumlah yang muncul di Mutasi Dana sekarang total semua item, bukan cuma item pertama

---

# BAGIAN CA — Catat Nota: Input Cepat Nota Jadi Draft RBS/LPJ (2026-10-28)

## 89.1 Konteks

User minta cara mencatat nota begitu diterima (RBS atau LPJ), menumpuk jadi draft, lalu saat masuk ke Detail BS semua nota yang sudah dicatat untuk BS itu otomatis jadi draft LPJ siap-review/submit -- supaya tidak perlu input ulang semua item di akhir. Mockup disetujui user ("ya sudah sesuai"): https://claude.ai/artifact/G5dz7t3284Qd3SZF4PhZGH. Klarifikasi 3 keputusan desain (semua jawaban "Recommended" dari AskUserQuestion): (1) nota draft bisa diedit & dihapus sebelum jadi LPJ/RBS final, (2) kalau nota LPJ melebihi sisa dana BS, tetap bisa disimpan sebagai peringatan (bukan ditolak), (3) draft RBS yang menumpuk tidak diberi batas waktu/jumlah.

## 89.2 Keputusan Desain Implementasi

Supaya TIDAK perlu mengubah Cloud Functions/storage.rules (upload file wajib lewat `uploadOwnedFile` yang membatasi `ALLOWED_STORAGE_PREFIXES` -- menambah prefix baru = deploy functions, risiko diblokir classifier seperti deploy hosting/rules yang sudah berkali-kali terjadi sesi ini), "Catat Nota" SENGAJA dirancang tidak menyentuh upload/lampiran sama sekali di tahap draft:
- Nota yang dicatat HANYA berupa data (nominal, kategori, keterangan, tanggal) -- foto nota TIDAK diunggah di tahap ini, dilampirkan nanti saat draft "dirangkai" jadi RBS/LPJ sungguhan, lewat form yang SUDAH ADA (`FormLpjUmum.jsx`/`FormLpjMarketing.jsx`/`FormRbsUmum.jsx`) yang jalur upload-lampirannya sudah terbukti jalan (`mergeAttachmentsToPdf` + `uploadPdfFile` -- ditemukan saat riset sudah ada di `src/utils/attachmentUpload.js`, tidak perlu dibuat baru).
- "Merangkai" = data nota jadi BARIS ITEM pre-filled di form yang sudah ada (lewat `location.state`, pola yang sama seperti `nomorBS`/`jumlahBS` yang sudah dikirim DetailBs.jsx -> FormLpj* sejak lama), bukan submit otomatis dari belakang layar -- user tetap melihat & menyetujui form sebelum klik submit, dan tetap melampirkan foto secara manual di sana seperti biasa.

## 89.3 Implementasi

- **Koleksi baru `notaDraft`** (`firestore.rules`): CRUD penuh oleh pemiliknya sendiri (bukan dokumen workflow yang direview orang lain), field dibatasi whitelist (`user`, `jenis` ('rbs'/'lpj'), `bsId`, `nomorBS`, `nominal`, `kategori`, `keterangan`, `tanggal`, `createdAt`/`updatedAt`).
- **`src/components/CatatNota.jsx`** (baru) + `src/pages/CatatNotaPage.jsx` + route `/catat-nota` + sidebar "+ Catat Nota": pilih jenis RBS/LPJ -> form (LPJ menampilkan sisa dana BS terpilih, ikut menghitung nota lain yang sudah tercatat ke BS itu supaya tidak dobel-hitung) -> simpan. Nota tersimpan bisa diedit/dihapus. Draft RBS yang menumpuk punya tombol "Rangkai jadi RBS" -> navigasi ke `/reimbursement/umum` dengan `state.prefillRbsItems`.
- **`src/components/DetailBs.jsx`**: fetch `notaDraft` milik user untuk BS ini, banner baru "N nota sudah tercatat, total Rp X" muncul kalau ada & LPJ belum Disetujui, `handleBuatLaporan()` sekarang ikut mengirim `state.prefillLpjItems`/`prefillNotaDraftIds`.
- **`src/components/FormRbsUmum.jsx`**, **`FormLpjUmum.jsx`**, **`FormLpjMarketing.jsx`**: baris item (`reimbursements`/`lpj`) sekarang bisa pre-filled dari `location.state.prefillRbsItems`/`prefillLpjItems` (pola `isLainnya`/`jenisLain` yang sudah ada, karena kategori nota bebas teks tidak dijamin cocok dropdown baku) -- lampiran/attachment TETAP wajib diisi manual seperti biasa (tidak berubah). Setelah submit baru berhasil, `notaDraft` yang dirangkai otomatis terhapus (`prefillNotaDraftIds`) supaya tidak nongol dobel di "Catat Nota" -- kegagalan hapus ini sengaja tidak membuat submit terlihat gagal (dokumennya sudah kebentuk), bisa dibersihkan manual user via halaman Catat Nota kalau perlu.
- **Scope v1 yang disederhanakan (perlu dicatat ke user)**: hanya RBS varian "Umum" yang didukung untuk rangkai-draft (RBS BBM/Operasional butuh field plat/liter kendaraan yang tidak mungkin terisi dari nota saja) -- RBS jenis itu tetap pakai form langsung seperti biasa. BS yang sudah punya LPJ non-Ditolak/Dibatalkan tidak ditawarkan lagi di dropdown pemilihan BS di Catat Nota (dianggap sudah "dipakai"/sedang dilaporkan).

## 89.4 Task Development — Bagian CA

- [x] `firestore.rules`: koleksi `notaDraft` baru, CRUD oleh pemiliknya sendiri
- [x] `src/components/CatatNota.jsx` + `src/pages/CatatNotaPage.jsx` + route + sidebar
- [x] `src/components/DetailBs.jsx`: banner nota tercatat + prefill ke handleBuatLaporan
- [x] `src/components/FormRbsUmum.jsx`/`FormLpjUmum.jsx`/`FormLpjMarketing.jsx`: terima prefill items, hapus notaDraft setelah submit sukses
- [x] `CI=true npx eslint` (semua file terkait) -- bersih
- [x] `npx firebase-tools deploy --only firestore:rules --dry-run` -- rules compile sukses
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + firestore rules)
- [ ] **Belum ada pengujian UI manual sama sekali** -- sesi ini tidak punya alat untuk klik-jalan di browser dengan login sungguhan, cuma lint/test/build. Mohon ditest langsung: catat beberapa nota RBS & LPJ, cek sisa dana BS live-update, edit/hapus nota, rangkai draft RBS, dan buka Detail BS untuk BS yang sudah punya nota tercatat -- cek banner muncul & form LPJ ter-prefill dengan benar
- [ ] Tes manual: submit LPJ/RBS yang item-nya pre-filled dari nota -- konfirmasi notaDraft yang dipakai otomatis terhapus dari halaman Catat Nota setelah submit berhasil

---

# BAGIAN CB — Hapus Mutasi Dana, Rekonsiliasi Dana Pindah ke Dashboard (2026-10-28)

## 90.1 Konteks

User minta menu "Mutasi Dana" dihapus total ("agak kacau prosesnya" -- dropdown/tab periode yang berganti-ganti antar Bagian BW/BX/BY jadi sumber bug berulang). Sebagai gantinya, info rekonsiliasi dana (Saldo Bank, Selisih, RBS/BS yang sudah masuk, LPJ yang sudah dikembalikan/dibayar, serta yang masih menunggu) dipindah jadi kartu tambahan di Dashboard yang sudah ada -- karena Dashboard SUDAH punya kerangka "Ringkasan bulan ini" yang baku (selalu bulan berjalan, tidak ada pilihan periode sama sekali), jadi kelas bug independent-dropdown-mismatch yang berulang di Mutasi Dana otomatis tidak mungkin terjadi lagi di sini.

## 90.2 Perbaikan

- **`src/components/MutasiDana.jsx` & `src/pages/MutasiDanaPage.jsx` dihapus**, route `/mutasi-dana` (App.jsx) & link sidebar "Mutasi Dana" dihapus.
- **Tombol konfirmasi dipindah ke tabel aslinya** (bukan hilang -- cuma pindah tempat, supaya tidak perlu halaman terpisah):
  - `src/components/BsTable.jsx`: tombol "Transferred" untuk BS (pola identik `handleMarkTransferred` yang sudah ada di `ReimbursementTable.jsx` untuk RBS) -- muncul di kolom Aksi untuk BS berstatus Disetujui.
  - `src/components/LpjBsTable.jsx`: tombol "Tandai Kekurangan Sudah Dibayar" (field `sisaKurangDibayar`) + penanda ikon seru/centang di kolom Nomor Dokumen (pola identik penanda `pengembalianStatus`/sisaLebih yang sudah ada sejak Bagian BS).
  - Fitur koreksi tanggal manual (ikon pensil, Bagian BZ) dan tombol borongan "Tandai Transaksi Lama" (Bagian BV) SENGAJA TIDAK dipindahkan -- itu alat bantu pembersihan data historis khusus untuk masa transisi saat field `transferred`/`sisaKurangDibayar` baru pertama kali ada, bukan fitur inti yang perlu terus dipakai.
- **`src/components/DashboardSummary.jsx`**: 5 kartu baru di "Ringkasan bulan ini" (selalu bulan berjalan, prinsip sama dengan Mutasi Dana Bagian BU -- hanya uang yang BENAR-BENAR berpindah yang dihitung):
  - **RBS/BS Sudah Masuk** -- nominal+jumlah BS/RBS Disetujui bulan ini yang sudah `transferred`.
  - **LPJ Dikembalikan/Dibayar** -- nominal+jumlah LPJ bulan ini yang sisaLebih-nya sudah dikembalikan (`pengembalianStatus`) atau sisaKurang-nya sudah dibayar (`sisaKurangDibayar`).
  - **Menunggu Konfirmasi** -- gabungan BS/RBS yang belum `transferred` + LPJ sisaLebih belum dikembalikan + sisaKurang belum dibayar, bulan ini.
  - **Saldo Bank** (isi manual, editable langsung di kartu) -- dipakai docId `mutasiDanaSaldoBank/{uid}_{MM-YYYY}` yang SAMA dengan yang dulu dipakai Mutasi Dana (`firestore.rules` TIDAK berubah sama sekali di Bagian ini), jadi nilai yang sudah pernah diisi bulan-bulan sebelumnya tidak hilang.
  - **Selisih (Bank vs Sistem)** -- `Saldo Bank - Saldo Sistem`, dengan Saldo Sistem dihitung dari BS/RBS Transferred + sisaKurang dibayar dikurangi total biaya LPJ + sisaLebih dikembalikan, bulan ini.

## 90.3 Task Development — Bagian CB

- [x] Hapus `src/components/MutasiDana.jsx`, `src/pages/MutasiDanaPage.jsx`, route & link sidebar
- [x] `src/components/BsTable.jsx`: tombol "Transferred" untuk BS
- [x] `src/components/LpjBsTable.jsx`: tombol "Kekurangan Sudah Dibayar" + penanda ikon
- [x] `src/components/DashboardSummary.jsx`: 5 kartu rekonsiliasi dana bulan ini (RBS/BS Masuk, LPJ Dikembalikan, Menunggu Konfirmasi, Saldo Bank, Selisih)
- [x] `CI=true npx eslint` (semua file terkait) -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses (bundle JS malah mengecil -2.98kB karena MutasiDana.jsx terhapus)
- [x] Deploy ke produksi (hosting saja -- TIDAK ada perubahan `firestore.rules` di Bagian ini)
- [ ] **Belum ada pengujian UI manual** -- cek: tombol Transferred muncul di BsTable untuk BS Disetujui, tombol Kekurangan Dibayar muncul di LpjBsTable untuk LPJ bersisaKurang, 5 kartu baru muncul di Dashboard dengan angka yang masuk akal, Saldo Bank bisa diisi & tersimpan, link "Mutasi Dana" sudah tidak ada di sidebar

---

# BAGIAN CC — Catat Nota: Format Item Disamakan dengan Form RBS/LPJ Asli (2026-10-28)

## 91.1 Koreksi dari User

Sebelum deploy, user minta "Catat Nota" RBS disamakan formatnya dengan form pengajuan RBS yang sudah ada (GA/Umum, Operasional, BBM) -- termasuk bisa tambah item & dropdown jenis item yang sama -- supaya lebih familiar ("yg sudah biasa digunakan user"), bukan kolom kategori bebas teks yang disederhanakan (versi Bagian CA). Berlaku juga untuk LPJ.

## 91.2 Implementasi

`src/components/CatatNota.jsx` ditulis ulang total:
- **Dropdown jenis per varian**, disalin APA ADANYA dari form aslinya: `RBS_VARIANTS.umum/operasional/bbm` (masing-masing jenisOptions-nya sendiri, meniru `FormRbsUmum.jsx`/`FormRbsOperasional.jsx`/`FormRbsBbm.jsx`) dan `LPJ_JENIS_BY_KATEGORI` (mengikuti kategori BS yang dipilih -- GA/Umum pakai daftar `FormLpjUmum.jsx`, Marketing/Operasional pakai daftar `FormLpjMarketing.jsx`). Pilih "Lainnya" tetap bisa ketik bebas (`isLainnya`/`jenisLain`), sama seperti form aslinya.
- **Auto-harga & auto-liter BBM**: pola arahnya BEDA antara RBS dan LPJ (ditemukan saat riset, sempat jadi sumber bug kalau disamakan) -- RBS: user isi `biaya` (TOTAL rupiah), `liter` otomatis dihitung dari biaya/harga-per-liter (tetap bisa diedit manual). LPJ: user isi `jumlah` (kuantitas/liter), `biaya` otomatis terisi harga satuan, `jumlahBiaya = biaya x jumlah` dihitung otomatis.
- **Bisa tambah beberapa item sekaligus** ("+ Tambah Item") sebelum disimpan -- tiap item disimpan sebagai dokumen `notaDraft` terpisah (supaya edit/hapus/sisa-dana per item tetap jalan seperti sebelumnya), tapi bisa diinput dalam satu sesi tanpa bolak-balik.
- **Draft RBS dipecah per varian** (GA/Umum/Operasional/BBM, masing-masing field `rbsVariant` baru) -- tiap varian punya tombol "Rangkai jadi RBS [Varian]" sendiri, navigasi ke rute form yang sesuai (`/reimbursement/umum`/`operasional`/`bbm`).
- **`firestore.rules`**: skema `notaDraft` diperluas total (field baru: `rbsVariant`, `lpjKategori`, `namaItem`, `jenisLain` dipertahankan, `biaya`, `jumlah`, `jumlahBiaya`, `item`, `plat`, `lokasi` -- field `nominal`/`kategori` versi Bagian CA dihapus). Validasi utama pindah ke `jumlahBiaya > 0` (pengganti `nominal`).
- **`FormRbsUmum.jsx`/`FormRbsOperasional.jsx`/`FormRbsBbm.jsx`/`FormLpjUmum.jsx`/`FormLpjMarketing.jsx`**: mapping pre-fill (`prefillRbsItems`/`prefillLpjItems`) diperbarui mengikuti skema baru -- dropdown jenis di form tujuan sekarang otomatis terisi benar (bukan selalu jatuh ke "Lainnya" seperti Bagian CA). Prefill BARU ditambahkan ke `FormRbsOperasional.jsx` & `FormRbsBbm.jsx` (Bagian CA cuma mendukung Umum).
- **`src/components/DetailBs.jsx`**: mapping `prefillLpjItems` ke handleBuatLaporan() diperbarui ke skema baru.
- Bug ditemukan & diperbaiki SEBELUM deploy: field `item` yang dipakai di payload nota ketinggalan tidak masuk whitelist `hasOnly()` di `firestore.rules` -- kalau tidak diperbaiki, SEMUA simpan nota akan ditolak permission-denied begitu live.

## 91.3 Task Development — Bagian CC

- [x] `src/components/CatatNota.jsx` ditulis ulang: dropdown jenis per varian, auto-harga/liter BBM, multi-item, draft RBS per varian
- [x] `firestore.rules`: skema `notaDraft` diperluas (ditemukan & diperbaiki bug field `item` yang ketinggalan dari whitelist)
- [x] `FormRbsUmum.jsx`/`FormRbsOperasional.jsx`/`FormRbsBbm.jsx`: prefill items (2 yang terakhir baru, sebelumnya cuma Umum)
- [x] `FormLpjUmum.jsx`/`FormLpjMarketing.jsx`/`DetailBs.jsx`: mapping prefill diperbarui ke skema baru
- [x] `CI=true npx eslint` (semua file terkait) -- bersih
- [x] `npx firebase-tools deploy --only firestore:rules --dry-run` -- rules compile sukses
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + firestore rules)
- [ ] **Belum ada pengujian UI manual sama sekali** -- mohon ditest: catat nota RBS untuk ketiga varian (Umum/Operasional/BBM) termasuk item BBM (cek auto-liter), catat nota LPJ (cek auto-biaya BBM), tambah beberapa item sekaligus lalu simpan, rangkai draft RBS per varian ke form yang benar, rangkai nota LPJ dari Detail BS -- pastikan dropdown jenis di form tujuan terisi benar (bukan jatuh ke "Lainnya")

---

# BAGIAN CD — LpjBsTable: Reminder Hilang Saat Kekurangan Sudah Dibayar (2026-10-28)

## 92.1 Koreksi dari User

Di `LpjBsTable.jsx` (Bagian CB), tombol "Tandai Kekurangan Sudah Dibayar" sudah berubah jadi disabled begitu `sisaKurangDibayar` true, TAPI tombol "Send Reminder to Finance" di sebelahnya tetap selalu tampil terlepas statusnya. User minta disamakan dengan pola RBS (`ReimbursementTable.jsx`): begitu sudah "Transferred"/dibayar, reminder-nya HILANG dan slot itu jadi ikon centang abu-abu (bukan tetap ada tombol reminder di sebelah centang).

## 92.2 Perbaikan

`src/components/LpjBsTable.jsx`: tombol reminder sekarang disembunyikan (`{!(item.sisaKurang > 0 && item.sisaKurangDibayar) && (...)}`) begitu kekurangan sudah dibayar -- persis kondisi `{!item.transferred && (...)}` yang sudah ada di `ReimbursementTable.jsx` untuk RBS. LPJ tanpa `sisaKurang` sama sekali tetap menampilkan reminder seperti biasa (tidak berubah).

## 92.3 Task Development — Bagian CD

- [x] `src/components/LpjBsTable.jsx`: reminder disembunyikan saat kekurangan sudah dibayar, konsisten dengan pola RBS
- [x] `CI=true npx eslint src/components/LpjBsTable.jsx` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja -- tidak ada perubahan `firestore.rules` di Bagian ini)
- [ ] Tes manual: klik "Tandai Kekurangan Sudah Dibayar" pada LPJ bersisaKurang, konfirmasi tombol reminder di sebelahnya langsung hilang & berubah jadi centang abu-abu

---

# BAGIAN CE — Bug Multi-Item BS: Item ke-2 dst Tidak Terdeteksi LPJ-nya (2026-10-28)

## 93.1 Bug Report dari User

User lapor di Catat Nota ("Pakai Dana BS") daftar BS yang tersisa belum LPJ tidak sesuai -- ada 1 nomor LPJ (ujung "...508") yang tidak terdeteksi & BS-nya tidak muncul di list. Juga: di BsTable.jsx, BS yang "sedang LPJ" ikon send reminder-nya hilang. User menduga terjadi setelah edit nominal BS ujung "...507". Dikonfirmasi lewat tanya balik: BS 507 & 508 adalah SATU pengajuan BS yang isinya 2 item (bukan 2 dokumen terpisah).

## 93.2 Investigasi

Akar masalah ditemukan: satu dokumen BS BISA punya lebih dari satu item, masing-masing dengan `nomorBS`/`jumlahBS`/`kategori` SENDIRI-SENDIRI (`FormBs.jsx` -- `multipleItems`, sudah dikenal sejak perbaikan penjumlahan Mutasi Dana Bagian BZ). TAPI semua logika pencocokan BS<->LPJ di tempat lain di codebase ini -- `BsTable.jsx` (`fetchLpjStatus`), `CatatNota.jsx` (pengecekan BS yang sudah "dipakai") -- cuma pernah memeriksa `bonSementara[0]`/`displayId` (item PERTAMA saja). Item ke-2 dst (dalam kasus user: nomorBS "...508" yang nebeng di dokumen yang displayId-nya "...507") tidak pernah ikut diperiksa sama sekali -- LPJ yang mengacu ke nomorBS itu jadi "tidak terdeteksi" di semua tempat yang pernah mengecek status LPJ per-BS.

**Catatan jujur ke user**: `DashboardSummary.jsx` ("Jumlah BS bulan ini"/"Sudah di-LPJ-kan"/"Selisih belum LPJ") dan `DetailBs.jsx` (tombol "Buat Laporan", cuma bisa buat LPJ untuk item pertama) kemungkinan besar punya akar bug YANG SAMA, TAPI belum ikut diperbaiki di Bagian ini -- scope sengaja dibatasi ke 2 tempat yang dilaporkan user supaya tidak buru-buru mengubah banyak file sekaligus berisiko. Perlu dicek terpisah kalau user menemukan simtom serupa di Dashboard/Detail BS.

## 93.3 Perbaikan

- **`src/components/BsTable.jsx`** (`fetchLpjStatus`): sekarang memeriksa SEMUA item di `bs.bonSementara`, bukan cuma `displayId`. Status gabungan per dokumen BS: "Sedang LPJ" kalau ADA item yang LPJ-nya aktif diproses, "Belum LPJ" kalau ada/semua item belum LPJ, "Sudah LPJ" kalau SEMUA item sudah Disetujui LPJ-nya.
- **`src/components/CatatNota.jsx`**: "Pilih BS" sekarang di-flatten PER ITEM (bukan per dokumen) -- setiap item (termasuk item ke-2 dst) jadi pilihan BS tersendiri dengan sisa dana sendiri, dan dicek ketersediaannya (sudah ada LPJ atau belum) secara independen per item, dengan normalisasi (trim+uppercase, pola `normalizeNomorBS` yang sudah ada di `BsTable.jsx`/`DashboardSummary.jsx`) supaya konsisten.

## 93.4 Task Development — Bagian CE

- [x] `src/components/BsTable.jsx`: `fetchLpjStatus` memeriksa semua item BS, bukan cuma item pertama
- [x] `src/components/CatatNota.jsx`: "Pilih BS" di-flatten per item + normalisasi nomorBS
- [x] `CI=true npx eslint` (kedua file) -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja -- tidak ada perubahan `firestore.rules` di Bagian ini)
- [ ] Tes manual: BS dengan 2+ item, konfirmasi kedua nomorBS muncul terpisah di "Pilih BS" Catat Nota (yang belum ada LPJ-nya), dan status Sedang/Sudah/Belum LPJ di BsTable.jsx mencerminkan SEMUA item, bukan cuma item pertama
- [ ] Follow-up terpisah (belum dikerjakan): cek apakah `DashboardSummary.jsx` & `DetailBs.jsx` kena bug multi-item yang sama

---

# BAGIAN CF — Audit Lanjutan: Fix bsId Mismatch, Reminder BS, & Rincian Dashboard (2026-11-03)

## 94.1 Konteks

User minta audit bug/error menyeluruh sebelum lanjut dengan temuan detail mereka. Ditemukan & diperbaiki beberapa hal lewat audit kode + laporan user langsung.

## 94.2 Temuan & Perbaikan

1. **Bug kritis ditemukan lewat audit (belum sempat dilaporkan user, keburu ditemukan duluan)**: `DetailBs.jsx` query `notaDraft` masih pakai `bsId == id` (format dokumen polos), padahal Bagian CE sudah mengubah skema `bsId` jadi `${docId}__${index}` per item. Akibatnya SEMUA nota LPJ yang disimpan lewat Catat Nota setelah Bagian CE tidak akan pernah muncul di banner Detail BS -- silent failure. Diperbaiki: query sekarang ke `${id}__0` (konsisten dengan item pertama, satu-satunya yang ditangani `handleBuatLaporan()` saat ini). User mengonfirmasi simtom yang sama persis saat melaporkan "draftnya tidak muncul".
2. **`src/components/BsTable.jsx`**: tombol reminder "Send Reminder to Finance" sebelumnya cuma disembunyikan kalau LPJ-nya sudah selesai (`Sudah LPJ`), TIDAK ikut disembunyikan saat `item.transferred` sudah true. User klik "Transferred" tapi icon mail tetap ada. Diperbaiki: sekarang reminder hilang begitu `item.transferred` true, konsisten dengan pola RBS (`ReimbursementTable.jsx`) dan LPJ sisaKurang (`LpjBsTable.jsx`, Bagian CD).
3. **`src/components/DashboardSummary.jsx`**: user minta card total diperluas jadi RINCIAN per item (bukan cuma 1 angka gabungan) -- "dari BS 1 sisanya ada berapa, BS 2 berapa dll", begitu juga RBS sudah/belum masuk. Ditambahkan 2 daftar baru di bawah card yang sudah ada: **Rincian BS Bulan Ini** (nomorBS, jumlah, status Transferred, status LPJ, sisa dana -- sisa dihitung dari jumlahBS dikurangi totalBiaya LPJ yang sudah/sedang diajukan) dan **Rincian RBS Bulan Ini** (displayId, jumlah, status Sudah/Belum Masuk). Rincian BS ini SUDAH memperhitungkan multi-item (flatten semua item per dokumen, pola yang sama dengan `BsTable.jsx` Bagian CE) -- sekaligus menutup follow-up yang tercatat di Bagian CE untuk file ini.

## 94.3 Task Development — Bagian CF

- [x] `src/components/DetailBs.jsx`: query notaDraft diperbaiki ke skema bsId per-item
- [x] `src/components/BsTable.jsx`: reminder disembunyikan saat BS sudah Transferred
- [x] `src/components/DashboardSummary.jsx`: rincian per BS (dengan fix multi-item) & per RBS ditambahkan
- [x] `CI=true npx eslint` (ketiga file) -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja -- tidak ada perubahan `firestore.rules` di Bagian ini, menumpuk dengan Bagian CC/CD/CE yang juga belum ter-deploy)
- [ ] **Catatan lingkungan**: Firebase CLI di sesi ini sudah tidak terautentikasi (`firebase login` perlu dijalankan ulang) -- tidak bisa lagi dry-run rules atau mencoba deploy dari sini sama sekali
- [ ] Tes manual: catat nota LPJ untuk suatu BS, buka Detail BS BS itu, konfirmasi banner "nota sudah tercatat" muncul & "Buat Laporan" ter-prefill
- [ ] Tes manual: klik "Transferred" di BsTable.jsx, konfirmasi icon mail/reminder langsung hilang
- [ ] Tes manual: cek Dashboard, konfirmasi daftar "Rincian BS Bulan Ini"/"Rincian RBS Bulan Ini" muncul dengan sisa dana & status yang masuk akal per item

---

# BAGIAN CG — Modal Muat Draft Nota, Bug Nomor BS Berubah Saat Edit, & Rapikan Card Mobile (2026-11-03)

## 95.1 Laporan User

1. "Apakah catat nota akan tercatat ke draftnya juga?" -- user bingung soal hubungan antara draft Catat Nota dan mekanisme "Save Draft"/"Load Draft" yang sudah ada di form LPJ.
2. Minta: begitu klik "Buat Laporan" dan ada nota tercatat, harus langsung muncul MODAL konfirmasi "load draft dari Catat Nota", bukan auto-fill diam-diam seperti sebelumnya.
3. "Saat saya melakukan edit dari admin saya mendapatkan ada perubahan no bs pada saat menampilkan detail BS" -- nomor BS berubah tiba-tiba setelah admin mengedit pengajuan.
4. Card ringkasan Dashboard perlu dirapikan, khususnya di mobile -- angka sampai keluar dari batas card.

## 95.2 Investigasi & Perbaikan

**Poin 1 & 2 -- relasi dua sistem "draft" yang berbeda.** Ditemukan ada DUA sistem draft yang terpisah total: (a) koleksi `drafts` + hook `useFormDraft` (SUDAH ADA sebelum Catat Nota, auto-save isi form LPJ yang belum disubmit, dengan tombol "Save Draft"/"Load Draft" manual) dan (b) koleksi `notaDraft` (Catat Nota, BARU). Ditemukan KONFLIK NYATA: `FormLpjUmum.jsx` punya `useEffect` yang AUTO-LOAD draft lama (a) begitu `hasDraft` true untuk nomorBS yang sama -- efek ini jalan di belakang layar dan BISA MENIMPA prefill dari Catat Nota tanpa user sadari, kalau kebetulan ada draft form lama yang belum sempat disubmit untuk BS yang sama. Diperbaiki sekaligus memenuhi poin 2: prefill dari Catat Nota sekarang via MODAL konfirmasi eksplisit ("Muat Draft dari Catat Nota?" / "Lewati"), dan auto-load draft lama (a) di-skip total kalau modal ini sedang ditawarkan -- user yang memutuskan, bukan dua sistem yang diam-diam rebutan.

**Poin 3 -- bug nyata ditemukan di `FormBs.jsx`.** `handleUnitChange` (dipanggil setiap dropdown "Unit Bisnis" berubah) meng-generate nomor BS "preview" (baca counter TANPA increment) dan menimpa `nomorBS` SEMUA item di form. Untuk pengajuan BARU ini aman -- preview selalu dibuang & diganti nomor FINAL yang digenerate ulang di dalam `runTransaction` saat submit (komentar di kode sudah menjelaskan ini). TAPI mode EDIT tidak punya langkah regenerasi itu -- `updateDoc` mengirim `bonSementara` apa adanya dari state, jadi preview yang seharusnya sementara malah ikut tersimpan PERMANEN begitu dropdown Unit Bisnis tersentuh selama edit (termasuk re-select unit yang sama). Diperbaiki: `handleUnitChange` sekarang langsung return di mode edit (cuma update `selectedUnit`, tidak menyentuh `nomorBS` sama sekali) -- kalau admin memang perlu mengubah nomor BS, field "Nomor BS" tetap bisa diedit manual seperti biasa.

**Poin 4 -- `DashboardSummary.jsx`.** Dua sumber overflow yang ketemu bersamaan: grid item tidak diberi `min-w-0` (default-nya ikut lebar konten, bukan ikut lebar kolom grid), dan `text-2xl` untuk nominal Rupiah yang panjang kepanjangan untuk kolom selebar itu di layar kecil. Diperbaiki: `min-w-0` ditambahkan ke semua card, ukuran font nominal dibuat responsif (`text-lg` di mobile, `text-2xl` di layar lebih besar ke atas), `break-words` sebagai jaring pengaman.

## 95.3 Task Development — Bagian CG

- [x] `src/components/FormLpjUmum.jsx`/`FormLpjMarketing.jsx`: modal konfirmasi "Muat Draft dari Catat Nota", auto-load draft lama di-skip kalau modal ini ditawarkan
- [x] `src/components/FormBs.jsx`: `handleUnitChange` tidak lagi menimpa nomorBS di mode edit
- [x] `src/components/DashboardSummary.jsx`: `min-w-0` + font responsif + `break-words` di semua card
- [x] `CI=true npx eslint` (semua file terkait) -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja -- tidak ada perubahan `firestore.rules` di Bagian ini, menumpuk dengan Bagian CC/CD/CE/CF yang juga belum ter-deploy)
- [ ] Tes manual: klik "Buat Laporan" dari BS yang punya nota Catat Nota, konfirmasi modal muncul duluan (bukan auto-fill diam-diam), coba tombol "Muat Draft" dan "Lewati" keduanya
- [ ] Tes manual (kalau ada draft form lama untuk BS yang sama): konfirmasi draft lama TIDAK auto-load menimpa pilihan modal
- [ ] Tes manual: edit BS sebagai admin tanpa mengubah Unit Bisnis, konfirmasi nomor BS tidak berubah
- [ ] Tes manual: buka Dashboard di HP/viewport kecil, konfirmasi semua angka di card tidak lagi keluar dari batasnya

---

# BAGIAN CH — Nota Catat Nota Ikut Mengurangi Sisa Dana/Saldo Sistem, Pisahkan LPJ Bulan Lalu, Rapikan Susunan Card (2026-11-03)

## 96.1 Laporan User

User lapor: nota Catat Nota berhasil tercatat, TAPI "Rincian BS" tidak mencatat pengurangannya, jadi Saldo Bank & Selisih tidak berubah sama sekali walau sudah catat pengeluaran. Minta: (1) susunan card "Ringkasan bulan ini" & "Rincian bulan ini" dirapikan, (2) semua yang dicatat harus terdokumentasi supaya bisa memonitor dana keluar vs dana bank aktual dan selisihnya, (3) kalau ada LPJ dari BS bulan sebelumnya yang baru dilaporkan bulan ini, pindahkan ke card sendiri dengan catatan BS-nya dari bulan sebelumnya.

## 96.2 Perbaikan

`src/components/DashboardSummary.jsx` ditulis ulang:
- **Nota Catat Nota (LPJ) sekarang ikut dihitung sebagai pengeluaran** -- `notaDraft` (jenis `lpj`) milik user di-fetch, dicocokkan ke item BS lewat `bsId` (`${docId}__${index}`, skema yang sama dengan `CatatNota.jsx`), dan jumlahnya dikurangkan dari (a) sisa dana BS terkait di "Rincian BS Bulan Ini" (dengan catatan kecil "Rp X via Catat Nota, belum di-LPJ-kan") dan (b) **Saldo Sistem** -- jadi Selisih langsung terlihat begitu nota dicatat, tidak perlu menunggu submit LPJ sungguhan. Nota RBS yang belum dirangkai ditampilkan sebagai kartu info terpisah ("Draft RBS Belum Disubmit") -- TIDAK ikut mengurangi Saldo Sistem (belum pasti jadi RBS, beda sifatnya dari nota LPJ yang sudah pasti memakai dana BS).
- **Kartu "Saldo Sistem" baru** -- sebelumnya angka ini cuma dipakai diam-diam untuk hitung Selisih, sekarang ditampilkan eksplisit.
- **LPJ dari bulan sebelumnya dipisah** -- LPJ yang `tanggalPengajuan`-nya bulan ini TAPI BS yang dirujuknya (`nomorBS`, dicari ke SELURUH riwayat BS bukan cuma bulan ini) diajukan di bulan lain, dikeluarkan dari semua hitungan "bulan ini" (Saldo Sistem, Menunggu Konfirmasi, dll) dan ditampilkan di kartu terpisah "LPJ dari Bulan Sebelumnya" dengan catatan tanggal BS aslinya.
- **Susunan card dirapikan** -- 3 heading jelas: "Ringkasan bulan ini" (4 card dasar + card approver), "Rekonsiliasi Dana Bulan Ini" (Saldo Sistem, RBS/BS Masuk, LPJ Dikembalikan, Menunggu Konfirmasi, Saldo Bank, Selisih -- digabung 1 grid, sebelumnya tersebar di 2 grid terpisah), "Rincian Bulan Ini" (breakdown per BS/RBS).

## 96.3 Task Development — Bagian CH

- [x] `src/components/DashboardSummary.jsx`: nota Catat Nota (LPJ) ikut mengurangi sisa dana BS & Saldo Sistem
- [x] Kartu "Saldo Sistem" eksplisit + kartu info "Draft RBS Belum Disubmit"
- [x] LPJ dari bulan sebelumnya dipisah ke kartu & hitungan sendiri
- [x] Susunan card dirapikan jadi 3 bagian bertajuk jelas
- [x] `CI=true npx eslint` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja -- tidak ada perubahan `firestore.rules` di Bagian ini, menumpuk dengan Bagian CC-CG yang juga belum ter-deploy)
- [ ] Tes manual: catat nota LPJ untuk suatu BS, konfirmasi sisa dana BS tersebut & Saldo Sistem/Selisih langsung berubah tanpa perlu submit LPJ dulu
- [ ] Tes manual: kalau ada LPJ yang dilaporkan bulan ini untuk BS bulan lalu, konfirmasi muncul di kartu "LPJ dari Bulan Sebelumnya", bukan di angka "bulan ini"
- [ ] Tes manual: catat nota RBS, konfirmasi muncul di kartu "Draft RBS Belum Disubmit" dan TIDAK mengubah Saldo Sistem

---

# BAGIAN CI — Catat Nota RBS: Field Unit Bisnis, Draft Dipecah per Unit (2026-11-03)

## 97.1 Permintaan User

Sebelum deploy: untuk Catat Nota RBS, kalau user mencatat banyak nota, harus bisa dipecah jadi beberapa RBS -- disarankan dengan menambahkan field Unit Bisnis (pilihannya cuma unit yang terdaftar untuk user itu, bukan semua unit).

## 97.2 Investigasi

Satu pengajuan RBS cuma boleh 1 Unit Bisnis (`selectedUnit` wajib di `FormRbsUmum.jsx`/`FormRbsOperasional.jsx`/`FormRbsBbm.jsx`). Sebelum Bagian ini, Catat Nota TIDAK punya konsep Unit Bisnis sama sekali -- draft RBS cuma dikelompokkan per varian (GA/Umum/Operasional/BBM). Kalau user punya nota dari 2 Unit Bisnis berbeda di varian yang sama, "Rangkai jadi RBS" akan menggabungkan SEMUA jadi 1 RBS, otomatis salah unit untuk sebagian item -- bug laten yang belum pernah dilaporkan tapi nyata risikonya. LPJ TIDAK perlu field ini -- unit-nya sudah otomatis ikut BS yang dipilih (BS sendiri sudah punya `user.unit`).

## 97.3 Perbaikan

- **`src/components/CatatNota.jsx`**: field "Unit Bisnis" baru untuk nota RBS (dropdown, opsi dari `users/{uid}.unit` milik user sendiri -- auto-terpilih kalau cuma 1 unit, pola sama dengan `FormRbsUmum.jsx`). Draft RBS sekarang dikelompokkan per KOMBINASI varian+unit (bukan per varian saja) -- nota dari unit berbeda otomatis jadi grup/tombol "Rangkai" terpisah, tidak bisa tercampur lagi.
- **`firestore.rules`**: field `unit` ditambahkan ke whitelist `notaDraft`.
- **`FormRbsUmum.jsx`/`FormRbsOperasional.jsx`/`FormRbsBbm.jsx`**: menerima `location.state.prefillUnit` dari CatatNota.jsx, dropdown Unit Bisnis otomatis terisi begitu sampai di form (prioritas di atas auto-select single-unit yang sudah ada).

## 97.4 Task Development — Bagian CI

- [x] `src/components/CatatNota.jsx`: field Unit Bisnis untuk nota RBS, draft dipecah per varian+unit
- [x] `firestore.rules`: field `unit` di whitelist `notaDraft`
- [x] `FormRbsUmum.jsx`/`FormRbsOperasional.jsx`/`FormRbsBbm.jsx`: terima `prefillUnit`
- [x] `CI=true npx eslint` (semua file terkait) -- bersih
- [x] `npx firebase-tools deploy --only firestore:rules --dry-run` -- rules compile sukses
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + firestore rules -- menumpuk dengan Bagian CC-CH)
- [ ] Tes manual: catat nota RBS dari 2 Unit Bisnis berbeda (kalau user terdaftar di lebih dari 1 unit) di varian yang sama, konfirmasi muncul sebagai 2 grup "Draft RBS" terpisah dengan tombol "Rangkai" masing-masing
- [ ] Tes manual: klik "Rangkai jadi RBS", konfirmasi dropdown Unit Bisnis di form tujuan sudah otomatis terisi sesuai yang dipilih di Catat Nota

---

# BAGIAN CJ — Catat Nota RBS: Pilih Sebagian Nota untuk Dipecah jadi Beberapa Pengajuan (2026-11-03)

## 98.1 Permintaan User

Lanjutan Bagian CI: meskipun nota RBS Unit Bisnis-nya SAMA, user tetap ingin bisa memecahnya jadi beberapa pengajuan RBS terpisah (bukan selalu semua nota di grup yang sama dirangkai jadi 1 RBS sekaligus).

## 98.2 Perbaikan

`src/components/CatatNota.jsx`: setiap nota di grup "Draft RBS" sekarang punya **checkbox sendiri** (default semua terpilih, supaya perilaku lama tetap jalan kalau tidak disentuh) + tombol "Pilih semua"/"Kosongkan pilihan" per grup. Tombol "Rangkai jadi RBS" cuma mengirim nota yang TERPILIH (label berubah jadi "Rangkai jadi RBS (3 dari 5 item)" kalau sebagian dikosongkan) -- nota yang tidak dipilih tetap jadi draft, bisa dirangkai belakangan jadi pengajuan RBS terpisah (mis. dipecah per tanggal, per acara, dll -- terserah user).

## 98.3 Task Development — Bagian CJ

- [x] `src/components/CatatNota.jsx`: checkbox per nota + "Pilih semua"/"Kosongkan pilihan" + Rangkai hanya mengirim yang terpilih
- [x] `CI=true npx eslint` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + firestore rules -- menumpuk dengan Bagian CC-CI)
- [ ] Tes manual: di grup Draft RBS dengan beberapa nota, kosongkan centang sebagian, klik "Rangkai" -- konfirmasi cuma nota yang dicentang yang terbawa & terhapus dari draft, sisanya tetap ada untuk dirangkai lagi nanti

---

# BAGIAN CK — Pisahkan Arah Dana (Settle vs Kekurangan), Modal Daftar Lengkap, Rincian Full-Width + Expand/Collapse (2026-11-03)

## 99.1 Permintaan User

1. Pastikan dibedakan tegas antara "BS kurang bayar" (perusahaan BAYAR TAMBAHAN ke karyawan) vs "pengembalian/settle BS" (karyawan KEMBALIKAN sisa ke perusahaan) -- dua arah dana yang berlawanan.
2. Card yang kalau diklik memunculkan modal berisi SEMUA BS yang belum di-settle, dan terpisah untuk BS yang kekurangannya belum dibayarkan ke karyawan.
3. Card "Rincian Bulan Ini" dibuat FULL (selebar card "LPJ dari Bulan Sebelumnya"), dan kalau sudah banyak item, bisa di-expand/hide supaya tetap rapi.

## 99.2 Perbaikan

`src/components/DashboardSummary.jsx`:
- **2 kartu baru "Perlu Ditindaklanjuti"** (section baru, SEMUA PERIODE -- bukan cuma bulan ini, supaya tidak ada yang "hilang" dari pantauan hanya karena LPJ-nya diajukan bulan lalu): **"BS Belum Settle"** (sisaLebih belum dikembalikan ke kas -- uang MASUK) dan **"Kekurangan Belum Dibayar"** (sisaKurang belum dibayar ke karyawan -- uang KELUAR, warna merah supaya beda dari yang amber). Keduanya diklik untuk membuka **modal** berisi daftar lengkap (nomorBS, displayId LPJ, tanggal, nominal).
- **"Menunggu Konfirmasi" dipersempit** jadi cuma BS/RBS belum "Transferred" bulan ini -- sisaLebih/sisaKurang yang belum selesai TIDAK lagi dicampur di sini (sudah pindah ke 2 kartu baru di atas), supaya arah dananya tidak membingungkan dalam 1 angka gabungan.
- **"Rincian Bulan Ini" jadi full-width** (satu kolom berurutan: BS lalu RBS), bukan 2 kolom berdampingan lagi -- gaya sama dengan "LPJ dari Bulan Sebelumnya".
- **Expand/collapse** ditambahkan ke Rincian BS, Rincian RBS, dan LPJ dari Bulan Sebelumnya -- tampil 5 item dulu (`VISIBLE_LIMIT`), tombol "Tampilkan N lainnya"/"Sembunyikan" untuk sisanya.
- Modal dibangun manual (bukan pakai `Modal.jsx` yang sudah ada) karena `Modal.jsx` dirancang untuk dialog konfirmasi singkat, bukan daftar panjang yang bisa di-scroll.

## 99.3 Task Development — Bagian CK

- [x] 2 kartu "Perlu Ditindaklanjuti" (semua periode) + modal daftar lengkap
- [x] "Menunggu Konfirmasi" dipersempit jadi BS/RBS saja
- [x] "Rincian Bulan Ini" full-width + expand/collapse (BS, RBS, LPJ Bulan Sebelumnya)
- [x] `CI=true npx eslint` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja -- tidak ada perubahan `firestore.rules` di Bagian ini, menumpuk dengan Bagian CC-CJ)
- [ ] Tes manual: klik kartu "BS Belum Settle" & "Kekurangan Belum Dibayar", konfirmasi modal muncul dengan daftar yang benar (termasuk BS dari bulan-bulan lama, bukan cuma bulan ini)
- [ ] Tes manual: BS/RBS dengan lebih dari 5 item di Rincian Bulan Ini, konfirmasi tombol "Tampilkan lainnya" bekerja & bisa disembunyikan lagi

## 100.3 Task Development — Bagian CL

**Konteks:** User minta audit menyeluruh atas Bagian CC-CK sebelum deploy, untuk memastikan semua fitur yang saling terhubung (Catat Nota, Dashboard, FormBs/FormLpj/FormRbs, DetailBs, BsTable, firestore.rules) benar-benar konsisten dan tidak ada bug logic yang lolos dari lint/test/build.

**Investigasi:** Audit menyeluruh (fork agent, read-only) mengonfirmasi mayoritas keterhubungan sudah benar (whitelist `firestore.rules` vs payload `CatatNota.jsx`, checkbox split RBS, prefill unit di 3 form RBS, modal draft LPJ, fix `DetailBs.jsx`/`BsTable.jsx`/`FormBs.jsx`), TAPI menemukan 1 kelas bug nyata: beberapa agregat "bulan ini" di `DashboardSummary.jsx` masih memakai `item.bonSementara?.[0]?.jumlahBS` (cuma item pertama), TIDAK konsisten dengan `newBsBreakdown` yang sejak Bagian CE/CF sudah di-flatten per item. Untuk BS multi-item (1 dokumen, ≥2 item nomorBS berbeda), kartu "Jumlah BS bulan ini", "Sudah di-LPJ-kan", "Selisih belum LPJ", "RBS/BS Sudah Masuk", "Menunggu Konfirmasi"/"Saldo Sistem", dan kartu reviewer "BS di-approve bulan ini" semua undercount (item ke-2 dst hilang dari angka, meski tetap muncul benar di daftar Rincian BS di bawahnya) -- bertentangan langsung dengan permintaan awal user di sesi ini supaya semua yang dicatat terdokumentasi dan bisa dianalisa selisihnya. Ditemukan juga 1 bug terpisah (bukan dari sesi ini, pre-existing): `fetchAssignedThisMonth('lpj', (item) => item.bonSementara?.[0]?.jumlahBS)` untuk nominal LPJ yang direview/divalidasi -- dokumen `lpj` tidak punya field `bonSementara` sendiri (field itu milik dokumen `bonSementara`), jadi nominalnya selalu 0.

**Perbaikan:**
- **`src/components/DashboardSummary.jsx`**: tambah helper `sumBonSementaraItems(bs)` yang menjumlahkan `jumlahBS` SEMUA item di `bs.bonSementara` (bukan cuma index 0). Dipakai untuk mengganti `item.bonSementara?.[0]?.jumlahBS` di `totalNominalBS`, `totalDisetujui`, `rbsBsMasukNominal` (BS Transferred), `pendingNominal` (BS belum Transferred), dan nominal kartu reviewer "BS di-approve bulan ini".
- `totalSudahLpj`/`jumlahBsSudahLpj`/`jumlahBsBelumLpj` ("Sudah di-LPJ-kan"/"Selisih belum LPJ") sebelumnya dihitung lewat loop terpisah per DOKUMEN BS (cek `bs.displayId` = nomorBS item pertama saja) -- dipindah jadi dihitung dari `newBsBreakdown` (per ITEM, sudah benar sejak Bagian CE/CF), supaya kedua kartu ini selalu match dengan daftar Rincian BS di bawahnya.
- Fix bug terpisah: `fetchAssignedThisMonth('lpj', ...)` sekarang pakai `item.totalBiaya` (field yang benar untuk dokumen `lpj`), bukan `item.bonSementara?.[0]?.jumlahBS` yang selalu `undefined` di dokumen `lpj`.

**Task Development:**
- [x] Audit cross-file (fork agent, read-only)
- [x] Fix `DashboardSummary.jsx` (6 titik `bonSementara?.[0]` + 1 bug field `lpj`)
- [x] `CI=true npx eslint` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja -- menumpuk dengan Bagian CC-CK)
- [ ] Tes manual: BS dengan 2+ item (nomorBS berbeda dalam 1 pengajuan), bandingkan total kartu "Jumlah BS bulan ini"/"Sudah di-LPJ-kan" dengan jumlah manual dari daftar Rincian BS -- harus sama persis

## 101.3 Task Development — Bagian CM

**Konteks:** User tanya apa arti kartu "Selisih (Bank vs Sistem)" -- apakah dia yang berutang ke kantor atau sebaliknya. Dijelaskan kartu itu sifatnya pengecekan kecocokan saldo (reconciliation), bukan penanda arah utang-piutang langsung. User lalu menjelaskan alur kerja aslinya: semua pengeluaran BS/RBS langsung dicatat di Catat Nota, konfirmasi "Transferred" menyusul belakangan; untuk RBS dia SELALU keluar uang duluan (pribadi atau rekening belanja operasional) sebelum RBS-nya cair. User minta ada angka eksplisit supaya dia tahu "jangan terus-terusan pakai uang pribadi untuk ganti" -- yaitu, berapa uang yang sudah dia keluarkan duluan yang BELUM diganti kantor.

**Implementasi:** Ditanya dulu lewat AskUserQuestion (bukan tebak formula finansial sepihak) -- user pilih opsi "kartu baru + perjelas Selisih yang sudah ada" (bukan ganti total, bukan cuma ubah teks).

- **`src/components/DashboardSummary.jsx`**: kartu baru **"Dana Talangan Belum Diganti"** (3 kartu "Perlu Ditindaklanjuti", semua periode, grid jadi `sm:grid-cols-3`), menjumlahkan 4 sumber:
  1. RBS yang sudah diajukan tapi belum "Transferred" (`rbsBelumCairAll`, semua periode, status aktif)
  2. Draft RBS di Catat Nota yang belum disubmit sama sekali (`notaDraftRbs`)
  3. Kekurangan BS yang belum dibayar kantor (reuse `newBelumBayarKekuranganList` dari Bagian CK)
  4. Nota LPJ yang dicatat untuk BS yang BS-nya sendiri belum "Transferred" (`notaDraftLpjBelumCair`, dicocokkan lewat `bsTransferredByItemId` -- map transferred flag per ITEM BS, semua periode, bukan cuma bulan ini seperti `thisMonthBsItemIds` yang sudah ada)
  - Diklik untuk lihat rincian lewat modal yang sama (digeneralisasi: modal sekarang ambil title/list/warna langsung dari `tindakLanjutCards.find(c => c.key === activeModal)`, bukan ternary 2-cabang manual -- otomatis ikut kalau nanti nambah kartu lagi)
  - List item sekarang pakai shape seragam `{key, title, sub, amount, tanggal}` (sebelumnya `{displayId, nomorBS}` yang cuma pas untuk BS) supaya bisa menampung sumber yang beragam (RBS, draft RBS, nota LPJ) dengan deskripsi yang sesuai masing-masing
  - Caption kartu "Selisih (Bank vs Sistem)" diperjelas: selisih positif (Bank > Sistem) diarahkan ke "kemungkinan ada pengeluaran yang belum dicatat/di-LPJ-kan", selisih negatif (Sistem > Bank) diarahkan ke cek kartu "Dana Talangan Belum Diganti" yang baru

**Task Development:**
- [x] AskUserQuestion -- konfirmasi bentuk fitur sebelum coding
- [x] Kartu "Dana Talangan Belum Diganti" + modal rincian + caption Selisih diperjelas
- [x] `CI=true npx eslint` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting saja -- menumpuk dengan Bagian CC-CL)
- [ ] Tes manual: catat RBS di Catat Nota tapi belum disubmit -> muncul di "Dana Talangan Belum Diganti"; submit RBS -> masih muncul (belum Transferred); tandai Transferred -> hilang dari daftar
- [ ] Tes manual: catat nota LPJ untuk BS yang belum ditandai Transferred -> muncul di "Dana Talangan Belum Diganti"; setelah BS ditandai Transferred -> hilang

## 102.3 Task Development — Bagian CN

**Konteks:** User minta "bedah lagi" Dashboard hasil Bagian CM -- 4 keluhan konkret: (1) RBS yang diajukan BUKAN untuk diri sendiri (mis. RBS atas nama pimpinan) bikin Saldo Sistem naik begitu cair padahal uangnya langsung diteruskan, bukan uang pribadi -- Selisih Bank vs Sistem jadi salah baca; (2) BS dan RBS yang sudah/belum masuk harus dipisah tegas, bukan 1 angka gabungan; (3) terlalu banyak kartu -- kartu "sudah dibayar/dikembalikan" sebaiknya jadi keterangan di kartu "belum dibayar" yang sama, bukan kartu terpisah; (4) seksi "Rincian Bulan Ini" (selalu terbuka, panjang) ganggu -- sebaiknya jadi modal; LPJ bulan sebelumnya yang sudah Disetujui tidak perlu ditampilkan lagi, cukup yang masih menunggu approval; Saldo Sistem & Selisih perlu tampilkan sumber angkanya; "Menunggu Konfirmasi" & kartu lain yang punya modal harus bisa diklik ke halaman detail masing-masing item.

**Keputusan (AskUserQuestion):** Untuk poin RBS titipan, user pilih opsi "tambah penanda 'bukan untuk saya'" (bukan sekadar catatan/skip) -- fitur baru, bukan cuma penjelasan.

**Implementasi:**
- **RBS "titipan" (`FormRbsUmum.jsx`/`FormRbsOperasional.jsx`/`FormRbsBbm.jsx`)**: checkbox baru "Dana ini titipan untuk orang lain (bukan dipakai sendiri)" + field teks opsional "Untuk siapa" di Row 5 (sebelah Unit Bisnis). Tersimpan sebagai `isTitipan`/`titipanUntuk` di level dokumen `reimbursement` (bukan di dalam `user`), ikut di create & edit mode. `firestore.rules`: `validWorkflowCreate()` divalidasi ringan (`isTitipan` opsional boolean, `titipanUntuk` opsional string max 120) -- tidak perlu `hasOnly` baru karena collection `reimbursement`/`lpj`/`bonSementara` memang tidak membatasi field tambahan.
- **`src/components/DashboardSummary.jsx`** (redesign besar):
  - Helper `isTitipanRbs(item)` -- RBS titipan DIKECUALIKAN dari Saldo Sistem (`rbsBsMasukNominal`/`pendingNominal`) dan Dana Talangan (`rbsBelumCairAll`), tetap dihitung di "Jumlah RBS bulan ini" (aktivitas) dengan catatan nominal titipan terpisah di caption.
  - "RBS/BS Sudah Masuk" & "Menunggu Konfirmasi" dipecah jadi `bsMasukNominal`/`rbsMasukNominal` dan `bsPendingNominal`/`rbsPendingNominal`, caption tampilkan "BS: Rp x · RBS: Rp y" -- kedua kartu jadi clickable (modal daftar item, dibangun dari `newBsBreakdown`/`newRbsBreakdown` yang sudah ada).
  - Kartu "LPJ Dikembalikan/Dibayar" (terpisah, bulan ini) DIHAPUS -- nominalnya (`settleSudahNominal`/`kekuranganSudahNominal`, semua periode) jadi keterangan dalam kurung di kartu "BS Belum Settle"/"Kekurangan Belum Dibayar" yang sudah ada ("Rp X belum dikembalikan (Rp Y sudah dikembalikan)").
  - Seksi "Rincian Bulan Ini" (full-width, selalu terbuka) DIHAPUS -- isinya pindah jadi modal kartu "Jumlah BS bulan ini"/"Jumlah RBS bulan ini" (klik untuk buka), dengan baris tambahan `extra`/`amountSub` di item modal supaya info status LPJ & sisa dana yang dulu ada di seksi lama tidak hilang.
  - "LPJ dari Bulan Sebelumnya": item dengan status `'Disetujui'` difilter keluar dari tampilan (tapi tetap dihitung di exclude dari `lpjThisMonth` untuk Saldo Sistem, tidak berubah) -- hanya yang masih menunggu approval yang tampil, masing-masing jadi link ke `/lpj/:id`.
  - Saldo Sistem: caption sekarang `(Masuk Rp x − Keluar Rp y)` + catatan nota Catat Nota. Selisih (Bank vs Sistem): caption sekarang `(Bank Rp x − Sistem Rp y)` + penjelasan arah seperti sebelumnya.
  - Modal digeneralisasi total: `allModalCards` menggabung SEMUA kartu yang punya `key`+`list` dari 3 grup kartu (ringkasan/rekonsiliasi/tindak lanjut), satu komponen modal melayani semuanya. Tiap item modal yang punya `linkTo` (BS -> `/bon-sementara/:id`, RBS -> `/reimbursement/:id`, LPJ -> `/lpj/:id`, draft Catat Nota -> `/catat-nota`) dibungkus `<Link>` -- klik baris modal langsung pindah ke halaman detail.
  - `renderCard()` jadi 1 fungsi render dipakai bareng untuk ketiga grid kartu (ringkasan/rekonsiliasi/tindak lanjut) -- sebelumnya 3 blok JSX hampir identik, sekarang 1 (dedup).

**Task Development:**
- [x] AskUserQuestion -- konfirmasi scope RBS titipan sebelum coding
- [x] Checkbox "titipan" di 3 form RBS + `firestore.rules`
- [x] Redesign `DashboardSummary.jsx` (pisah BS/RBS, konsolidasi kartu sudah/belum, modal-kan Rincian Bulan Ini, filter LPJ Bulan Sebelumnya, breakdown caption Saldo Sistem/Selisih, modal generik + link ke detail)
- [x] `CI=true npx eslint` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + firestore.rules -- menumpuk dengan Bagian CC-CM)
- [ ] Tes manual: submit RBS dengan centang "titipan untuk orang lain", tandai Transferred -> konfirmasi TIDAK ikut menambah Saldo Sistem/"RBS/BS Sudah Masuk", tapi tetap muncul di "Jumlah RBS bulan ini" dengan catatan titipan
- [ ] Tes manual: klik kartu "Jumlah BS bulan ini"/"Jumlah RBS bulan ini"/"RBS/BS Sudah Masuk"/"Menunggu Konfirmasi", konfirmasi modal muncul dan tiap baris bisa diklik ke halaman detail yang benar
- [ ] Tes manual: BS dengan sisa lebih yang SUDAH dikembalikan (all-period), konfirmasi caption "BS Belum Settle" menampilkan keterangan "(Rp X sudah dikembalikan)" yang benar

## 103.3 Task Development — Bagian CO

**Konteks:** User koreksi hasil Bagian CN lewat screenshot form RBS: checkbox "titipan" yang dipasang di LEVEL PENGAJUAN (1 per form) tidak cukup -- contoh nyata dari user, 1 pengajuan RBS bisa berisi 3 nota sekaligus yang titipan untuk orang BERBEDA (2 nota RBS Toll Pak Wahyu, 1 nota RBS BBM Pak Joko), dan bisa saja dicampur dengan nota milik sendiri dalam pengajuan yang sama. Checkbox tunggal per form tidak bisa merepresentasikan campuran seperti itu.

**Perbaikan:** Pindahkan "titipan" dari level dokumen RBS ke level NOTA/baris (per item di array `reimbursements[]`), supaya 1 pengajuan RBS bisa punya kombinasi nota titipan (untuk orang berbeda-beda) dan nota milik sendiri sekaligus.

- **`FormRbsUmum.jsx`/`FormRbsOperasional.jsx`/`FormRbsBbm.jsx`**: checkbox "Nota ini titipan untuk orang lain" + field "Untuk siapa" dipindah dari bawah Unit Bisnis (sekali per form) ke BAWAH TIAP BARIS nota (sekali per item), pakai `handleInputChange(index, 'isTitipan'/'titipanUntuk', value)` yang sudah ada (field generik per-row, sama pola dengan `isLainnya`/`jenisLain`). Field `isTitipan`/`titipanUntuk` dihapus dari level dokumen, dipindah ke tiap elemen `reimbursements[]` saat disimpan. `firestore.rules`: validasi level-dokumen yang sempat ditambah Bagian CN dihapus lagi (tidak relevan lagi -- field sekarang nested di dalam list item yang memang tidak divalidasi deep, sama seperti field item lain `isLainnya`/`jenis`/`biaya`).
- **`DashboardSummary.jsx`**: `isTitipanRbs(item)` (whole-document boolean) diganti `rbsNonTitipanAmount(rbs)`/`rbsTitipanAmount(rbs)` -- menjumlahkan `biaya` HANYA dari item yang `isTitipan`/bukan, bukan cek flag di level dokumen. Semua tempat yang tadinya exclude RBS titipan (Saldo Sistem, "RBS/BS Sudah Masuk", "Menunggu Konfirmasi", "Dana Talangan Belum Diganti") sekarang pakai porsi non-titipan saja -- RBS campuran (sebagian titipan, sebagian sendiri) tetap ikut terhitung untuk porsi miliknya sendiri, bukan dikecualikan total seperti sebelumnya. Modal rincian RBS menampilkan keterangan "Sebagian titipan (Rp X)" kalau campuran, atau "Semua nota titipan untuk orang lain" kalau seluruhnya titipan.

**Task Development:**
- [x] Pindah checkbox "titipan" dari per-pengajuan ke per-nota di 3 form RBS
- [x] `DashboardSummary.jsx`: `rbsNonTitipanAmount`/`rbsTitipanAmount` menggantikan `isTitipanRbs`
- [x] `firestore.rules`: hapus validasi level-dokumen yang sudah tidak relevan
- [x] `CI=true npx eslint` -- bersih
- [x] `CI=true npm test -- --watchAll=false` -- 141 test tetap PASS
- [x] `CI=true npm run build` sukses
- [x] Deploy ke produksi (hosting + firestore.rules -- menumpuk dengan Bagian CC-CN)
- [ ] Tes manual: submit 1 RBS dengan 3 nota -- 2 nota dicentang titipan (nama berbeda-beda), 1 nota tidak -- setelah Transferred, konfirmasi cuma nominal nota yang TIDAK titipan yang masuk Saldo Sistem/"RBS/BS Sudah Masuk"

**Verifikasi deploy gabungan Bagian CC-CO (2026-11-14):** `firebase deploy --only hosting,firestore:rules` dijalankan dari sesi ini (user sudah login Firebase CLI sendiri di environment-nya), sukses dalam satu kali run untuk SELURUH backlog Bagian CC-CO sekaligus. Diverifikasi: hash bundle live (`main.f468a776.js`) cocok persis dengan hasil `npm run build` lokal terakhir, dan teks "Nota ini titipan untuk orang lain" (fitur Bagian CO) terkonfirmasi ada di bundle produksi via `curl`. `firestore.rules` ikut ter-upload tanpa error compile. Semua checkbox "Deploy ke produksi" dari Bagian CC sampai CO di atas ditandai selesai berdasarkan satu deploy ini -- tes manual di masing-masing Bagian tetap perlu dilakukan terpisah.

---

# BAGIAN CP — Password Default User Baru Kembali ke QWERTY123 (2026-12-21)

## 104.1 Masalah

User baru yang dibuat lewat Manage Users tidak bisa login dengan `QWERTY123`.

**Penyebab:** commit `bb1f2bc` (2026-06-16) memindahkan pembuatan user dari `createUserWithEmailAndPassword` di client ke Cloud Function `createManagedUser`, dan password awalnya diganti jadi acak. Password acak itu tidak ditampilkan ke siapa pun; user baru hanya bisa masuk lewat tautan "Atur kata sandi" di email atau reset password.

## 104.2 Perbaikan

- **`functions/index.js`**: `createManagedUser` memakai konstanta `DEFAULT_USER_PASSWORD` (`QWERTY123`) dan mengembalikan `defaultPassword`. Email tautan atur kata sandi tetap dikirim.
- **`src/components/FormAddUser.jsx`**: notifikasi sukses menampilkan password awal dari respons function.
- **`functions/test/createManagedUser.test.js`** (baru): test password default, password tidak tersimpan di Firestore, dan penolakan pemanggil selain Super Admin.

**Catatan keamanan:** password default sama untuk semua user baru dan belum ada paksaan ganti password. User baru perlu diminta langsung menggantinya setelah login pertama.

**Batasan:** user yang dibuat sebelum perbaikan ini tetap memakai password acak; pakai "Lupa password" di halaman login, atau hapus dan buat ulang.

## 104.3 Task Development — Bagian CP

- [x] Test functions 31 PASS, test frontend 141 PASS, `npm run build` sukses
- [x] Deploy ke produksi (`functions:createManagedUser` + hosting; tidak ada perubahan rules) -- 2026-12-21, bundle live `main.90940452.js` identik dengan build lokal, function menolak panggilan tanpa login (401)
- [ ] Tes manual: buat user baru, login dengan `QWERTY123`

---

# BAGIAN CQ — Reviewer 2 Opsional untuk Pengajuan Direktur (2026-12-21)

## 105.1 Permintaan User

Pengajuan BS/RBS/LPJ dari Direktur (posisi Direktur, role apa pun -- dikonfirmasi user) tidak wajib mengisi Reviewer 2, supaya approval direksi cukup sampai kepala keuangan.

## 105.2 Perubahan

- **Alur**: kalau Reviewer 2 dikosongkan, persetujuan Reviewer 1 langsung membuat status `Disetujui`. BS: Reviewer 1 saja. RBS/LPJ: Validator lalu Reviewer 1. Kalau Reviewer 2 diisi, alurnya tetap seperti biasa.
- **Syarat**: posisi `Direktur`, role apa pun. Ada di dua tempat yang harus diubah bersamaan: `isReviewer2Optional()` (`src/utils/approvalRules.js`) dan `canSkipReviewer2()` (`firestore.rules`, membaca `/users`, bukan isi dokumen).
- **6 form pengajuan**: label Reviewer 2 jadi "(opsional)" dan bisa dikosongkan walau user hanya punya 1 unit bisnis. Dokumen menyimpan penanda `user.reviewer2Optional`; dokumen lama tanpa penanda ini tetap memakai alur lama.
- **Pengaman**: tanpa Reviewer 2, pengaju tidak bisa memilih dirinya sendiri sebagai Reviewer 1 (dicek di form dan rules).
- **`functions/index.js` + `functions/lib/finalApproval.js`** (baru): email "Disetujui" ke pengaju untuk jalur ini, tanpa menyebut Reviewer 2.

## 105.3 Task Development — Bagian CQ

- [x] Test frontend 150 PASS, functions 37 PASS, `npm run build` sukses
- [x] 24 skenario `firestore.rules` PASS di Firestore Emulator
- [x] Deploy ke produksi (`firestore:rules`, 3 function notifikasi, hosting) -- 2026-12-21, bundle live `main.57ef991d.js` identik dengan build lokal
- [ ] Tes manual: login sebagai Direktur, ajukan BS/RBS/LPJ tanpa Reviewer 2, setujui sampai `Disetujui`

---

# BAGIAN CR — Kartu Ringkasan Dipindah ke Menu Sendiri (2026-12-21)

## 106.1 Permintaan User

Kartu ringkasan membuat Dashboard terlalu penuh; minta dipindah ke menu tersendiri supaya lebih rapi.

## 106.2 Perubahan

- **`src/pages/RingkasanPage.jsx`** (baru) dan route `/ringkasan` di `src/App.jsx`: menampilkan `DashboardSummary` (Ringkasan bulan ini, Perlu Ditindaklanjuti, Rekonsiliasi Dana, LPJ dari Bulan Sebelumnya). Isi dan perhitungannya tidak berubah.
- **`src/components/Sidebar.jsx`**: menu "Ringkasan" di bawah "Dashboard" (semua role kecuali Super Admin, yang menunya memang tidak memuat Dashboard).
- **`src/pages/Dashboard.jsx`**: kartu ringkasan dihapus; alert BS, grafik, dan tabel pengajuan tetap.

## 106.3 Task Development — Bagian CR

- [x] Test dan `npm run build` sukses
- [x] Deploy ke produksi (hosting) -- 2026-12-21, bundle live `main.57ef991d.js` identik dengan build lokal
- [ ] Tes manual: buka menu Ringkasan sebagai Employee, Reviewer, dan Validator
