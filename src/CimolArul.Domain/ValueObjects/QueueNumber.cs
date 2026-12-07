using CimolArul.Domain.Common;

namespace CimolArul.Domain.ValueObjects;

/// <summary>
/// BR-06: Nomor antrean otomatis per hari (contoh: A-001, A-002).
/// </summary>
public sealed class QueueNumber : ValueObject
{
    public string Code { get; private set; } = null!;
    public int Sequence { get; private set; }
    public DateOnly QueueDate { get; private set; }

    private QueueNumber() { } // For ORM materialization

    public QueueNumber(DateOnly queueDate, int sequence)
    {
        if (sequence <= 0)
            throw new DomainException("Nomor urut antrean harus lebih dari 0.");

        QueueDate = queueDate;
        Sequence = sequence;
        Code = $"A-{sequence:D3}";
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return QueueDate;
        yield return Sequence;
        yield return Code;
    }

    public override string ToString() => Code;
}
