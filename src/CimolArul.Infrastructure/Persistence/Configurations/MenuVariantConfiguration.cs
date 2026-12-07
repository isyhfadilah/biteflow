using CimolArul.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CimolArul.Infrastructure.Persistence.Configurations;

public class MenuVariantConfiguration : IEntityTypeConfiguration<MenuVariant>
{
    public void Configure(EntityTypeBuilder<MenuVariant> builder)
    {
        builder.ToTable("MenuVariants");

        builder.HasKey(v => v.Id);

        builder.Property(v => v.Name)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(v => v.Description)
            .HasMaxLength(500);

        builder.Property(v => v.StockQuantity)
            .IsRequired();

        builder.OwnsOne(v => v.Price, money =>
        {
            money.Property(m => m.Amount)
                .HasColumnName("PriceAmount")
                .HasPrecision(18, 2)
                .IsRequired();

            money.Property(m => m.Currency)
                .HasColumnName("PriceCurrency")
                .HasMaxLength(10)
                .IsRequired();
        });

        builder.Ignore(v => v.IsAvailable);
        builder.Ignore(v => v.DomainEvents);
    }
}
