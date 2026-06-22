using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SelloraAPI.Data;
using SelloraAPI.DTOs;
using SelloraAPI.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace SelloraAPI.Services;

public interface IAuthService
{
    Task<LoginResponse?> LoginAsync(LoginRequest request);
    Task<bool> ForgotPasswordAsync(string email);
    Task<bool> VerifyCodeAsync(string email, string code);
    Task<bool> ResetPasswordAsync(string email, string code, string newPassword);
}

public class AuthService : IAuthService
{
    private readonly AppDbContext  _db;
    private readonly IConfiguration _config;
    // In-memory store for reset codes (use Redis/DB in production)
    private static readonly Dictionary<string, (string Code, DateTime Expiry)> _resetCodes = new();

    public AuthService(AppDbContext db, IConfiguration config)
    {
        _db     = db;
        _config = config;
    }

public async Task<LoginResponse?> LoginAsync(LoginRequest request)
{
    var hashed = Hash(request.Password);
    var user = await _db.Users.FirstOrDefaultAsync(
        u => u.Email == request.Email && u.MotDePasse == hashed
    );

    Console.WriteLine($"[DEBUG] User found: {user?.Email ?? "NULL"}");

    if (user is null) return null;

    user.LastLogin = DateTime.UtcNow;
    await _db.SaveChangesAsync();

    var token = GenerateJwt(user);
    return new LoginResponse(
        token,
        user.Id,
        $"{user.Prenom} {user.Nom}",
        user.Email,
        user.Role.ToString(),
        user.Avatar
    );
}

    public async Task<bool> ForgotPasswordAsync(string email)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user is null) return false;

        var code = Random.Shared.Next(100000, 999999).ToString();
        _resetCodes[email] = (code, DateTime.UtcNow.AddMinutes(15));

        // TODO: envoyer l'email avec le code (SMTP / SendGrid)
        Console.WriteLine($"[DEV] Reset code for {email}: {code}");
        return true;
    }

    public Task<bool> VerifyCodeAsync(string email, string code)
    {
        if (_resetCodes.TryGetValue(email, out var entry) &&
            entry.Code == code &&
            entry.Expiry > DateTime.UtcNow)
            return Task.FromResult(true);

        return Task.FromResult(false);
    }

    public async Task<bool> ResetPasswordAsync(string email, string code, string newPassword)
    {
        if (!await VerifyCodeAsync(email, code)) return false;

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user is null) return false;

        user.MotDePasse = Hash(newPassword);
        _resetCodes.Remove(email);
        await _db.SaveChangesAsync();
        return true;
    }

    // ─── Helpers ──────────────────────────────────────────────────────────
    private string GenerateJwt(User user)
    {
        var key     = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
        var creds   = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expires = DateTime.UtcNow.AddMinutes(double.Parse(_config["Jwt:ExpireMinutes"]!));

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email,           user.Email),
            new Claim(ClaimTypes.Name,            $"{user.Prenom} {user.Nom}"),
            new Claim(ClaimTypes.Role,            user.Role.ToString()),
        };

        var token = new JwtSecurityToken(
            issuer:             _config["Jwt:Issuer"],
            audience:           _config["Jwt:Audience"],
            claims:             claims,
            expires:            expires,
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static string Hash(string password)
    {
        using var sha256 = SHA256.Create();
        var bytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
        return Convert.ToHexString(bytes).ToLower();
    }
}
