# Sistem Manajemen Operasional Cimol Aa Arul (ASP.NET Core DDD — .NET 10)

Repository ini berisi **Backend DDD REST API** dan **Aplikasi Web Mobile Karyawan** untuk Sistem Manajemen Operasional **Cimol Aa Arul**.  
Endpoint untuk **Dashboard Owner** (`GET /api/dashboard/today`, `POST /api/auth/login`) sudah tersedia lengkap dengan CORS agar bisa dikonsumsi langsung oleh project/repository Dashboard Owner terpisah.

## Struktur Solution

```text
CimolArul.sln
├── src/
│   ├── CimolArul.Domain/          # Pure C# (0 dependency): Aggregate Roots, Entities, Value Objects, Domain Events, Domain Service, Repository Contracts
│   ├── CimolArul.Application/     # Use Cases (FR-01..FR-09): Auth, Orders, Inventory, Owner Dashboard, DTOs, Explicit Mappings
│   ├── CimolArul.Infrastructure/  # EF Core DbContext, Fluent API Configurations, Repositories, Seeder (SQLite dev / PostgreSQL ready)
│   ├── CimolArul.API/             # Pure Backend REST API + Swagger + CORS (port 5150)
│   └── CimolArul.StaffWeb/        # Web Mobile khusus Karyawan (port 5151): Login, Catat Pesanan, Antrean, Persediaan
└── tests/
    └── CimolArul.Domain.Tests/    # Unit test xUnit untuk memverifikasi seluruh Business Rules (BR-01..BR-08)
```

## Akun Data Awal (Seeded)
- **Karyawan (Web Mobile):** `karyawan` / `karyawan123`
- **Owner (untuk Dashboard Owner terpisah):** `owner` / `owner123`

## Cara Menjalankan

### 1. Jalankan Unit Test (Verifikasi BR-01 s/d BR-08)
```bash
dotnet test
```

### 2. Jalankan Backend API (Terminal 1)
```bash
cd src/CimolArul.API
dotnet run
```
Swagger UI tersedia di: `http://localhost:5150/swagger`

### 3. Jalankan Web Mobile Karyawan (Terminal 2)
```bash
cd src/CimolArul.StaffWeb
dotnet run
```
Buka Web Mobile Karyawan di: `http://localhost:5151`

### 4. Koneksi dari Project Dashboard Owner Terpisah
Project Dashboard Owner cukup memanggil Backend API di `http://localhost:5150`:
- Login Owner: `POST /api/auth/login`
- Ringkasan Dashboard Hari Ini: `GET /api/dashboard/today`
- Daftar Antrean: `GET /api/orders/queue`
- Daftar Persediaan: `GET /api/inventory`
