using CimolArul.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CimolArul.Infrastructure.Persistence.Configurations;

public class OrderItemConfiguration : IEntityTypeConfiguration<OrderItem>
{
    public void Configure(EntityTypeBuilder<OrderItem> builder)
    {
        builder.ToTable("OrderItems");

        builder.HasKey(i => i.Id);

        builder.Property(i => i.OrderId)
            .IsRequired();

        builder.Property(i => i.MenuVariantId)
            .IsRequired();

        builder.Property(i => i.VariantName)
            .IsRequired()
            .HasMaxLength(150);

        builder.OwnsOne(i => i.Flavors, f =>
        {
            f.Property(x => x.Summary)
                .HasColumnName("FlavorSummary")
                .HasMaxLength(150)
                .IsRequired();

            f.Ignore(x => x.Flavors);
        });

        builder.Property(i => i.DoughGramsPerPortion)
            .IsRequired();

        builder.Property(i => i.Quantity)
            .IsRequired();

        builder.OwnsOne(i => i.UnitPrice, money =>
        {
            money.Property(m => m.Amount)
                .HasColumnName("UnitPriceAmount")
                .HasPrecision(18, 2)
                .IsRequired();

            money.Property(m => m.Currency)
                .HasColumnName("UnitPriceCurrency")
                .HasMaxLength(10)
                .IsRequired();
        });

        builder.Ignore(i => i.Subtotal);
        builder.Ignore(i => i.TotalDoughGrams);
    }
}
