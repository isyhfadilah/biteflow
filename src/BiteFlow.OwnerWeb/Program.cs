var builder = WebApplication.CreateBuilder(args);

builder.Services.AddRazorPages();

var app = builder.Build();

var apiBaseUrl = app.Configuration["ApiBaseUrl"] ?? "http://localhost:5150";
if (!apiBaseUrl.StartsWith("http://", StringComparison.OrdinalIgnoreCase) &&
    !apiBaseUrl.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
{
    apiBaseUrl = $"https://{apiBaseUrl}";
}

app.MapGet("/config.js", () =>
    Results.Text($"window.APP_CONFIG = {{ apiBaseUrl: \"{apiBaseUrl.TrimEnd('/')}\" }};", "application/javascript"));

app.UseStaticFiles();
app.UseRouting();
app.MapRazorPages();

app.Run();
