using BiteFlow.Domain.Repositories;
using BiteFlow.Infrastructure.Persistence;
using BiteFlow.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace BiteFlow.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var provider = configuration["DatabaseProvider"] ?? "Sqlite";

        services.AddDbContext<BiteFlowDbContext>(options =>
        {
            if (provider.Equals("PostgreSql", StringComparison.OrdinalIgnoreCase))
            {
                var rawConn = configuration.GetConnectionString("PostgreSqlConnection")
                    ?? configuration["DATABASE_URL"]
                    ?? throw new InvalidOperationException("Connection string 'PostgreSqlConnection' atau 'DATABASE_URL' belum dikonfigurasi.");

                options.UseNpgsql(NormalizePostgresConnectionString(rawConn));
            }
            else
            {
                var conn = configuration.GetConnectionString("SqliteConnection") ?? "Data Source=biteflow.db";
                options.UseSqlite(conn);
            }
        });

        services.AddScoped<IUnitOfWork>(sp => sp.GetRequiredService<BiteFlowDbContext>());
        services.AddScoped<IUserAccountRepository, UserAccountRepository>();
        services.AddScoped<ICimolStockRepository, CimolStockRepository>();
        services.AddScoped<IMenuVariantRepository, MenuVariantRepository>();
        services.AddScoped<IOrderRepository, OrderRepository>();
        services.AddScoped<IStockMovementRepository, StockMovementRepository>();

        return services;
    }

    /// <summary>
    /// Mendukung format URI standar dari Neon/Render (postgresql://user:pass@host/db?sslmode=require)
    /// maupun format key-value Npgsql standar.
    /// </summary>
    private static string NormalizePostgresConnectionString(string raw)
    {
        if (!raw.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase) &&
            !raw.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase))
        {
            return raw;
        }

        var uri = new Uri(raw);
        var userInfo = uri.UserInfo.Split(':', 2);
        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.Port > 0 ? uri.Port : 5432,
            Database = uri.AbsolutePath.TrimStart('/'),
            Username = Uri.UnescapeDataString(userInfo[0]),
            Password = userInfo.Length > 1 ? Uri.UnescapeDataString(userInfo[1]) : string.Empty,
            SslMode = SslMode.Require
        };

        return builder.ConnectionString;
    }
}
