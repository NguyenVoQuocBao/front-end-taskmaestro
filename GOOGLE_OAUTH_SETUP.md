# Hướng dẫn Setup Google OAuth

## Bước 1: Tạo Google OAuth Client ID

1. Truy cập [Google Cloud Console](https://console.cloud.google.com/)
2. Tạo project mới hoặc chọn project có sẵn
3. Vào **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. Chọn **Application type**: Web application
6. Điền thông tin:
   - **Name**: TaskMaestro Frontend
   - **Authorized JavaScript origins**: 
     - `http://localhost:3001`
     - `http://localhost:3000`
   - **Authorized redirect URIs**: 
     - `http://localhost:3001`
     - `http://localhost:3000`
7. Click **Create**
8. Copy **Client ID** (dạng: `xxx.apps.googleusercontent.com`)

## Bước 2: Cấu hình Frontend

1. Mở file `.env` trong thư mục frontend
2. Paste Client ID vào:
   ```
   VITE_GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
   ```

## Bước 3: Cài đặt package

```bash
npm install
```

## Bước 4: Backend API Endpoint

Backend cần có endpoint để xử lý Google login:

```csharp
POST /api/Auth/google-login
Body: { "credential": "google-jwt-token" }
Response: { "token": "...", "refreshToken": "...", "user": {...} }
```

### Implement trong Backend (.NET):

1. Cài package:
```bash
dotnet add package Google.Apis.Auth
```

2. Tạo endpoint trong AuthController:

```csharp
[HttpPost("google-login")]
public async Task<IActionResult> GoogleLogin([FromBody] GoogleLoginRequest request)
{
    try
    {
        // Verify Google token
        var payload = await GoogleJsonWebSignature.ValidateAsync(request.Credential);
        
        // Tìm hoặc tạo user
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == payload.Email);
        
        if (user == null)
        {
            // Tạo user mới từ Google account
            user = new User
            {
                UserId = Guid.NewGuid(),
                Email = payload.Email,
                Username = payload.Email.Split('@')[0],
                FullName = payload.Name,
                DisplayName = payload.Name,
                AvatarUrl = payload.Picture,
                Role = "member",
                IsActive = true,
                PasswordHash = "", // Google login không cần password
                CreatedAt = DateTime.UtcNow
            };
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
        }
        
        // Generate JWT token
        var token = GenerateJwtToken(user);
        var refreshToken = GenerateRefreshToken();
        
        return Ok(new
        {
            token,
            refreshToken,
            user = new UserDTO(user),
            expiresAt = DateTime.UtcNow.AddHours(24)
        });
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = "Invalid Google token" });
    }
}

public class GoogleLoginRequest
{
    public string Credential { get; set; }
}
```

## Bước 5: Chạy ứng dụng

```bash
npm run dev
```

## Tính năng

✅ Đăng nhập bằng email/password
✅ Đăng nhập bằng Google (One-Tap)
✅ Đăng ký tài khoản mới
✅ Validation form đầy đủ
✅ UI/UX đẹp với gradient background
✅ Responsive design

## Lưu ý

- Google OAuth chỉ hoạt động trên HTTPS trong production
- Trong development, `localhost` được Google cho phép dùng HTTP
- Cần thêm domain production vào **Authorized JavaScript origins** khi deploy
