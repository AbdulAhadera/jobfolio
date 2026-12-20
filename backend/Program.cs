// Program.cs - App startup: database, Supabase login (JWT), roles, services, SignalR, errors, CORS.
using System.Text;
using System.Text.Json;
using backend.Common;
using backend.Data;
using backend.Hubs;
using backend.Services;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Protocols;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using Microsoft.IdentityModel.Tokens;

// Load backend/.env (KEY=VALUE lines) into environment variables before anything reads settings.
// Variables that are already set (e.g. by launchSettings.json or the host) are NOT overwritten.
LoadDotEnv(Path.Combine(Directory.GetCurrentDirectory(), ".env"));

var builder = WebApplication.CreateBuilder(args);

// ---------- Settings ----------
var connectionString = builder.Configuration.GetConnectionString("Supabase")
    ?? throw new InvalidOperationException("Connection string 'Supabase' is missing (dotnet user-secrets).");
var supabaseUrl = builder.Configuration["Supabase:Url"]?.TrimEnd('/')
    ?? throw new InvalidOperationException("Supabase:Url is missing in appsettings.json.");
var issuer = $"{supabaseUrl}/auth/v1";
var corsOrigins = builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? ["http://localhost:5173"];

// Only needed if your Supabase project still uses the legacy HS256 secret
var legacyJwtSecret = builder.Configuration["Supabase:JwtSecret"];

// ---------- Database ----------
builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));

// ---------- Login: verify Supabase tokens ----------
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false; // keep claim names as Supabase sends them ("sub", "email")

        // Public keys from Supabase (refreshed automatically)
        options.ConfigurationManager = new ConfigurationManager<OpenIdConnectConfiguration>(
            $"{issuer}/.well-known/jwks.json", new SupabaseJwksRetriever(), new HttpDocumentRetriever());

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = issuer,
            ValidateAudience = true,
            ValidAudience = "authenticated",
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            NameClaimType = "email",
            IssuerSigningKeys = legacyJwtSecret is null
                ? null
                : [new SymmetricSecurityKey(Encoding.UTF8.GetBytes(legacyJwtSecret))]
        };

        // The SignalR client sends the token in the query string
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var token = context.Request.Query["access_token"];
                if (!string.IsNullOrEmpty(token) && context.HttpContext.Request.Path.StartsWithSegments("/hubs"))
                    context.Token = token;
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<IClaimsTransformation, RoleClaimsTransformation>();

// ---------- Our services (one instance per request) ----------
builder.Services.AddScoped<CurrentUser>();
builder.Services.AddScoped<Notifier>();
builder.Services.AddScoped<AccountService>();
builder.Services.AddScoped<InternshipService>();
builder.Services.AddScoped<ApplicationService>();
builder.Services.AddScoped<AdminService>();
builder.Services.AddHttpClient<CvStorage>();

// ---------- Real-time notifications (SignalR) ----------
builder.Services.AddSignalR()
    .AddJsonProtocol(o => o.PayloadSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower);
builder.Services.AddSingleton<IUserIdProvider, SubUserIdProvider>();

// ---------- Errors -> JSON { message } ----------
builder.Services.AddExceptionHandler<AppExceptionHandler>();
builder.Services.AddProblemDetails();

// ---------- Controllers (JSON in snake_case to match the frontend) ----------
builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower)
    .ConfigureApiBehaviorOptions(o =>
        // Validation errors ([Required], [Range] ...) also come back as { message }
        o.InvalidModelStateResponseFactory = context =>
        {
            var first = context.ModelState.Values.SelectMany(v => v.Errors)
                .Select(e => string.IsNullOrWhiteSpace(e.ErrorMessage) ? "Invalid request data." : e.ErrorMessage)
                .FirstOrDefault() ?? "Invalid request data.";
            return new BadRequestObjectResult(new { message = first });
        });
builder.Services.AddOpenApi();

// ---------- CORS: allow the frontend ----------
builder.Services.AddCors(options =>
    options.AddPolicy("Frontend", policy => policy
        .WithOrigins(corsOrigins)
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials())); // SignalR needs credentials

var app = builder.Build();

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi(); // JSON docs at /openapi/v1.json
}

app.UseCors("Frontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHub<NotificationHub>("/hubs/notifications");

app.MapGet("/", () => "IAT API is running");

app.MapGet("/health/db", async (AppDbContext db) => Results.Ok(new
{
    database = "connected",
    roles = await db.Roles.CountAsync(),
    users = await db.Users.CountAsync(),
    internships = await db.Internships.CountAsync()
}));

app.Run();

// Reads a .env file: one KEY=VALUE per line, # comments and blank lines ignored, optional quotes around the value.
static void LoadDotEnv(string path)
{
    if (!File.Exists(path)) return;
    foreach (var raw in File.ReadAllLines(path))
    {
        var line = raw.Trim();
        if (line.Length == 0 || line.StartsWith('#')) continue;
        var eq = line.IndexOf('=');
        if (eq <= 0) continue;

        var key = line[..eq].Trim();
        var value = line[(eq + 1)..].Trim();
        if (value.Length >= 2 && ((value[0] == '"' && value[^1] == '"') || (value[0] == '\'' && value[^1] == '\'')))
            value = value[1..^1];

        if (Environment.GetEnvironmentVariable(key) is null)
            Environment.SetEnvironmentVariable(key, value);
    }
}