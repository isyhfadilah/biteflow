using CimolArul.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CimolArul.Infrastructure.Persistence.Configurations;

public class CimolStockConfiguration : IEntityTypeConfiguration<CimolStock>
{
    public void Configure(EntityTypeBuilder<CimolStock> builder)
    {
        builder.ToTable("CimolStocks");

        builder.HasKey(s => s.Id);

        builder.Property(s => s.MaterialName)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(s => s.AvailableGrams)
            .IsRequired();

        builder.Property(s => s.UpdatedAtUtc)
            .IsRequired();

        builder.Ignore(s => s.DomainEvents);
    }
}
