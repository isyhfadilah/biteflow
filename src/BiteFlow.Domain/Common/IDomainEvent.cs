namespace BiteFlow.Domain.Common;

public interface IDomainEvent
{
    DateTime OccurredOnUtc { get; }
}
