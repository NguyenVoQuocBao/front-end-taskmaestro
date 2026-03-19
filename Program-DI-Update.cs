// Program.cs - Cập nhật Dependency Injection
// Thêm các dòng code này vào Program.cs hiện tại

using TaskMaestro.Services;

var builder = WebApplication.CreateBuilder(args);

// ... existing services ...

// Activity Logs services - THÊM DÒNG NÀY
builder.Services.AddScoped<IActivityCaptureService, ActivityCaptureService>();
builder.Services.AddScoped<IActivityService, ActivityService>();

// ... rest of existing code ...

var app = builder.Build();

// ... existing middleware ...

app.Run();