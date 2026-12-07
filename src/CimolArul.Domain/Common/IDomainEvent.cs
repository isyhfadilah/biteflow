namespace CimolArul.Domain.Common;

public interface IDomainEvent
{
    DateTime OccurredOnUtc { get; }
}
