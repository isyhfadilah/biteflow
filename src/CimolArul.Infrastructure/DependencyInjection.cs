using CimolArul.Domain.Repositories;
using CimolArul.Infrastructure.Persistence;
using CimolArul.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace CimolArul.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var provider = configuration["DatabaseProvider"] ?? "Sqlite";

        services.AddDbContext<CimolArulDbContext>(options =>
        {
            if (provider.Equals("PostgreSql", StringComparison.OrdinalIgnoreCase))
            {
                var conn = configuration.GetConnectionString("PostgreSqlConnection")
                    ?? throw new InvalidOperationException("Connection string 'PostgreSqlConnection' belum dikonfigurasi.");
                options.UseNpgsql(conn);
            }
            else
            {
                var conn = configuration.GetConnectionString("SqliteConnection") ?? "Data Source=cimolarul.db";
                options.UseSqlite(conn);
            }
        });

        services.AddScoped<IUnitOfWork>(sp => sp.GetRequiredService<CimolArulDbContext>());
        services.AddScoped<IUserAccountRepository, UserAccountRepository>();
        services.AddScoped<ICimolStockRepository, CimolStockRepository>();
        services.AddScoped<IMenuVariantRepository, MenuVariantRepository>();
        services.AddScoped<IOrderRepository, OrderRepository>();
        services.AddScoped<IStockMovementRepository, StockMovementRepository>();

        return services;
    }
}
