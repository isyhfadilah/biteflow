using BiteFlow.Application.Services;
using BiteFlow.Domain.Services;
using Microsoft.Extensions.DependencyInjection;

namespace BiteFlow.Application;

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
