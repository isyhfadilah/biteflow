using CimolArul.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CimolArul.Infrastructure.Persistence.Configurations;

public class StockMovementConfiguration : IEntityTypeConfiguration<StockMovement>
{
    public void Configure(EntityTypeBuilder<StockMovement> builder)
    {
        builder.ToTable("StockMovements");

        builder.HasKey(m => m.Id);

        builder.Property(m => m.MenuVariantId)
            .IsRequired();

        builder.Property(m => m.Type)
            .HasConversion<string>()
            .HasMaxLength(40)
            .IsRequired();

        builder.Property(m => m.QuantityDelta)
            .IsRequired();

        builder.Property(m => m.StockAfter)
            .IsRequired();

        builder.Property(m => m.RecordedBy)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(m => m.Note)
            .HasMaxLength(500);

        builder.Property(m => m.OccurredAtUtc)
            .IsRequired();
    }
}
