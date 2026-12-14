using CimolArul.Domain.Common;
using CimolArul.Domain.Enums;
using CimolArul.Domain.Events;
using CimolArul.Domain.ValueObjects;

namespace CimolArul.Domain.Entities;

/// <summary>
/// Aggregate Root untuk Bounded Context Pemesanan & Antrean Cimol Aa Arul.
/// Menegakkan BR-01, BR-02, BR-06, BR-07, dan BR-08.
/// </summary>
public class Order : AggregateRoot
{
    private readonly List<OrderItem> _items = [];

    public QueueNumber QueueNumber { get; private set; } = null!;
    public DateTime CreatedAtUtc { get; private set; }
    public OrderStatus Status { get; private set; }
    public string RecordedBy { get; private set; } = null!;
    public string? Notes { get; private set; }
    public Money TotalAmount { get; private set; } = Money.Zero();
    public int TotalDoughGrams { get; private set; }
    public bool IsStockRestored { get; private set; }

    public IReadOnlyCollection<OrderItem> Items => _items.AsReadOnly();

    private Order() { } // For ORM materialization

    public Order(QueueNumber queueNumber, string recordedBy, string? notes = null)
    {
        if (queueNumber is null)
            throw new DomainException("Nomor antrean wajib dibuat (BR-06).");
        if (string.IsNullOrWhiteSpace(recordedBy))
            throw new DomainException("Nama karyawan pencatat pesanan wajib diisi.");

        QueueNumber = queueNumber;
        RecordedBy = recordedBy.Trim();
        Notes = notes?.Trim();
        CreatedAtUtc = DateTime.UtcNow;
        Status = OrderStatus.Menunggu;
        TotalAmount = Money.Zero();
        TotalDoughGrams = 0;
        IsStockRestored = false;
    }

    public void AddItem(MenuVariant portion, FlavorMix flavors, int quantity)
    {
        if (Status != OrderStatus.Menunggu)
            throw new DomainException("Item hanya dapat ditambahkan saat pesanan berstatus Menunggu.");
        if (portion is null)
            throw new DomainException("Porsi cimol tidak boleh kosong.");
        if (flavors is null)
            throw new DomainException("Pilihan rasa bumbu wajib diisi.");
        if (quantity <= 0)
            throw new DomainException("Jumlah setiap item harus lebih dari 0 (BR-01).");

        var existingItem = _items.FirstOrDefault(i => i.MenuVariantId == portion.Id && i.Flavors == flavors);
        if (existingItem is not null)
        {
            existingItem.IncreaseQuantity(quantity);
        }
        else
        {
            _items.Add(new OrderItem(
                portion.Id,
                portion.Name,
                flavors,
                portion.Price,
                portion.DoughGramsPerPortion,
                quantity));
        }

        RecalculateTotals();
    }

    /// <summary>
    /// Menambahkan item cimol dengan harga manual (di luar preset Kecil/Sedang/Jumbo).
    /// Rasio takaran adonan mengikuti standar porsi: 20g per Rp 1.000 (minimal 20g).
    /// </summary>
    public void AddCustomItem(Money customPrice, FlavorMix flavors, int quantity)
    {
        if (Status != OrderStatus.Menunggu)
            throw new DomainException("Item hanya dapat ditambahkan saat pesanan berstatus Menunggu.");
        if (customPrice is null || customPrice.Amount < 1000m)
            throw new DomainException("Nominal harga custom minimal Rp 1.000.");
        if (flavors is null)
            throw new DomainException("Pilihan rasa bumbu wajib diisi.");
        if (quantity <= 0)
            throw new DomainException("Jumlah setiap item harus lebih dari 0 (BR-01).");

        var doughGrams = Math.Max(20, (int)Math.Round(customPrice.Amount / 50m));
        var label = $"Cimol Custom";

        var existingItem = _items.FirstOrDefault(i =>
            i.MenuVariantId == 0 && i.UnitPrice == customPrice && i.Flavors == flavors);

        if (existingItem is not null)
        {
            existingItem.IncreaseQuantity(quantity);
        }
        else
        {
            _items.Add(new OrderItem(0, label, flavors, customPrice, doughGrams, quantity));
        }

        RecalculateTotals();
    }

    public void FinalizeCreation()
    {
        if (_items.Count == 0)
            throw new DomainException("Pesanan harus memiliki minimal satu item (BR-01).");

        AddDomainEvent(new OrderCreatedEvent(Id, QueueNumber.Code, TotalAmount.Amount, DateTime.UtcNow));
    }

    public void StartProcessing()
    {
        if (Status != OrderStatus.Menunggu)
            throw new DomainException($"Status pesanan '{Status}' tidak dapat diubah ke Diproses (BR-07).");

        Status = OrderStatus.Diproses;
    }

    public void Complete()
    {
        if (Status != OrderStatus.Diproses)
            throw new DomainException($"Pesanan harus berstatus Diproses sebelum diselesaikan (BR-07). Status saat ini: '{Status}'.");

        Status = OrderStatus.Selesai;
    }

    public void Cancel()
    {
        if (Status != OrderStatus.Menunggu)
            throw new DomainException($"Pesanan hanya dapat dibatalkan saat berstatus Menunggu (BR-08). Status saat ini: '{Status}'.");

        Status = OrderStatus.Dibatalkan;
        AddDomainEvent(new OrderCancelledEvent(Id, QueueNumber.Code, DateTime.UtcNow));
    }

    public void MarkStockRestored()
    {
        if (Status != OrderStatus.Dibatalkan)
            throw new DomainException("Pengembalian stok hanya berlaku untuk pesanan yang dibatalkan.");
        if (IsStockRestored)
            throw new DomainException("Stok untuk pesanan ini sudah pernah dikembalikan sebelumnya (BR-08).");

        IsStockRestored = true;
    }

    private void RecalculateTotals()
    {
        TotalAmount = _items.Aggregate(Money.Zero(), (acc, item) => acc.Add(item.Subtotal));
        TotalDoughGrams = _items.Sum(i => i.TotalDoughGrams);
    }
}
