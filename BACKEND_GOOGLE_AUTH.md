# Backend - Implement Google Authentication

## 1. Cài đặt package

```bash
cd TaskMaestro.API
dotnet add package Google.Apis.Auth
```

## 2. Thêm Google Settings vào appsettings.json

```json
{
  "Google": {
    "ClientId": "your-google-client-id.apps.googleusercontent.com"
  },
  "Jwt": {
    "Key": "your-secret-key-here-minimum-32-characters",
    "Issuer": "TaskMaestro",
    "Audience": "TaskMaestro",
    "ExpiryInHours": 24
  }
}
```

## 3. Tạo DTO cho Google Login

**Models/DTOs/GoogleLoginRequest.cs:**

```csharp
namespace TaskMaestro.API.Models.DTOs
{
    public class GoogleLoginRequest
    {
        public string Credential { get; set; } = string.Empty;
    }
}
```

## 4. Thêm method vào AuthController

**Controllers/AuthController.cs:**

```csharp
using Google.Apis.Auth;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthController(ApplicationDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    [HttpPost("google-login")]
    public async Task<IActionResult> GoogleLogin([FromBody] GoogleLoginRequest request)
    {
        try
        {
            // Verify Google token
            var settings = new GoogleJsonWebSignature.ValidationSettings
            {
                Audience = new[] { _configuration["Google:ClientId"] }
            };

            var payload = await GoogleJsonWebSignature.ValidateAsync(request.Credential, settings);

            if (payload == null)
            {
                return BadRequest(new { message = "Invalid Google token" });
            }

            // Tìm user theo email
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == payload.Email);

            // Nếu chưa có user, tạo mới
            if (user == null)
            {
                user = new User
                {
                    UserId = Guid.NewGuid(),
                    Email = payload.Email,
                    Username = payload.Email.Split('@')[0] + "_" + Guid.NewGuid().ToString().Substring(0, 4),
                    FullName = payload.Name,
                    DisplayName = payload.Name,
                    AvatarUrl = payload.Picture,
                    Role = "member", // Default role
                    IsActive = true,
                    PasswordHash = Guid.NewGuid().ToString(), // Random hash vì không dùng password
                    FirebaseUid = payload.Subject, // Google User ID
                    CreatedAt = DateTime.UtcNow
                };

                _context.Users.Add(user);
                await _context.SaveChangesAsync();
            }

            // Update last login
            user.LastLogin = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            // Generate JWT token
            var token = GenerateJwtToken(user);
            var refreshToken = GenerateRefreshToken();

            return Ok(new
            {
                token,
                refreshToken,
                user = new
                {
                    userId = user.UserId,
                    username = user.Username,
                    email = user.Email,
                    fullName = user.FullName,
                    displayName = user.DisplayName,
                    avatarUrl = user.AvatarUrl,
                    role = user.Role,
                    isActive = user.IsActive,
                    createdAt = user.CreatedAt,
                    lastLogin = user.LastLogin
                },
                expiresAt = DateTime.UtcNow.AddHours(24)
            });
        }
        catch (InvalidJwtException)
        {
            return BadRequest(new { message = "Invalid Google token" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Internal server error", error = ex.Message });
        }
    }

    private string GenerateJwtToken(User user)
    {
        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.DisplayName),
            new Claim(ClaimTypes.Role, user.Role)
        };

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(24),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private string GenerateRefreshToken()
    {
        return Guid.NewGuid().ToString() + Guid.NewGuid().ToString();
    }
}
```

## 5. Update CORS để cho phép frontend

**Program.cs:**

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:3000", "http://localhost:3001")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// ...

app.UseCors("AllowFrontend");
```

## 6. Build và chạy

```bash
dotnet build
dotnet run
```

## 7. Test API

### Test với Swagger:

1. Mở http://localhost:5000/index.html
2. Tìm endpoint `POST /api/Auth/google-login`
3. Paste Google credential token vào body
4. Execute

### Test với curl:

```bash
curl -X POST http://localhost:5000/api/Auth/google-login \
  -H "Content-Type: application/json" \
  -d '{"credential":"google-jwt-token-here"}'
```

## Lưu ý

- Google Client ID phải khớp với frontend
- JWT Secret Key nên dài ít nhất 32 ký tự
- Trong production, nên lưu refresh token vào database
- Có thể thêm logic kiểm tra domain email (VD: chỉ cho phép @company.com)

## Optional: Giới hạn domain email

Nếu muốn chỉ cho phép email từ domain cụ thể:

```csharp
// Trong GoogleLogin method, sau khi verify token:
var allowedDomains = new[] { "company.com", "taskmaestro.com" };
var emailDomain = payload.Email.Split('@')[1];

if (!allowedDomains.Contains(emailDomain))
{
    return BadRequest(new { message = "Email domain not allowed" });
}
```
