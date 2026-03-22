# ASP.NET Core Essentials

### Table of Contents

| No. | Questions |
| --- | --------- |
| 1 | [Role of Startup.cs - ConfigureServices vs Configure](#role-of-startupcs---configureservices-vs-configure) |
| 2 | [Request Pipeline Explained](#request-pipeline-explained) |
| 3 | [Middleware - Use(), Run(), Map()](#middleware---use-run-map) |
| 4 | [Dependency Injection in .NET Core](#dependency-injection-in-net-core) |
| 5 | [Service Lifetimes - Singleton, Scoped, Transient](#service-lifetimes---singleton-scoped-transient) |
| 6 | [Global Exception Handling](#global-exception-handling) |
| 7 | [Enabling CORS](#enabling-cors) |
| 8 | [JWT Authentication & Authorization](#jwt-authentication--authorization) |
| 9 | [Filters vs Middleware](#filters-vs-middleware) |
| 10 | [API Performance Tips](#api-performance-tips) |
| 11 | [AddControllers vs AddMvc vs AddRazorPages](#addcontrollers-vs-addmvc-vs-addrazorpages) |
| 12 | [Model Binding](#model-binding) |
| 13 | [Action Filters](#action-filters) |
| 14 | [API Versioning](#api-versioning) |
| 15 | [Health Checks](#health-checks) |
| 16 | [Background Services (IHostedService)](#background-services-ihostedservice) |
| 17 | [Rate Limiting](#rate-limiting) |
| 18 | [Response Compression](#response-compression) |
| 19 | [Options Pattern](#options-pattern) |
| 20 | [Configuration Management](#configuration-management) |
| 21 | [Minimal APIs](#minimal-apis) |

---

### Role of Startup.cs - ConfigureServices vs Configure

**Note:** In .NET 6+, Startup.cs is replaced by Program.cs with minimal hosting model.

#### ConfigureServices

- Registers services for DI container
- Called first at startup
- Add services: `services.AddScoped<IService, Service>()`

#### Configure

- Configures HTTP request pipeline
- Called after ConfigureServices
- Add middleware: `app.UseRouting()`, `app.UseAuthentication()`

**[⬆ Back to Top](#table-of-contents)**

---

### Request Pipeline Explained

ASP.NET Core request pipeline is a series of middleware components that process requests and responses.

#### Flow

1. Request enters pipeline
2. Each middleware can:
   - Process request
   - Call next middleware
   - Process response
3. Response returns through middleware in reverse

**Order matters:** Authentication → Authorization → Routing → Endpoints

**[⬆ Back to Top](#table-of-contents)**

---

### Middleware - Use(), Run(), Map()

#### Use()

- Adds middleware that can call next
- Can modify request/response
- Passes control to next middleware

#### Run()

- Terminal middleware
- Does NOT call next
- Ends the pipeline

#### Map()

- Branches pipeline based on request path
- Creates separate pipeline for specific paths

#### Example

```csharp
app.Use(async (context, next) => {
    // Before
    await next();
    // After
});

app.Run(async context => {
    await context.Response.WriteAsync("End");
});

app.Map("/api", apiApp => {
    apiApp.Run(async context => {
        await context.Response.WriteAsync("API");
    });
});
```

**[⬆ Back to Top](#table-of-contents)**

---

### Dependency Injection in .NET Core

Built-in DI container for managing dependencies.

#### Benefits

- Loose coupling
- Testability
- Maintainability
- Inversion of Control

#### Steps

1. Register services in ConfigureServices/Program.cs
2. Inject via constructor

#### Example

```csharp
// Registration
builder.Services.AddScoped<IEmailService, EmailService>();

// Injection
public class UserController {
    private readonly IEmailService _emailService;
    public UserController(IEmailService emailService) {
        _emailService = emailService;
    }
}
```

**[⬆ Back to Top](#table-of-contents)**

---

### Service Lifetimes - Singleton, Scoped, Transient

#### Transient

- Created each time requested
- Different instance every time
- Use for: Lightweight, stateless services

#### Scoped

- Created once per request
- Same instance within request
- Use for: Database contexts, per-request data

#### Singleton

- Created once for application lifetime
- Same instance for all requests
- Use for: Caching, configuration, logging

**[⬆ Back to Top](#table-of-contents)**

---

### Global Exception Handling

#### Approaches

##### 1. Exception Middleware

```csharp
app.UseExceptionHandler(errorApp => {
    errorApp.Run(async context => {
        context.Response.StatusCode = 500;
        await context.Response.WriteAsync("Error occurred");
    });
});
```

##### 2. Custom Middleware

```csharp
public class ExceptionMiddleware {
    private readonly RequestDelegate _next;
    
    public async Task InvokeAsync(HttpContext context) {
        try {
            await _next(context);
        } catch (Exception ex) {
            await HandleExceptionAsync(context, ex);
        }
    }
}
```

##### 3. Exception Filters

```csharp
public class GlobalExceptionFilter : IExceptionFilter {
    public void OnException(ExceptionContext context) {
        // Handle exception
    }
}
```

**[⬆ Back to Top](#table-of-contents)**

---

### Enabling CORS

CORS (Cross-Origin Resource Sharing) allows requests from different domains.

#### Setup

```csharp
// Program.cs
builder.Services.AddCors(options => {
    options.AddPolicy("AllowAll", policy => {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

app.UseCors("AllowAll");
```

#### Specific Origin

```csharp
policy.WithOrigins("https://example.com")
      .AllowAnyMethod()
      .AllowAnyHeader();
```

**[⬆ Back to Top](#table-of-contents)**

---

### JWT Authentication & Authorization

**JWT (JSON Web Token):** Token-based authentication.

#### Setup

```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => {
        options.TokenValidationParameters = new TokenValidationParameters {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = "your-issuer",
            ValidAudience = "your-audience",
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes("your-secret-key"))
        };
    });

app.UseAuthentication();
app.UseAuthorization();
```

#### Generate Token

```csharp
var token = new JwtSecurityToken(
    issuer: "your-issuer",
    audience: "your-audience",
    claims: claims,
    expires: DateTime.Now.AddHours(1),
    signingCredentials: credentials
);
```

**[⬆ Back to Top](#table-of-contents)**

---

### Filters vs Middleware

#### Middleware

- Operates on HTTP context
- Pipeline level
- Applied to all requests
- Can short-circuit pipeline
- Use for: Logging, authentication, CORS

#### Filters

- Operates on MVC action context
- Action level
- Applied to specific controllers/actions
- Part of MVC pipeline only
- Use for: Authorization, validation, caching

**Filter types:** Authorization, Resource, Action, Exception, Result

**[⬆ Back to Top](#table-of-contents)**

---

### API Performance Tips

#### AsNoTracking

- Disables change tracking in EF Core
- Read-only queries
- Significant performance boost

#### Caching

- In-memory cache (IMemoryCache)
- Distributed cache (Redis)
- Response caching
- Reduces database calls

#### Compiled Queries

- Pre-compile LINQ queries
- Reuse execution plan
- Faster execution

#### Other Tips

- Use pagination
- Async/await for I/O operations
- Connection pooling
- Minimize payload size
- Use compression

**[⬆ Back to Top](#table-of-contents)**

---

### AddControllers vs AddMvc vs AddRazorPages

#### AddControllers

- API controllers only
- No view support
- Minimal services

#### AddMvc

- Full MVC with views
- Controllers + Razor views
- All features

#### AddRazorPages

- Razor Pages only
- Page-based model
- Simpler than MVC

**[⬆ Back to Top](#table-of-contents)**

---

### Model Binding

Process of mapping HTTP request data to action method parameters.

#### Sources

- Route data
- Query strings
- Form data
- Request body (JSON/XML)

#### Example

```csharp
[HttpPost]
public IActionResult Create([FromBody] Product product) {
    // product is automatically bound from request body
}
```

**[⬆ Back to Top](#table-of-contents)**

---

### Action Filters

Execute code before/after action execution.

#### Types

- OnActionExecuting (before)
- OnActionExecuted (after)

#### Example

```csharp
public class LogActionFilter : IActionFilter {
    public void OnActionExecuting(ActionExecutingContext context) {
        // Before action
    }
    
    public void OnActionExecuted(ActionExecutedContext context) {
        // After action
    }
}
```

**[⬆ Back to Top](#table-of-contents)**

---

### API Versioning

Managing different versions of your API to support backward compatibility.

#### Why Version Your API?

- Breaking changes without affecting existing clients
- Gradual migration
- Support multiple client versions
- Clear deprecation path

#### Versioning Strategies

##### 1. URL Path Versioning

```csharp
[ApiController]
[Route("api/v{version:apiVersion}/[controller]")]
public class UsersController : ControllerBase {
    [HttpGet]
    public IActionResult Get() => Ok();
}

// Usage: /api/v1/users
```

##### 2. Query String Versioning

```csharp
// Usage: /api/users?api-version=1.0
```

##### 3. Header Versioning

```csharp
// Header: api-version: 1.0
```

##### 4. Media Type Versioning

```csharp
// Accept: application/json;v=1.0
```

#### Setup

```csharp
builder.Services.AddApiVersioning(options => {
    options.DefaultApiVersion = new ApiVersion(1, 0);
    options.AssumeDefaultVersionWhenUnspecified = true;
    options.ReportApiVersions = true;
    options.ApiVersionReader = new UrlSegmentApiVersionReader();
});

builder.Services.AddVersionedApiExplorer(options => {
    options.GroupNameFormat = "'v'VVV";
    options.SubstituteApiVersionInUrl = true;
});
```

#### Multiple Versions

```csharp
[ApiVersion("1.0")]
[ApiVersion("2.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class ProductsController : ControllerBase {
    [HttpGet]
    [MapToApiVersion("1.0")]
    public IActionResult GetV1() => Ok("Version 1");
    
    [HttpGet]
    [MapToApiVersion("2.0")]
    public IActionResult GetV2() => Ok("Version 2");
}
```

#### Deprecating Versions

```csharp
[ApiVersion("1.0", Deprecated = true)]
[ApiVersion("2.0")]
public class ProductsController : ControllerBase { }
```

**[⬆ Back to Top](#table-of-contents)**

---

### Health Checks

Monitor application and dependencies health status.

#### Basic Setup

```csharp
// Program.cs
builder.Services.AddHealthChecks();

app.MapHealthChecks("/health");
```

#### Database Health Check

```csharp
builder.Services.AddHealthChecks()
    .AddDbContextCheck<ApplicationDbContext>();
```

#### Custom Health Checks

```csharp
public class CustomHealthCheck : IHealthCheck {
    public Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default) {
        
        var isHealthy = CheckSomeCondition();
        
        if (isHealthy) {
            return Task.FromResult(
                HealthCheckResult.Healthy("Service is healthy"));
        }
        
        return Task.FromResult(
            HealthCheckResult.Unhealthy("Service is unhealthy"));
    }
}

// Register
builder.Services.AddHealthChecks()
    .AddCheck<CustomHealthCheck>("custom_check");
```

#### Multiple Health Checks

```csharp
builder.Services.AddHealthChecks()
    .AddDbContextCheck<ApplicationDbContext>("database")
    .AddUrlGroup(new Uri("https://api.example.com"), "external_api")
    .AddCheck<CustomHealthCheck>("custom");
```

#### Health Check UI

```csharp
// Different endpoints for different checks
app.MapHealthChecks("/health/ready", new HealthCheckOptions {
    Predicate = check => check.Tags.Contains("ready")
});

app.MapHealthChecks("/health/live", new HealthCheckOptions {
    Predicate = _ => true
});
```

#### Custom Response

```csharp
app.MapHealthChecks("/health", new HealthCheckOptions {
    ResponseWriter = async (context, report) => {
        context.Response.ContentType = "application/json";
        var result = JsonSerializer.Serialize(new {
            status = report.Status.ToString(),
            checks = report.Entries.Select(e => new {
                name = e.Key,
                status = e.Value.Status.ToString(),
                description = e.Value.Description
            })
        });
        await context.Response.WriteAsync(result);
    }
});
```

#### Use Cases

- Kubernetes liveness/readiness probes
- Load balancer health checks
- Monitoring dashboards
- CI/CD deployment validation

**[⬆ Back to Top](#table-of-contents)**

---

### Background Services (IHostedService)

Run background tasks in ASP.NET Core applications.

#### IHostedService Interface

```csharp
public interface IHostedService {
    Task StartAsync(CancellationToken cancellationToken);
    Task StopAsync(CancellationToken cancellationToken);
}
```

#### Basic Implementation

```csharp
public class MyBackgroundService : IHostedService {
    private Timer _timer;
    
    public Task StartAsync(CancellationToken cancellationToken) {
        _timer = new Timer(DoWork, null, TimeSpan.Zero, TimeSpan.FromMinutes(5));
        return Task.CompletedTask;
    }
    
    private void DoWork(object state) {
        // Background work here
    }
    
    public Task StopAsync(CancellationToken cancellationToken) {
        _timer?.Dispose();
        return Task.CompletedTask;
    }
}

// Register
builder.Services.AddHostedService<MyBackgroundService>();
```

#### BackgroundService Base Class

Simpler alternative to IHostedService.

```csharp
public class MyBackgroundService : BackgroundService {
    protected override async Task ExecuteAsync(CancellationToken stoppingToken) {
        while (!stoppingToken.IsCancellationRequested) {
            // Do work
            await Task.Delay(TimeSpan.FromMinutes(5), stoppingToken);
        }
    }
}
```

#### Scoped Services in Background Service

```csharp
public class MyBackgroundService : BackgroundService {
    private readonly IServiceProvider _serviceProvider;
    
    public MyBackgroundService(IServiceProvider serviceProvider) {
        _serviceProvider = serviceProvider;
    }
    
    protected override async Task ExecuteAsync(CancellationToken stoppingToken) {
        while (!stoppingToken.IsCancellationRequested) {
            using (var scope = _serviceProvider.CreateScope()) {
                var dbContext = scope.ServiceProvider
                    .GetRequiredService<ApplicationDbContext>();
                
                // Use scoped services
                await ProcessDataAsync(dbContext);
            }
            
            await Task.Delay(TimeSpan.FromMinutes(5), stoppingToken);
        }
    }
}
```

#### Queue-based Background Tasks

```csharp
public interface IBackgroundTaskQueue {
    void QueueBackgroundWorkItem(Func<CancellationToken, Task> workItem);
    Task<Func<CancellationToken, Task>> DequeueAsync(CancellationToken cancellationToken);
}

public class QueuedHostedService : BackgroundService {
    private readonly IBackgroundTaskQueue _taskQueue;
    
    public QueuedHostedService(IBackgroundTaskQueue taskQueue) {
        _taskQueue = taskQueue;
    }
    
    protected override async Task ExecuteAsync(CancellationToken stoppingToken) {
        while (!stoppingToken.IsCancellationRequested) {
            var workItem = await _taskQueue.DequeueAsync(stoppingToken);
            await workItem(stoppingToken);
        }
    }
}
```

#### Use Cases

- Scheduled tasks (cleanup, reports)
- Email sending queue
- Data synchronization
- Cache warming
- Health checks
- Log processing

**[⬆ Back to Top](#table-of-contents)**

---

### Rate Limiting

Control the rate of requests to protect your API from abuse.

#### Setup (ASP.NET Core 7.0+)

```csharp
using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;

builder.Services.AddRateLimiter(options => {
    options.AddFixedWindowLimiter("fixed", opt => {
        opt.PermitLimit = 10;
        opt.Window = TimeSpan.FromMinutes(1);
        opt.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
        opt.QueueLimit = 5;
    });
});

app.UseRateLimiter();
```

#### Rate Limiting Algorithms

##### 1. Fixed Window

```csharp
options.AddFixedWindowLimiter("fixed", opt => {
    opt.PermitLimit = 100;
    opt.Window = TimeSpan.FromMinutes(1);
});
```

##### 2. Sliding Window

```csharp
options.AddSlidingWindowLimiter("sliding", opt => {
    opt.PermitLimit = 100;
    opt.Window = TimeSpan.FromMinutes(1);
    opt.SegmentsPerWindow = 6;
});
```

##### 3. Token Bucket

```csharp
options.AddTokenBucketLimiter("token", opt => {
    opt.TokenLimit = 100;
    opt.ReplenishmentPeriod = TimeSpan.FromMinutes(1);
    opt.TokensPerPeriod = 10;
});
```

##### 4. Concurrency Limiter

```csharp
options.AddConcurrencyLimiter("concurrent", opt => {
    opt.PermitLimit = 10;
    opt.QueueLimit = 5;
});
```

#### Applying to Endpoints

```csharp
[EnableRateLimiting("fixed")]
[HttpGet]
public IActionResult Get() => Ok();

// Or for all controller
[EnableRateLimiting("fixed")]
public class ProductsController : ControllerBase { }
```

#### Minimal API

```csharp
app.MapGet("/api/products", () => "Hello")
    .RequireRateLimiting("fixed");
```

#### Per-User Rate Limiting

```csharp
options.AddPolicy("perUser", context => {
    var userId = context.User.FindFirst("sub")?.Value;
    
    return RateLimitPartition.GetFixedWindowLimiter(userId ?? "anonymous", 
        _ => new FixedWindowRateLimiterOptions {
            PermitLimit = 10,
            Window = TimeSpan.FromMinutes(1)
        });
});
```

#### Custom Response

```csharp
options.OnRejected = async (context, cancellationToken) => {
    context.HttpContext.Response.StatusCode = 429;
    await context.HttpContext.Response.WriteAsync(
        "Too many requests. Please try later.", cancellationToken);
};
```

#### Global Rate Limiting

```csharp
options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(
    context => RateLimitPartition.GetFixedWindowLimiter(
        "global",
        _ => new FixedWindowRateLimiterOptions {
            PermitLimit = 1000,
            Window = TimeSpan.FromMinutes(1)
        }));
```

**[⬆ Back to Top](#table-of-contents)**

---

### Response Compression

Reduce response size to improve performance.

#### Setup

```csharp
builder.Services.AddResponseCompression(options => {
    options.EnableForHttps = true;
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
});

app.UseResponseCompression();
```

#### Configure Compression Level

```csharp
builder.Services.Configure<BrotliCompressionProviderOptions>(options => {
    options.Level = CompressionLevel.Fastest;
});

builder.Services.Configure<GzipCompressionProviderOptions>(options => {
    options.Level = CompressionLevel.Optimal;
});
```

#### MIME Types

```csharp
builder.Services.AddResponseCompression(options => {
    options.MimeTypes = ResponseCompressionDefaults.MimeTypes.Concat(
        new[] { "application/json", "text/html", "text/plain" });
});
```

#### Conditional Compression

```csharp
builder.Services.AddResponseCompression(options => {
    options.EnableForHttps = true;
    
    // Don't compress small responses
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
});
```

#### Disable for Specific Endpoints

```csharp
[HttpGet]
[ResponseCache(NoStore = true)]
public IActionResult GetImage() {
    // Disable compression for this endpoint
    HttpContext.Features.Get<IHttpResponseBodyFeature>()?.DisableBuffering();
    return File(imageBytes, "image/png");
}
```

#### Custom Compression Provider

```csharp
public class CustomCompressionProvider : ICompressionProvider {
    public string EncodingName => "custom";
    public bool SupportsFlush => true;
    
    public Stream CreateStream(Stream outputStream) {
        return new CustomCompressionStream(outputStream);
    }
}

builder.Services.AddResponseCompression(options => {
    options.Providers.Add<CustomCompressionProvider>();
});
```

#### Best Practices

- Enable for HTTPS (with care for security)
- Use Brotli for best compression
- Don't compress already compressed content (images, videos)
- Consider CDN compression
- Balance compression level vs CPU usage

#### Compression Levels

- **Fastest** - Less compression, faster
- **Optimal** - Balanced (recommended)
- **SmallestSize** - Best compression, slower

**[⬆ Back to Top](#table-of-contents)**

---

### Options Pattern

Strongly-typed configuration in ASP.NET Core.

#### Setup Configuration

```csharp
// appsettings.json
{
  "EmailSettings": {
    "SmtpServer": "smtp.example.com",
    "Port": 587,
    "FromEmail": "noreply@example.com"
  }
}
```

#### Create Options Class

```csharp
public class EmailSettings {
    public string SmtpServer { get; set; }
    public int Port { get; set; }
    public string FromEmail { get; set; }
}
```

#### Register and Use

```csharp
// Program.cs
builder.Services.Configure<EmailSettings>(
    builder.Configuration.GetSection("EmailSettings"));

// In your service/controller
public class EmailService {
    private readonly EmailSettings _settings;
    
    public EmailService(IOptions<EmailSettings> options) {
        _settings = options.Value;
    }
}
```

#### IOptions vs IOptionsSnapshot vs IOptionsMonitor

##### IOptions<T>
- Singleton
- Reads configuration once at startup
- No reload support

```csharp
public MyService(IOptions<EmailSettings> options) {
    _settings = options.Value;
}
```

##### IOptionsSnapshot<T>
- Scoped
- Reloads per request
- Good for web apps

```csharp
public MyController(IOptionsSnapshot<EmailSettings> options) {
    _settings = options.Value;
}
```

##### IOptionsMonitor<T>
- Singleton
- Detects configuration changes in real-time
- Can notify on changes

```csharp
public MyService(IOptionsMonitor<EmailSettings> options) {
    _settings = options.CurrentValue;
    
    options.OnChange(settings => {
        // React to configuration change
        _settings = settings;
    });
}
```

#### Validation

```csharp
public class EmailSettings {
    public string SmtpServer { get; set; }
    
    [Range(1, 65535)]
    public int Port { get; set; }
    
    [EmailAddress]
    public string FromEmail { get; set; }
}

// Enable validation
builder.Services.AddOptions<EmailSettings>()
    .Bind(builder.Configuration.GetSection("EmailSettings"))
    .ValidateDataAnnotations()
    .ValidateOnStart();
```

#### Custom Validation

```csharp
builder.Services.AddOptions<EmailSettings>()
    .Bind(builder.Configuration.GetSection("EmailSettings"))
    .Validate(settings => {
        return !string.IsNullOrEmpty(settings.SmtpServer);
    }, "SMTP Server is required")
    .ValidateOnStart();
```

#### Named Options

```csharp
builder.Services.Configure<EmailSettings>("Primary", 
    builder.Configuration.GetSection("PrimaryEmail"));
    
builder.Services.Configure<EmailSettings>("Secondary", 
    builder.Configuration.GetSection("SecondaryEmail"));

// Usage
public MyService(IOptionsSnapshot<EmailSettings> options) {
    var primary = options.Get("Primary");
    var secondary = options.Get("Secondary");
}
```

#### Post-Configure

```csharp
builder.Services.PostConfigure<EmailSettings>(settings => {
    settings.Port = settings.Port == 0 ? 587 : settings.Port;
});
```

**[⬆ Back to Top](#table-of-contents)**

---

### Configuration Management

Managing application settings from multiple sources.

#### Configuration Sources

ASP.NET Core reads configuration from multiple sources in order:

1. appsettings.json
2. appsettings.{Environment}.json
3. User secrets (Development)
4. Environment variables
5. Command-line arguments

#### appsettings.json

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information"
    }
  },
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=MyDb;"
  },
  "AppSettings": {
    "ApiKey": "your-key",
    "MaxItems": 100
  }
}
```

#### Reading Configuration

```csharp
// Direct access
var apiKey = builder.Configuration["AppSettings:ApiKey"];
var maxItems = builder.Configuration.GetValue<int>("AppSettings:MaxItems");

// Section
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

// Bind to object
var appSettings = builder.Configuration.GetSection("AppSettings").Get<AppSettings>();
```

#### Environment-Specific Settings

```csharp
// appsettings.Development.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=DevDb;"
  }
}

// appsettings.Production.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=prod-server;Database=ProdDb;"
  }
}
```

#### User Secrets (Development)

```bash
dotnet user-secrets init
dotnet user-secrets set "ApiKey" "secret-key"
```

#### Environment Variables

```bash
# Windows
set AppSettings__ApiKey=your-key

# Linux/Mac
export AppSettings__ApiKey=your-key
```

```csharp
var apiKey = builder.Configuration["AppSettings:ApiKey"];
// Reads from environment variable AppSettings__ApiKey
```

#### Command Line Arguments

```bash
dotnet run --AppSettings:ApiKey=your-key
```

#### Azure Key Vault

```csharp
builder.Configuration.AddAzureKeyVault(
    new Uri($"https://{keyVaultName}.vault.azure.net/"),
    new DefaultAzureCredential());
```

#### Custom Configuration Provider

```csharp
public class CustomConfigurationProvider : ConfigurationProvider {
    public override void Load() {
        Data = new Dictionary<string, string> {
            { "CustomKey", "CustomValue" }
        };
    }
}

builder.Configuration.Add(new CustomConfigurationSource());
```

#### Reload on Change

```csharp
builder.Configuration.AddJsonFile("appsettings.json", 
    optional: false, 
    reloadOnChange: true);
```

#### Accessing in Middleware

```csharp
app.Use(async (context, next) => {
    var config = context.RequestServices.GetRequiredService<IConfiguration>();
    var apiKey = config["AppSettings:ApiKey"];
    await next();
});
```

#### Best Practices

- Use User Secrets for development
- Use Environment Variables for production
- Never commit secrets to source control
- Use Azure Key Vault for sensitive data
- Validate configuration at startup
- Use strongly-typed options (Options Pattern)

**[⬆ Back to Top](#table-of-contents)**

---

### Minimal APIs

Simplified API creation syntax introduced in .NET 6.

#### Basic Example

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/", () => "Hello World!");
app.MapGet("/products", () => new[] { "Product1", "Product2" });

app.Run();
```

#### HTTP Methods

```csharp
app.MapGet("/products", () => "GET");
app.MapPost("/products", () => "POST");
app.MapPut("/products/{id}", (int id) => $"PUT {id}");
app.MapDelete("/products/{id}", (int id) => $"DELETE {id}");
app.MapPatch("/products/{id}", (int id) => $"PATCH {id}");
```

#### Route Parameters

```csharp
app.MapGet("/products/{id}", (int id) => $"Product {id}");
app.MapGet("/users/{name}", (string name) => $"Hello {name}");
app.MapGet("/items/{id:int}", (int id) => id);
```

#### Query Parameters

```csharp
app.MapGet("/search", (string? query, int page = 1) => 
    $"Query: {query}, Page: {page}");

// Usage: /search?query=test&page=2
```

#### Request Body

```csharp
app.MapPost("/products", (Product product) => {
    // product is automatically deserialized from JSON
    return Results.Created($"/products/{product.Id}", product);
});
```

#### Dependency Injection

```csharp
app.MapGet("/products", (IProductService service) => 
    service.GetAll());
```

#### Async Operations

```csharp
app.MapGet("/products", async (IProductService service) => 
    await service.GetAllAsync());
```

#### Status Codes

```csharp
app.MapGet("/products/{id}", (int id, IProductService service) => {
    var product = service.GetById(id);
    return product is not null 
        ? Results.Ok(product) 
        : Results.NotFound();
});

// Other status codes
Results.Ok(data);
Results.Created(uri, data);
Results.NoContent();
Results.BadRequest();
Results.NotFound();
Results.Unauthorized();
Results.Forbid();
Results.Problem();
```

#### Filters

```csharp
app.MapGet("/products", async (IProductService service) => 
    await service.GetAllAsync())
    .RequireAuthorization()
    .WithName("GetProducts")
    .WithTags("Products")
    .Produces<Product[]>(200);
```

#### Route Groups

```csharp
var productsGroup = app.MapGroup("/api/products")
    .RequireAuthorization()
    .WithTags("Products");

productsGroup.MapGet("/", async (IProductService service) => 
    await service.GetAllAsync());
    
productsGroup.MapGet("/{id}", async (int id, IProductService service) => 
    await service.GetByIdAsync(id));
    
productsGroup.MapPost("/", async (Product product, IProductService service) => 
    await service.CreateAsync(product));
```

#### OpenAPI/Swagger

```csharp
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

app.UseSwagger();
app.UseSwaggerUI();

app.MapGet("/products", () => new[] { "Product1" })
    .WithName("GetProducts")
    .WithOpenApi();
```

#### Validation

```csharp
app.MapPost("/products", (Product product) => {
    if (string.IsNullOrEmpty(product.Name))
        return Results.BadRequest("Name is required");
    
    return Results.Ok(product);
});
```

#### Minimal API vs Controllers

**Minimal APIs:**
- Less boilerplate
- Simpler syntax
- Good for microservices
- Lambda-based

**Controllers:**
- More structured
- Better for complex APIs
- Built-in features (model binding, filters)
- Class-based

**[⬆ Back to Top](#table-of-contents)**
