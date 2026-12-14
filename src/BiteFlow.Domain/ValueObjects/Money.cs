using CimolArul.Domain.Common;

namespace CimolArul.Domain.ValueObjects;

public sealed class Money : ValueObject
{
    public decimal Amount { get; private set; }
    public string Currency { get; private set; } = "IDR";

    private Money() { } // For ORM materialization

    public Money(decimal amount, string currency = "IDR")
    {
        if (amount < 0)
            throw new DomainException("Harga atau jumlah uang tidak boleh negatif.");

        if (string.IsNullOrWhiteSpace(currency))
            throw new DomainException("Mata uang wajib diisi.");

        Amount = amount;
        Currency = currency.Trim().ToUpperInvariant();
    }

    public static Money Zero(string currency = "IDR") => new(0m, currency);

    public Money Add(Money other)
    {
        if (Currency != other.Currency)
            throw new DomainException($"Tidak dapat menjumlahkan mata uang berbeda ({Currency} dan {other.Currency}).");

        return new Money(Amount + other.Amount, Currency);
    }

    public Money Multiply(int quantity)
    {
        if (quantity < 0)
            throw new DomainException("Quantity tidak boleh negatif.");

        return new Money(Amount * quantity, Currency);
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return Amount;
        yield return Currency;
    }

    public override string ToString() => $"{Currency} {Amount:N0}";
}
