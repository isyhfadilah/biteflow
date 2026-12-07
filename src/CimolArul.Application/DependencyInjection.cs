using CimolArul.Application.Services;
using CimolArul.Domain.Services;
using Microsoft.Extensions.DependencyInjection;

namespace CimolArul.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<OrderDomainService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IInventoryService, InventoryService>();
        services.AddScoped<IOrderService, OrderService>();
        services.AddScoped<IOwnerDashboardService, OwnerDashboardService>();

        return services;
    }
}
