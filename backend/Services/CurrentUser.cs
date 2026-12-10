// CurrentUser.cs - Everything about "who is calling the API":
//  1. CurrentUser               - gives services the logged-in user (id, profile, role)
//  2. RoleClaimsTransformation  - adds the role from our USERS table so [Authorize(Roles = "...")] works
//  3. SupabaseJwksRetriever     - downloads Supabase's public signing keys to verify login tokens
using System.Security.Claims;
using backend.Common;
using backend.Data;
using backend.Models;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Protocols;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using Microsoft.IdentityModel.Tokens;

namespace backend.Services;

// 1. The logged-in user for the current request
public class CurrentUser(IHttpContextAccessor accessor, AppDbContext db)
{
    private User? _user;

    // Supabase puts the user's id in the "sub" claim of the token
    public Guid Id
    {
        get
        {
            var sub = accessor.HttpContext?.User.FindFirstValue("sub");
            return Guid.TryParse(sub, out var id) ? id : throw new AppException(StatusCodes.Status401Unauthorized, "Not signed in.");
        }
    }

    // Loads the USERS row (with role) once per request
    public async Task<User> GetAsync()
    {
        if (_user is not null) return _user;

        var user = await db.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.UserId == Id)
            ?? throw new ForbiddenException("Your account profile is not set up.");
        if (!user.IsActive) throw new ForbiddenException("This account is deactivated.");

        return _user = user;
    }
}

// 2. Reads the user's role from the database and attaches it to the request.
//    Inactive users get no role, so every role-protected endpoint returns 403.
public class RoleClaimsTransformation(AppDbContext db) : IClaimsTransformation
{
    public async Task<ClaimsPrincipal> TransformAsync(ClaimsPrincipal principal)
    {
        if (principal.Identity?.IsAuthenticated != true || principal.HasClaim(c => c.Type == ClaimTypes.Role))
            return principal;
        if (!Guid.TryParse(principal.FindFirstValue("sub"), out var userId))
            return principal;

        var role = await db.Users
            .Where(u => u.UserId == userId && u.IsActive)
            .Select(u => u.Role.RoleName)
            .FirstOrDefaultAsync();

        if (role is not null)
            principal.AddIdentity(new ClaimsIdentity([new Claim(ClaimTypes.Role, role)]));

        return principal;
    }
}

// 3. Supabase publishes its public keys at <project>/auth/v1/.well-known/jwks.json.
//    JwtBearer uses them to check that a token really came from your Supabase project.
public class SupabaseJwksRetriever : IConfigurationRetriever<OpenIdConnectConfiguration>
{
    public async Task<OpenIdConnectConfiguration> GetConfigurationAsync(
        string address, IDocumentRetriever retriever, CancellationToken cancel)
    {
        var json = await retriever.GetDocumentAsync(address, cancel);
        var config = new OpenIdConnectConfiguration { Issuer = address.Replace("/.well-known/jwks.json", "") };
        foreach (var key in new JsonWebKeySet(json).GetSigningKeys())
            config.SigningKeys.Add(key);
        return config;
    }
}