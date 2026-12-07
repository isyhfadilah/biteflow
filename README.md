# Sistem Manajemen Operasional Cimol Aa Arul (ASP.NET Core DDD — .NET 10)

Aplikasi internal untuk membantu **Karyawan** mencatat pesanan, mengelola antrean & persediaan, serta membantu **Owner** memantau ringkasan operasional harian **Cimol Aa Arul** dengan pendekatan **Domain-Driven Design (DDD)**.

## Struktur Solution

```text
CimolArul.sln
├── src/
│   ├── CimolArul.Domain/          # Pure C# (0 dependency): Aggregate Roots, Entities, Value Objects, Domain Events, Domain Service, Repository Contracts
│   ├── CimolArul.Application/     # Use Cases (FR-01..FR-09): Auth, Orders, Inventory, Owner Dashboard, DTOs, Explicit Mappings
│   ├── CimolArul.Infrastructure/  # EF Core DbContext, Fluent API Configurations, Repositories, Seeder (SQLite dev / PostgreSQL ready)
│   └── CimolArul.API/             # Composition Root, Controllers, Global Exception Middleware, Swagger, CORS
└── tests/
    └── CimolArul.Domain.Tests/    # Unit test xUnit untuk memverifikasi seluruh Business Rules (BR-01..BR-08)
```

## Pemetaan Ruang Lingkup Dokumen ke Arsitektur DDD

| Kebutuhan / Aturan | Implementasi di Project |
|---|---|
| **FR-01** Login & Hak Akses (`Karyawan`, `Owner`) | `UserAccount`, `AuthService`, `POST /api/auth/login` |
| **FR-02, FR-03, FR-04** Pencatatan pesanan multi-varian, validasi stok, total & nomor antrean | `Order`, `OrderItem`, `QueueNumber` (`A-001`), `OrderDomainService`, `POST /api/orders` |
| **FR-05, FR-06** Antrean urut waktu & status berurutan (`Menunggu → Diproses → Selesai`) | `OrderRepository.GetQueueOrderedAsync()`, `Order.StartProcessing()`, `Order.Complete()` |
| **FR-07, BR-08** Pembatalan saat `Menunggu` + pengembalian stok tepat satu kali | `Order.Cancel()`, `Order.MarkStockRestored()`, `OrderDomainService.CancelOrderAndRestoreStock()` |
| **FR-08, BR-03** Persediaan, stok awal, koreksi stok fisik (harga/varian dari data awal) | `MenuVariant`, `StockMovement`, `InventoryService`, `InventoryController` |
| **FR-09** Dashboard Owner (ringkasan hari ini, daftar pesanan, total nilai, stok) | `OwnerDashboardService`, `GET /api/dashboard/today` |
| **BR-01..BR-08** Aturan bisnis utama | Ditegakkan di `CimolArul.Domain` & diverifikasi otomatis di `tests/CimolArul.Domain.Tests/BusinessRulesTests.cs` |

## Akun Data Awal (Seeded)
- **Karyawan:** `karyawan` / `karyawan123`
- **Owner:** `owner` / `owner123`

## Cara Menjalankan

### 1. Jalankan Unit Test (Verifikasi BR-01 s/d BR-08)
```bash
dotnet test
```

### 2. Jalankan API (Default: SQLite — langsung jalan tanpa setup DB server)
```bash
dotnet run --project src/CimolArul.API
```
Buka Swagger UI di `http://localhost:5150/swagger` atau jalankan skenario demo di `src/CimolArul.API/CimolArul.API.http`.

### 3. Pindah ke PostgreSQL
Ubah `DatabaseProvider` di `src/CimolArul.API/appsettings.json` menjadi `"PostgreSql"` dan sesuaikan `PostgreSqlConnection`.
