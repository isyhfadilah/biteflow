using CimolArul.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CimolArul.Infrastructure.Persistence.Configurations;

public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.ToTable("Orders");

        builder.HasKey(o => o.Id);

        builder.OwnsOne(o => o.QueueNumber, q =>
        {
            q.Property(x => x.Code)
                .HasColumnName("QueueCode")
                .HasMaxLength(20)
                .IsRequired();

            q.Property(x => x.Sequence)
                .HasColumnName("QueueSequence")
                .IsRequired();

            q.Property(x => x.QueueDate)
                .HasColumnName("QueueDate")
                .IsRequired();
        });

        builder.Property(o => o.CreatedAtUtc)
            .IsRequired();

        builder.Property(o => o.Status)
            .HasConversion<string>()
            .HasMaxLength(30)
            .IsRequired();

        builder.Property(o => o.RecordedBy)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(o => o.Notes)
            .HasMaxLength(500);

        builder.Property(o => o.TotalDoughGrams)
            .IsRequired();

        builder.Property(o => o.IsStockRestored)
            .IsRequired();

        builder.OwnsOne(o => o.TotalAmount, money =>
        {
            money.Property(m => m.Amount)
                .HasColumnName("TotalAmount")
                .HasPrecision(18, 2)
                .IsRequired();

            money.Property(m => m.Currency)
                .HasColumnName("Currency")
                .HasMaxLength(10)
                .IsRequired();
        });

        builder.HasMany(o => o.Items)
            .WithOne()
            .HasForeignKey(i => i.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Navigation(o => o.Items)
            .UsePropertyAccessMode(PropertyAccessMode.Field);

        builder.Ignore(o => o.DomainEvents);
    }
}
