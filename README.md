# BiteFlow — Operational POS & Inventory System (Cimol Aa Arul)

Sistem manajemen operasional harian untuk usaha **Cimol Aa Arul**, dibangun menggunakan **ASP.NET Core (.NET 10)** dengan arsitektur **4-Layer Domain-Driven Design (DDD)**, **Entity Framework Core**, **SQLite**, dan **xUnit**.

---

## Live Deployment

| Aplikasi | Platform | URL |
| :--- | :--- | :--- |
| **Backend REST API & Swagger** | MonsterASP.NET (.NET 10) | `http://biteflow.doasp.net/swagger` |
| **Web Mobile Karyawan (`StaffWeb`)** | Vercel | `https://biteflow-staff.vercel.app` |
| **Dashboard Owner (`OwnerWeb`)** | Vercel | `https://biteflow-owner.vercel.app` |

### Akun Demo Internal (`FR-01` — RBAC)
| Role | Username | Password | Akses |
| :--- | :--- | :--- | :--- |
| **Karyawan** | `karyawan` | `karyawan123` | `StaffWeb` (Catat Pesanan, Antrean, Persediaan) |
| **Owner** | `owner` | `owner123` | `OwnerWeb` (Dashboard Omzet, Laporan, Stok & Kuota) |

---

## Arsitektur Proyek (4-Layer DDD + Multi-Client)

```text
├── BiteFlow.sln
├── src/
│   ├── BiteFlow.Domain/          # Entitas, Value Objects (Money, QueueNumber, FlavorMix), Domain Service & Events (0 dependency ORM)
│   ├── BiteFlow.Application/     # Use-case Services, DTOs, Explicit Mappings (hanya bergantung pada Domain)
│   ├── BiteFlow.Infrastructure/  # EF Core DbContext, Fluent Configurations, Repositories, DbSeeder (SQLite / PostgreSQL)
│   ├── BiteFlow.API/             # REST API Controllers, Global Exception Middleware, Swagger (port 5150)
│   ├── BiteFlow.StaffWeb/        # Web Mobile Karyawan — Razor Pages + Precompiled Tailwind CSS + Atomic JS (port 5151)
│   └── BiteFlow.OwnerWeb/        # Dashboard & Laporan Owner — Razor Pages + Precompiled Tailwind CSS (port 5152)
├── tests/
│   └── BiteFlow.Domain.Tests/    # xUnit Unit Tests (BR-01 s/d BR-08 + Custom Price)
├── deploy/                       # Static build output untuk Vercel (di-sync lewat scripts/sync-vercel.ps1)
└── scripts/
    └── sync-vercel.ps1           # Script otomatis compile Tailwind CSS & render halaman ke deploy/
```

---

## Cakupan Fitur & Aturan Bisnis

- **FR-01 (Login & RBAC):** Autentikasi internal 2 role (`Karyawan` dan `Owner`) tanpa self-registration.
- **FR-02 & BR-01 / BR-02 (Multi-Item Order):** 1 orang = 1 nomor antrean, mendukung 3 porsi standar (`Kecil Rp 5.000/100g`, `Sedang Rp 10.000/200g`, `Jumbo Rp 15.000/300g`), harga custom manual (`>= Rp 1.000`, proporsional `20g / Rp 1.000`), dan 5 rasa bumbu bebas mix (`Asin, Pedas, Keju, Balado, Bawang`).
- **FR-03 & BR-03 (Validasi Stok):** Pengecekan kecukupan stok adonan sebelum pesanan disimpan.
- **FR-04 & BR-04 (Antrean & Total):** Nomor antrean harian otomatis (`A-001`, `A-002`, ...) dan kalkulasi total harga otomatis.
- **FR-05 & FR-06 / BR-05 (Antrean FIFO & Status Berurutan):** Transisi status ketat `Menunggu → Diproses → Selesai`.
- **FR-07 & BR-06 / BR-07 (Pembatalan):** Pesanan hanya dapat dibatalkan saat `Menunggu` dengan pengembalian stok adonan tepat 1 kali.
- **FR-08 & BR-08 (Persediaan Adonan):** Pencatatan stok awal, koreksi fisik, dan riwayat pergerakan stok (*audit trail*).
- **FR-09 (Dashboard Owner):** Ringkasan omzet harian, grafik penjualan, estimasi sisa porsi, dan laporan performa.

---

## Menjalankan di Lokal

```bash
# 1. Jalankan Backend API (http://localhost:5150/swagger)
dotnet run --project src/BiteFlow.API

# 2. Jalankan Web Karyawan (http://localhost:5151)
dotnet run --project src/BiteFlow.StaffWeb

# 3. Jalankan Dashboard Owner (http://localhost:5152)
dotnet run --project src/BiteFlow.OwnerWeb

# 4. Jalankan Unit Tests (8/8 Business Rules)
dotnet test
```

### Sync Perubahan Frontend ke Vercel
Setiap kali mengubah tampilan di `src/BiteFlow.StaffWeb` atau `src/BiteFlow.OwnerWeb`, jalankan:
```powershell
powershell -ExecutionPolicy Bypass -File scripts/sync-vercel.ps1
```
Lalu `git add .`, `git commit`, dan `git push origin main` — Vercel otomatis memperbarui kedua website.
