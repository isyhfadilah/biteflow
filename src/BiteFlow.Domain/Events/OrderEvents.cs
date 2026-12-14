using CimolArul.Domain.Common;

namespace CimolArul.Domain.Events;

public sealed record OrderCreatedEvent(
    int OrderId,
    string QueueCode,
    decimal TotalAmount,
    DateTime OccurredOnUtc) : IDomainEvent;

public sealed record OrderCancelledEvent(
    int OrderId,
    string QueueCode,
    DateTime OccurredOnUtc) : IDomainEvent;
