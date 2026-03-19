// Thêm vào Program.cs để register Activity services

// Add Activity Logs services
builder.Services.AddScoped<IActivityCaptureService, ActivityCaptureService>();
builder.Services.AddScoped<IActivityService, ActivityService>();

// Existing services...
// builder.Services.AddDbContext<ApplicationDbContext>(...);
// builder.Services.AddAuthentication(...);
// etc.