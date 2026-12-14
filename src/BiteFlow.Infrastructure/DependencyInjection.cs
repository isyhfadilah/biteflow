using BiteFlow.Domain.Repositories;
using BiteFlow.Infrastructure.Persistence;
using BiteFlow.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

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
                var conn = configuration.GetConnectionString("PostgreSqlConnection")
                    ?? throw new InvalidOperationException("Connection string 'PostgreSqlConnection' belum dikonfigurasi.");
                options.UseNpgsql(conn);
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
}
