using BiteFlow.Domain.Common;

namespace BiteFlow.Domain.Events;

public sealed record OrderCreatedEvent(
    int OrderId,
    string QueueCode,
    decimal TotalAmount,
    DateTime OccurredOnUtc) : IDomainEvent;

public sealed record OrderCancelledEvent(
    int OrderId,
    string QueueCode,
    DateTime OccurredOnUtc) : IDomainEvent;
