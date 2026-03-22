# Entity Framework Core & LINQ

### Table of Contents

| No. | Questions |
| --- | --------- |
| 1 | [Lazy Loading vs Eager Loading](#lazy-loading-vs-eager-loading) |
| 2 | [EF Core Migrations](#ef-core-migrations) |
| 3 | [Code First vs DB First](#code-first-vs-db-first) |
| 4 | [What is EF Core - Pros & Cons](#what-is-ef-core---pros--cons) |
| 5 | [FirstOrDefault vs SingleOrDefault](#firstordefault-vs-singleordefault) |
| 6 | [Find() vs FirstOrDefault()](#find-vs-firstordefault) |
| 7 | [SaveChanges() vs SaveChangesAsync()](#savechanges-vs-savechangesasync) |
| 8 | [Navigation Properties](#navigation-properties) |
| 9 | [AsNoTracking() vs AsTracking()](#asnotracking-vs-astracking) |
| 10 | [Indexes in EF Core](#indexes-in-ef-core) |
| 11 | [Repository Pattern](#repository-pattern) |
| 12 | [Raw SQL Queries](#raw-sql-queries) |
| 13 | [Stored Procedures](#stored-procedures) |
| 14 | [Database Transactions](#database-transactions) |
| 15 | [Shadow Properties](#shadow-properties) |
| 16 | [Global Query Filters](#global-query-filters) |
| 17 | [Owned Entity Types](#owned-entity-types) |
| 18 | [Table Splitting](#table-splitting) |
| 19 | [Temporal Tables](#temporal-tables) |

---

### Lazy Loading vs Eager Loading

#### Lazy Loading

- Related data loaded on access
- Multiple database queries
- Can cause N+1 problem
- Use when: Related data rarely needed

#### Eager Loading

- Related data loaded with main query
- Single database query (with joins)
- Uses `.Include()` and `.ThenInclude()`
- Use when: Related data always needed

#### Example

```csharp
// Eager Loading
var orders = context.Orders
    .Include(o => o.Customer)
    .ThenInclude(c => c.Address)
    .ToList();

// Lazy Loading (requires configuration)
var order = context.Orders.First();
var customer = order.Customer; // Loads on access
```

**[⬆ Back to Top](#table-of-contents)**

---

### EF Core Migrations

Database schema version control and update mechanism.

#### Commands

```bash
# Create migration
dotnet ef migrations add InitialCreate

# Update database
dotnet ef database update

# Remove last migration
dotnet ef migrations remove

# Generate SQL script
dotnet ef migrations script
```

#### How it works

- Compares model with database
- Generates migration code
- Applies changes to database
- Maintains migration history

**[⬆ Back to Top](#table-of-contents)**

---

### Code First vs DB First

#### Code First

- Write C# classes first
- Generate database from code
- Full control over domain model
- Use migrations for schema changes
- Better for: New projects, domain-driven design

#### DB First

- Database exists first
- Generate C# classes from database
- Scaffold using `dotnet ef dbcontext scaffold`
- Use when: Legacy databases, database-first approach

**[⬆ Back to Top](#table-of-contents)**

---

### What is EF Core - Pros & Cons

**EF Core:** Object-Relational Mapper (ORM) for .NET

#### Pros

- Reduces boilerplate code
- LINQ support
- Change tracking
- Database provider agnostic
- Migrations support
- Cross-platform

#### Cons

- Performance overhead
- Complex queries can be inefficient
- Learning curve
- Generated SQL not always optimal
- Lazy loading pitfalls

**[⬆ Back to Top](#table-of-contents)**

---

### FirstOrDefault vs SingleOrDefault

#### FirstOrDefault

- Returns first element
- Returns null if empty
- Doesn't care if multiple exist
- Better performance

#### SingleOrDefault

- Returns the only element
- Returns null if empty
- Throws exception if multiple exist
- Validates uniqueness

#### When to use

```csharp
// Use FirstOrDefault when you want any match
var user = context.Users.FirstOrDefault(u => u.IsActive);

// Use SingleOrDefault when expecting exactly one or none
var user = context.Users.SingleOrDefault(u => u.Id == 123);
```

**[⬆ Back to Top](#table-of-contents)**

---

### Find() vs FirstOrDefault()

#### Find()

- Searches by primary key only
- Checks local cache first
- Then queries database
- Faster for PK lookups

#### FirstOrDefault()

- Searches by any condition
- Always queries database
- More flexible
- Returns first match

#### Example

```csharp
// Find by primary key
var user = context.Users.Find(123);

// Find by any property
var user = context.Users.FirstOrDefault(u => u.Email == "test@example.com");
```

**[⬆ Back to Top](#table-of-contents)**

---

### SaveChanges() vs SaveChangesAsync()

#### SaveChanges()

- Synchronous operation
- Blocks thread until complete
- Simple scenarios

#### SaveChangesAsync()

- Asynchronous operation
- Non-blocking
- Better performance
- Recommended for web applications
- Must use await

**[⬆ Back to Top](#table-of-contents)**

---

### Navigation Properties

Properties that navigate between related entities.

#### Types

- **Reference Navigation:** Single related entity
- **Collection Navigation:** Multiple related entities

#### Example

```csharp
public class Order {
    public int Id { get; set; }
    public int CustomerId { get; set; }
    
    // Navigation properties
    public Customer Customer { get; set; }  // Reference
    public ICollection<OrderItem> OrderItems { get; set; }  // Collection
}
```

**[⬆ Back to Top](#table-of-contents)**

---

### AsNoTracking() vs AsTracking()

#### AsNoTracking()

- Disables change tracking
- Read-only queries
- Better performance
- Cannot update entities
- Use for: Display data, reports

#### AsTracking()

- Default behavior
- Enables change tracking
- Can update entities
- More memory usage
- Use for: CRUD operations

**[⬆ Back to Top](#table-of-contents)**

---

### Indexes in EF Core

Indexes improve query performance by creating database indexes.

#### Example

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<User>()
        .HasIndex(u => u.Email)
        .IsUnique();
    
    // Composite index
    modelBuilder.Entity<Order>()
        .HasIndex(o => new { o.CustomerId, o.OrderDate });
}
```

**[⬆ Back to Top](#table-of-contents)**

---

### Repository Pattern

Design pattern that abstracts data access logic.

#### Benefits

- Separation of concerns
- Testability
- Centralized data logic
- Easier to switch data sources

#### Example

```csharp
public interface IRepository<T> {
    Task<T> GetByIdAsync(int id);
    Task<IEnumerable<T>> GetAllAsync();
    Task AddAsync(T entity);
    Task UpdateAsync(T entity);
    Task DeleteAsync(int id);
}

public class Repository<T> : IRepository<T> where T : class {
    private readonly DbContext _context;
    private readonly DbSet<T> _dbSet;
    
    public Repository(DbContext context) {
        _context = context;
        _dbSet = context.Set<T>();
    }
    // Implementation...
}
```

**[⬆ Back to Top](#table-of-contents)**

---

### Raw SQL Queries

Execute raw SQL queries in Entity Framework Core.

#### FromSqlRaw

Execute raw SQL SELECT statements.

```csharp
var users = context.Users
    .FromSqlRaw("SELECT * FROM Users WHERE Age > {0}", 18)
    .ToList();
```

#### FromSqlInterpolated

Safer alternative using string interpolation.

```csharp
int minAge = 18;
var users = context.Users
    .FromSqlInterpolated($"SELECT * FROM Users WHERE Age > {minAge}")
    .ToList();
```

#### Combining with LINQ

```csharp
var users = context.Users
    .FromSqlRaw("SELECT * FROM Users WHERE IsActive = 1")
    .Where(u => u.Age > 18)
    .OrderBy(u => u.Name)
    .ToList();
```

#### ExecuteSqlRaw

Execute non-query SQL (INSERT, UPDATE, DELETE).

```csharp
int rowsAffected = context.Database
    .ExecuteSqlRaw("UPDATE Users SET IsActive = 1 WHERE Age > {0}", 18);
```

#### ExecuteSqlInterpolated

```csharp
int minAge = 18;
int rowsAffected = context.Database
    .ExecuteSqlInterpolated($"UPDATE Users SET IsActive = 1 WHERE Age > {minAge}");
```

#### Stored Procedures (Simple)

```csharp
var users = context.Users
    .FromSqlRaw("EXEC GetActiveUsers")
    .ToList();
```

#### With Parameters

```csharp
var parameter = new SqlParameter("@age", 18);
var users = context.Users
    .FromSqlRaw("EXEC GetUsersByAge @age", parameter)
    .ToList();
```

#### SqlQuery (EF Core 7.0+)

For queries that don't return entity types.

```csharp
var results = context.Database
    .SqlQuery<UserStatistics>($"SELECT Name, COUNT(*) as Count FROM Users GROUP BY Name")
    .ToList();
```

#### Limitations

- SELECT must return all properties of entity
- Cannot use computed columns
- Table name in query must match entity mapping
- Limited LINQ composition

#### Best Practices

- Use parameterized queries to prevent SQL injection
- Prefer LINQ when possible
- Use FromSqlInterpolated over FromSqlRaw
- Only use raw SQL for complex queries not supported by LINQ

**[⬆ Back to Top](#table-of-contents)**

---

### Stored Procedures

Working with stored procedures in Entity Framework Core.

#### Calling Stored Procedures

##### Simple Call

```csharp
var users = context.Users
    .FromSqlRaw("EXEC GetAllUsers")
    .ToList();
```

##### With Parameters

```csharp
var ageParam = new SqlParameter("@MinAge", 18);
var users = context.Users
    .FromSqlRaw("EXEC GetUsersByAge @MinAge", ageParam)
    .ToList();
```

##### Output Parameters

```csharp
var countParam = new SqlParameter {
    ParameterName = "@Count",
    SqlDbType = SqlDbType.Int,
    Direction = ParameterDirection.Output
};

context.Database.ExecuteSqlRaw(
    "EXEC GetUserCount @Count OUTPUT", countParam);

int userCount = (int)countParam.Value;
```

#### Return Values

```csharp
var returnParam = new SqlParameter {
    ParameterName = "@ReturnValue",
    SqlDbType = SqlDbType.Int,
    Direction = ParameterDirection.ReturnValue
};

context.Database.ExecuteSqlRaw(
    "EXEC @ReturnValue = CheckUserExists @UserId", 
    returnParam, 
    new SqlParameter("@UserId", userId));

int returnValue = (int)returnParam.Value;
```

#### Non-Entity Results

```csharp
public class UserStatistics {
    public string Name { get; set; }
    public int Count { get; set; }
}

var stats = context.Database
    .SqlQuery<UserStatistics>($"EXEC GetUserStatistics")
    .ToList();
```

#### Multiple Result Sets

```csharp
using (var command = context.Database.GetDbConnection().CreateCommand()) {
    command.CommandText = "EXEC GetMultipleResults";
    context.Database.OpenConnection();
    
    using (var reader = command.ExecuteReader()) {
        var users = new List<User>();
        while (reader.Read()) {
            users.Add(new User {
                Id = reader.GetInt32(0),
                Name = reader.GetString(1)
            });
        }
        
        reader.NextResult();
        
        var orders = new List<Order>();
        while (reader.Read()) {
            orders.Add(new Order {
                Id = reader.GetInt32(0),
                Total = reader.GetDecimal(1)
            });
        }
    }
}
```

#### Mapping to DbContext

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<User>()
        .ToStoredProcedure("GetUsers");
}
```

#### Insert/Update/Delete Procedures (EF Core 7.0+)

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<User>()
        .InsertUsingStoredProcedure("sp_InsertUser", spBuilder => {
            spBuilder.HasParameter(u => u.Name);
            spBuilder.HasParameter(u => u.Email);
            spBuilder.HasResultColumn(u => u.Id);
        })
        .UpdateUsingStoredProcedure("sp_UpdateUser", spBuilder => {
            spBuilder.HasParameter(u => u.Id);
            spBuilder.HasParameter(u => u.Name);
            spBuilder.HasParameter(u => u.Email);
        })
        .DeleteUsingStoredProcedure("sp_DeleteUser", spBuilder => {
            spBuilder.HasParameter(u => u.Id);
        });
}
```

#### Best Practices

- Use parameterized queries
- Handle NULL values properly
- Close connections explicitly when using manual connections
- Consider performance vs maintainability
- Document stored procedure contracts

**[⬆ Back to Top](#table-of-contents)**

---

### Database Transactions

Managing transactions in Entity Framework Core.

#### Implicit Transactions

SaveChanges() automatically uses a transaction.

```csharp
// All changes in one transaction
context.Users.Add(new User { Name = "John" });
context.Orders.Add(new Order { Total = 100 });
context.SaveChanges(); // Both succeed or both fail
```

#### Explicit Transactions

##### Basic Transaction

```csharp
using (var transaction = context.Database.BeginTransaction()) {
    try {
        context.Users.Add(new User { Name = "John" });
        context.SaveChanges();
        
        context.Orders.Add(new Order { UserId = user.Id });
        context.SaveChanges();
        
        transaction.Commit();
    }
    catch {
        transaction.Rollback();
        throw;
    }
}
```

##### Using Statement (Recommended)

```csharp
using var transaction = context.Database.BeginTransaction();

context.Users.Add(new User { Name = "John" });
context.SaveChanges();

context.Orders.Add(new Order { UserId = user.Id });
context.SaveChanges();

transaction.Commit();
```

#### Async Transactions

```csharp
await using var transaction = await context.Database.BeginTransactionAsync();

context.Users.Add(new User { Name = "John" });
await context.SaveChangesAsync();

context.Orders.Add(new Order { UserId = user.Id });
await context.SaveChangesAsync();

await transaction.CommitAsync();
```

#### Multiple Contexts

```csharp
using var transaction = context1.Database.BeginTransaction();

context1.Users.Add(new User { Name = "John" });
context1.SaveChanges();

// Share transaction with another context
context2.Database.UseTransaction(transaction.GetDbTransaction());
context2.Orders.Add(new Order());
context2.SaveChanges();

transaction.Commit();
```

#### Savepoints

```csharp
using var transaction = context.Database.BeginTransaction();

context.Users.Add(new User { Name = "John" });
context.SaveChanges();

transaction.CreateSavepoint("BeforeOrders");

try {
    context.Orders.Add(new Order());
    context.SaveChanges();
}
catch {
    transaction.RollbackToSavepoint("BeforeOrders");
}

transaction.Commit();
```

#### Isolation Levels

```csharp
using var transaction = context.Database.BeginTransaction(
    IsolationLevel.ReadCommitted);

// Transaction operations
context.SaveChanges();

transaction.Commit();
```

##### Isolation Levels

- **ReadUncommitted** - Dirty reads allowed
- **ReadCommitted** - Default, no dirty reads
- **RepeatableRead** - No phantom reads
- **Serializable** - Highest isolation, lowest concurrency
- **Snapshot** - Uses versioning

#### ExecutionStrategy

Retry logic for transient failures.

```csharp
var strategy = context.Database.CreateExecutionStrategy();

strategy.Execute(() => {
    using var transaction = context.Database.BeginTransaction();
    
    context.Users.Add(new User());
    context.SaveChanges();
    
    context.Orders.Add(new Order());
    context.SaveChanges();
    
    transaction.Commit();
});
```

#### Ambient Transactions (TransactionScope)

```csharp
using (var scope = new TransactionScope()) {
    context.Users.Add(new User { Name = "John" });
    context.SaveChanges();
    
    // Other operations, even non-EF
    
    scope.Complete(); // Commit
}
```

#### Best Practices

- Keep transactions short
- Avoid user interaction during transactions
- Handle exceptions properly
- Use appropriate isolation level
- Consider performance impact
- Don't nest transactions unnecessarily

**[⬆ Back to Top](#table-of-contents)**

---

### Shadow Properties

Properties that exist in the EF model but not in the entity class.

#### Why Use Shadow Properties?

- Foreign keys without navigation properties
- Audit fields (CreatedDate, UpdatedDate)
- Row version / concurrency tokens
- Soft delete flags
- Keep entity classes clean

#### Creating Shadow Properties

##### Using Fluent API

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<User>()
        .Property<DateTime>("CreatedDate");
    
    modelBuilder.Entity<User>()
        .Property<DateTime>("UpdatedDate");
    
    modelBuilder.Entity<User>()
        .Property<bool>("IsDeleted");
}
```

#### Accessing Shadow Properties

##### Setting Values

```csharp
var user = new User { Name = "John" };
context.Entry(user).Property("CreatedDate").CurrentValue = DateTime.UtcNow;
context.Entry(user).Property("UpdatedDate").CurrentValue = DateTime.UtcNow;
context.Entry(user).Property("IsDeleted").CurrentValue = false;

context.SaveChanges();
```

##### Reading Values

```csharp
var user = context.Users.First();
var createdDate = context.Entry(user).Property("CreatedDate").CurrentValue;
var isDeleted = (bool)context.Entry(user).Property("IsDeleted").CurrentValue;
```

#### Querying Shadow Properties

##### Using EF.Property

```csharp
var users = context.Users
    .Where(u => EF.Property<bool>(u, "IsDeleted") == false)
    .ToList();

var recentUsers = context.Users
    .Where(u => EF.Property<DateTime>(u, "CreatedDate") > DateTime.UtcNow.AddDays(-7))
    .ToList();
```

##### Ordering

```csharp
var users = context.Users
    .OrderBy(u => EF.Property<DateTime>(u, "CreatedDate"))
    .ToList();
```

#### Auto-Setting Shadow Properties

##### Using SaveChanges Override

```csharp
public override int SaveChanges() {
    var entries = ChangeTracker.Entries()
        .Where(e => e.State == EntityState.Added || e.State == EntityState.Modified);
    
    foreach (var entry in entries) {
        entry.Property("UpdatedDate").CurrentValue = DateTime.UtcNow;
        
        if (entry.State == EntityState.Added) {
            entry.Property("CreatedDate").CurrentValue = DateTime.UtcNow;
        }
    }
    
    return base.SaveChanges();
}
```

#### Soft Delete with Shadow Properties

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<User>()
        .Property<bool>("IsDeleted");
    
    // Global query filter
    modelBuilder.Entity<User>()
        .HasQueryFilter(u => !EF.Property<bool>(u, "IsDeleted"));
}

// Soft delete implementation
public void SoftDelete(User user) {
    context.Entry(user).Property("IsDeleted").CurrentValue = true;
    context.SaveChanges();
}
```

#### Foreign Keys as Shadow Properties

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<Order>()
        .Property<int>("CustomerId");
    
    modelBuilder.Entity<Order>()
        .HasOne<Customer>()
        .WithMany()
        .HasForeignKey("CustomerId");
}
```

#### Indexing Shadow Properties

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<User>()
        .Property<DateTime>("CreatedDate");
    
    modelBuilder.Entity<User>()
        .HasIndex("CreatedDate");
}
```

#### Best Practices

- Use for infrastructure concerns (audit, soft delete)
- Don't overuse - consider if property should be explicit
- Document shadow properties well
- Use meaningful names
- Consider using base classes for common shadow properties

**[⬆ Back to Top](#table-of-contents)**

---

### Global Query Filters

Apply filters automatically to all queries for an entity type.

#### Purpose

- Soft delete (filter deleted records)
- Multi-tenancy (filter by tenant)
- Security (filter by user permissions)
- Active/inactive records

#### Basic Setup

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<User>()
        .HasQueryFilter(u => !u.IsDeleted);
}

// Now all queries automatically filter deleted users
var users = context.Users.ToList(); // Only active users
```

#### Multi-Tenancy Filter

```csharp
public class ApplicationDbContext : DbContext {
    public int CurrentTenantId { get; set; }
    
    protected override void OnModelCreating(ModelBuilder modelBuilder) {
        modelBuilder.Entity<Order>()
            .HasQueryFilter(o => o.TenantId == CurrentTenantId);
    }
}

// Usage
context.CurrentTenantId = 123;
var orders = context.Orders.ToList(); // Only orders for tenant 123
```

#### Multiple Filters

Only one filter per entity, but can combine conditions.

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<User>()
        .HasQueryFilter(u => !u.IsDeleted && u.IsActive);
}
```

#### Complex Filters

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<Order>()
        .HasQueryFilter(o => 
            o.TenantId == CurrentTenantId && 
            !o.IsDeleted && 
            (o.Status == OrderStatus.Active || o.Status == OrderStatus.Pending));
}
```

#### Ignoring Filters

##### Ignore for Specific Query

```csharp
// Include deleted users
var allUsers = context.Users
    .IgnoreQueryFilters()
    .ToList();
```

##### Ignore in Related Entities

```csharp
var orders = context.Orders
    .Include(o => o.User)
    .IgnoreQueryFilters() // Ignores filters on both Orders and Users
    .ToList();
```

#### Filters with Navigation Properties

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<Order>()
        .HasQueryFilter(o => !o.IsDeleted);
    
    modelBuilder.Entity<User>()
        .HasQueryFilter(u => !u.IsDeleted);
}

// Both filters applied automatically
var orders = context.Orders
    .Include(o => o.User) // User filter also applied
    .ToList();
```

#### Dynamic Filters

```csharp
public class ApplicationDbContext : DbContext {
    public bool IncludeDeletedRecords { get; set; }
    
    protected override void OnModelCreating(ModelBuilder modelBuilder) {
        modelBuilder.Entity<User>()
            .HasQueryFilter(u => IncludeDeletedRecords || !u.IsDeleted);
    }
}

// Usage
context.IncludeDeletedRecords = true;
var allUsers = context.Users.ToList();

context.IncludeDeletedRecords = false;
var activeUsers = context.Users.ToList();
```

#### Soft Delete Pattern

```csharp
// Entity
public class BaseEntity {
    public bool IsDeleted { get; set; }
    public DateTime? DeletedDate { get; set; }
}

public class User : BaseEntity {
    public int Id { get; set; }
    public string Name { get; set; }
}

// DbContext
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    foreach (var entityType in modelBuilder.Model.GetEntityTypes()) {
        if (typeof(BaseEntity).IsAssignableFrom(entityType.ClrType)) {
            modelBuilder.Entity(entityType.ClrType)
                .HasQueryFilter(GetSoftDeleteFilter(entityType.ClrType));
        }
    }
}

private LambdaExpression GetSoftDeleteFilter(Type entityType) {
    var parameter = Expression.Parameter(entityType, "e");
    var property = Expression.Property(parameter, "IsDeleted");
    var condition = Expression.Equal(property, Expression.Constant(false));
    return Expression.Lambda(condition, parameter);
}
```

#### Best Practices

- Use for cross-cutting concerns
- Document filters clearly
- Test with and without filters
- Be careful with navigation properties
- Consider performance impact
- Don't use for business logic filters

**[⬆ Back to Top](#table-of-contents)**

---

### Owned Entity Types

Entity types that can only exist as part of another entity.

#### Purpose

- Value objects in DDD
- Address, Money, DateRange types
- Complex types without identity
- Always loaded with owner

#### Basic Configuration

```csharp
public class Order {
    public int Id { get; set; }
    public Address ShippingAddress { get; set; }
}

public class Address {
    public string Street { get; set; }
    public string City { get; set; }
    public string ZipCode { get; set; }
}

protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<Order>()
        .OwnsOne(o => o.ShippingAddress);
}
```

#### Data Annotation

```csharp
public class Order {
    public int Id { get; set; }
    
    [Owned]
    public Address ShippingAddress { get; set; }
}
```

#### Multiple Owned Types

```csharp
public class Order {
    public int Id { get; set; }
    public Address ShippingAddress { get; set; }
    public Address BillingAddress { get; set; }
}

protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<Order>()
        .OwnsOne(o => o.ShippingAddress);
    
    modelBuilder.Entity<Order>()
        .OwnsOne(o => o.BillingAddress);
}
```

#### Nested Owned Types

```csharp
public class Order {
    public int Id { get; set; }
    public Customer Customer { get; set; }
}

public class Customer {
    public string Name { get; set; }
    public Address Address { get; set; }
}

public class Address {
    public string Street { get; set; }
    public string City { get; set; }
}

protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<Order>()
        .OwnsOne(o => o.Customer, customer => {
            customer.OwnsOne(c => c.Address);
        });
}
```

#### Collection of Owned Types

```csharp
public class Order {
    public int Id { get; set; }
    public List<OrderItem> Items { get; set; }
}

public class OrderItem {
    public string ProductName { get; set; }
    public int Quantity { get; set; }
    public decimal Price { get; set; }
}

protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<Order>()
        .OwnsMany(o => o.Items);
}
```

#### Table Mapping

##### Same Table (Default)

```csharp
modelBuilder.Entity<Order>()
    .OwnsOne(o => o.ShippingAddress);

// Creates columns: ShippingAddress_Street, ShippingAddress_City, etc.
```

##### Separate Table

```csharp
modelBuilder.Entity<Order>()
    .OwnsOne(o => o.ShippingAddress, sa => {
        sa.ToTable("ShippingAddresses");
    });
```

#### Custom Column Names

```csharp
modelBuilder.Entity<Order>()
    .OwnsOne(o => o.ShippingAddress, sa => {
        sa.Property(a => a.Street).HasColumnName("Shipping_Street");
        sa.Property(a => a.City).HasColumnName("Shipping_City");
    });
```

#### Configuring Owned Type Globally

```csharp
modelBuilder.Owned<Address>();

// Now Address is always treated as owned
public class Order {
    public Address ShippingAddress { get; set; }
    public Address BillingAddress { get; set; }
}
```

#### Querying Owned Types

```csharp
// Automatically included
var orders = context.Orders.ToList();
// ShippingAddress is loaded

// Query by owned property
var orders = context.Orders
    .Where(o => o.ShippingAddress.City == "New York")
    .ToList();
```

#### Owned vs Regular Relationships

**Owned Types:**
- No identity (no primary key)
- Always loaded with owner
- Can't be shared between owners
- Deleted when owner deleted

**Regular Relationships:**
- Have their own identity
- Can be loaded separately
- Can be shared
- Independent lifecycle

#### Best Practices

- Use for value objects
- Keep owned types simple
- Avoid deep nesting
- Consider separate tables for collections
- Document ownership relationships

**[⬆ Back to Top](#table-of-contents)**

---

### Table Splitting

Map multiple entity types to a single database table.

#### Purpose

- Separate entity concerns while using same table
- Performance optimization
- Legacy database support
- Vertical partitioning of entities

#### Basic Configuration

```csharp
public class Order {
    public int Id { get; set; }
    public string CustomerName { get; set; }
    public DateTime OrderDate { get; set; }
    
    public OrderDetails Details { get; set; }
}

public class OrderDetails {
    public int Id { get; set; }
    public string Notes { get; set; }
    public string InternalComments { get; set; }
}

protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<Order>()
        .ToTable("Orders");
    
    modelBuilder.Entity<OrderDetails>()
        .ToTable("Orders");
    
    modelBuilder.Entity<Order>()
        .HasOne(o => o.Details)
        .WithOne()
        .HasForeignKey<OrderDetails>(d => d.Id);
}
```

#### Required vs Optional

##### Both Required

```csharp
modelBuilder.Entity<Order>()
    .HasOne(o => o.Details)
    .WithOne()
    .HasForeignKey<OrderDetails>(d => d.Id)
    .IsRequired();
```

##### Optional Dependent

```csharp
modelBuilder.Entity<Order>()
    .HasOne(o => o.Details)
    .WithOne()
    .HasForeignKey<OrderDetails>(d => d.Id)
    .IsRequired(false);
```

#### Querying Split Tables

```csharp
// Load both
var orders = context.Orders
    .Include(o => o.Details)
    .ToList();

// Load only Order
var orders = context.Orders.ToList();
// Details not loaded

// Query by Details property
var orders = context.Orders
    .Where(o => o.Details.Notes.Contains("urgent"))
    .ToList();
```

#### Complex Example

```csharp
public class Person {
    public int Id { get; set; }
    public string Name { get; set; }
    
    public PersonContactInfo ContactInfo { get; set; }
    public PersonAddress Address { get; set; }
}

public class PersonContactInfo {
    public int Id { get; set; }
    public string Email { get; set; }
    public string Phone { get; set; }
}

public class PersonAddress {
    public int Id { get; set; }
    public string Street { get; set; }
    public string City { get; set; }
    public string ZipCode { get; set; }
}

protected override void OnModelCreating(ModelBuilder modelBuilder) {
    // All use the same table
    modelBuilder.Entity<Person>().ToTable("People");
    modelBuilder.Entity<PersonContactInfo>().ToTable("People");
    modelBuilder.Entity<PersonAddress>().ToTable("People");
    
    // Configure relationships
    modelBuilder.Entity<Person>()
        .HasOne(p => p.ContactInfo)
        .WithOne()
        .HasForeignKey<PersonContactInfo>(c => c.Id);
    
    modelBuilder.Entity<Person>()
        .HasOne(p => p.Address)
        .WithOne()
        .HasForeignKey<PersonAddress>(a => a.Id);
}
```

#### Owned Types Alternative

Table splitting is similar to owned types:

```csharp
// Using owned types (often simpler)
modelBuilder.Entity<Order>()
    .OwnsOne(o => o.Details);
```

#### Use Cases

- Separation of concerns
- Loading optimization (load parts on demand)
- Security (separate sensitive data)
- Legacy database compatibility

#### Table Splitting vs Owned Types

**Table Splitting:**
- Explicit entity types
- Can query separately
- More control
- More complex configuration

**Owned Types:**
- Simpler configuration
- Always loaded together
- No separate DbSet
- Better for value objects

#### Best Practices

- Use sparingly
- Consider owned types first
- Document relationships clearly
- Be careful with required/optional
- Consider performance implications

**[⬆ Back to Top](#table-of-contents)**

---

### Temporal Tables

Track historical data changes using SQL Server temporal tables.

#### What are Temporal Tables?

- System-versioned tables
- Automatic history tracking
- Query data as it was at any point in time
- Built-in audit trail

#### Setup (EF Core 6.0+)

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<User>()
        .ToTable("Users", b => b.IsTemporal());
}
```

#### Custom Configuration

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<User>()
        .ToTable("Users", b => b.IsTemporal(temporal => {
            temporal.UseHistoryTable("UsersHistory");
            temporal.HasPeriodStart("ValidFrom");
            temporal.HasPeriodEnd("ValidTo");
        }));
}
```

#### Querying Historical Data

##### As Of (Point in Time)

```csharp
var historicalUsers = context.Users
    .TemporalAsOf(new DateTime(2023, 1, 1))
    .ToList();
```

##### From To (Time Range)

```csharp
var users = context.Users
    .TemporalFromTo(
        new DateTime(2023, 1, 1),
        new DateTime(2023, 12, 31))
    .ToList();
```

##### Between (Excluding End)

```csharp
var users = context.Users
    .TemporalBetween(
        new DateTime(2023, 1, 1),
        new DateTime(2023, 12, 31))
    .ToList();
```

##### Contained In (Within Period)

```csharp
var users = context.Users
    .TemporalContainedIn(
        new DateTime(2023, 1, 1),
        new DateTime(2023, 12, 31))
    .ToList();
```

##### All History

```csharp
var allHistory = context.Users
    .TemporalAll()
    .ToList();
```

#### Accessing Period Columns

```csharp
var users = context.Users
    .TemporalAll()
    .Select(u => new {
        u.Id,
        u.Name,
        ValidFrom = EF.Property<DateTime>(u, "ValidFrom"),
        ValidTo = EF.Property<DateTime>(u, "ValidTo")
    })
    .ToList();
```

#### Tracking Changes Over Time

```csharp
var userHistory = context.Users
    .TemporalAll()
    .Where(u => u.Id == userId)
    .OrderBy(u => EF.Property<DateTime>(u, "ValidFrom"))
    .Select(u => new {
        u.Name,
        u.Email,
        ValidFrom = EF.Property<DateTime>(u, "ValidFrom"),
        ValidTo = EF.Property<DateTime>(u, "ValidTo")
    })
    .ToList();
```

#### Migrations

```csharp
// Migration will create both main and history table
public partial class AddTemporalTable : Migration {
    protected override void Up(MigrationBuilder migrationBuilder) {
        migrationBuilder.CreateTable(
            name: "Users",
            columns: table => new {
                Id = table.Column<int>(nullable: false),
                Name = table.Column<string>(nullable: true),
                ValidFrom = table.Column<DateTime>(nullable: false)
                    .Annotation("SqlServer:IsTemporal", true)
                    .Annotation("SqlServer:TemporalPeriodStartColumnName", "ValidFrom"),
                ValidTo = table.Column<DateTime>(nullable: false)
                    .Annotation("SqlServer:IsTemporal", true)
                    .Annotation("SqlServer:TemporalPeriodEndColumnName", "ValidTo")
            })
            .Annotation("SqlServer:IsTemporal", true)
            .Annotation("SqlServer:TemporalHistoryTableName", "UsersHistory");
    }
}
```

#### Excluding Properties from History

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<User>(b => {
        b.ToTable("Users", tb => tb.IsTemporal());
        b.Property(u => u.LastLoginDate).IsRowVersion(false);
    });
}
```

#### Disabling Temporal for Operations

```csharp
// Temporarily disable temporal
context.Database.ExecuteSqlRaw(
    "ALTER TABLE Users SET (SYSTEM_VERSIONING = OFF)");

// Perform operations

// Re-enable temporal
context.Database.ExecuteSqlRaw(
    "ALTER TABLE Users SET (SYSTEM_VERSIONING = ON)");
```

#### Use Cases

- Audit trail
- Point-in-time reporting
- Compliance requirements
- Data recovery
- Change tracking
- Historical analysis

#### Benefits

- Automatic tracking
- No application code changes
- Query past states easily
- Built into SQL Server
- Efficient storage

#### Limitations

- SQL Server 2016+ only
- Cannot disable for specific changes
- Additional storage required
- Query performance consideration
- Not suitable for high-frequency updates

#### Best Practices

- Use for audit requirements
- Consider storage implications
- Index appropriately
- Clean up old history periodically
- Document retention policies

**[⬆ Back to Top](#table-of-contents)**
