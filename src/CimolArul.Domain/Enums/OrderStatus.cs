namespace CimolArul.Domain.Enums;

/// <summary>
/// BR-07: Status pesanan bergerak berurutan dari Menunggu -> Diproses -> Selesai.
/// BR-08: Pesanan hanya dapat Dibatalkan saat masih Menunggu.
/// </summary>
public enum OrderStatus
{
    Menunggu = 0,
    Diproses = 1,
    Selesai = 2,
    Dibatalkan = 3
}
