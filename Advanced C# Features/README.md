# Advanced C# Features

### Table of Contents

| No. | Questions |
| --- | --------- |
| 1 | [Generics & Constraints](#generics--constraints) |
| 2 | [LINQ Deep Dive](#linq-deep-dive) |
| 3 | [Expression Trees](#expression-trees) |
| 4 | [Reflection & Attributes](#reflection--attributes) |
| 5 | [Records & Init-only Properties](#records--init-only-properties) |
| 6 | [Pattern Matching](#pattern-matching) |
| 7 | [Nullable Reference Types](#nullable-reference-types) |
| 8 | [Async/Await & Task Parallel Library](#asyncawait--task-parallel-library) |

---

### Generics & Constraints

Generics allow you to write type-safe code that works with multiple data types.

#### Benefits

- Type safety at compile time
- Code reusability
- Better performance (no boxing/unboxing)
- Eliminates casting

#### Generic Constraints

- **where T : struct** - Value type constraint
- **where T : class** - Reference type constraint
- **where T : new()** - Must have parameterless constructor
- **where T : BaseClass** - Must inherit from BaseClass
- **where T : IInterface** - Must implement IInterface
- **where T : U** - T must derive from U

#### Example

```csharp
public class Repository<T> where T : class, new() {
    public T Create() {
        return new T();
    }
}

public class GenericList<T> where T : IComparable<T> {
    public T FindMax(T a, T b) {
        return a.CompareTo(b) > 0 ? a : b;
    }
}
```

**[⬆ Back to Top](#table-of-contents)**

---

### LINQ Deep Dive

Language Integrated Query - powerful querying capabilities directly in C#.

#### LINQ Methods

##### Filtering
- **Where** - Filters elements
- **OfType** - Filters by type

##### Projection
- **Select** - Projects each element
- **SelectMany** - Flattens nested collections

##### Ordering
- **OrderBy** / **OrderByDescending**
- **ThenBy** / **ThenByDescending**

##### Grouping
- **GroupBy** - Groups elements by key
- **ToLookup** - Creates lookup dictionary

##### Aggregation
- **Count** / **Sum** / **Average** / **Min** / **Max**
- **Aggregate** - Custom aggregation

##### Set Operations
- **Distinct** - Remove duplicates
- **Union** / **Intersect** / **Except**

##### Element Operations
- **First** / **FirstOrDefault**
- **Single** / **SingleOrDefault**
- **Last** / **LastOrDefault**
- **ElementAt** / **ElementAtOrDefault**

##### Quantifiers
- **Any** - At least one matches
- **All** - All match
- **Contains** - Collection contains element

#### Example

```csharp
var result = students
    .Where(s => s.Age > 18)
    .OrderBy(s => s.Name)
    .GroupBy(s => s.Department)
    .Select(g => new {
        Department = g.Key,
        Count = g.Count(),
        AverageAge = g.Average(s => s.Age)
    });
```

#### Query Syntax vs Method Syntax

```csharp
// Query syntax
var query1 = from s in students
             where s.Age > 18
             select s.Name;

// Method syntax
var query2 = students
    .Where(s => s.Age > 18)
    .Select(s => s.Name);
```

**[⬆ Back to Top](#table-of-contents)**

---

### Expression Trees

Expression trees represent code as data structures (tree form).

#### Purpose

- LINQ providers (EF Core, LINQ to SQL)
- Dynamic query generation
- Code analysis
- Runtime code modification

#### Creating Expression Trees

```csharp
// Lambda expression
Expression<Func<int, bool>> expr = x => x > 5;

// Manually building
ParameterExpression param = Expression.Parameter(typeof(int), "x");
ConstantExpression constant = Expression.Constant(5);
BinaryExpression comparison = Expression.GreaterThan(param, constant);
Expression<Func<int, bool>> lambda = Expression.Lambda<Func<int, bool>>(comparison, param);
```

#### Compiling and Executing

```csharp
Expression<Func<int, int>> expr = x => x * 2;
Func<int, int> compiled = expr.Compile();
int result = compiled(5); // 10
```

#### Use Cases

- Building dynamic queries
- ORM query translation
- Expression visitors for manipulation
- Code generation at runtime

**[⬆ Back to Top](#table-of-contents)**

---

### Reflection & Attributes

Reflection allows inspecting and manipulating types, methods, and properties at runtime.

#### Reflection

##### Getting Type Information

```csharp
Type type = typeof(MyClass);
// or
Type type = obj.GetType();

// Get properties
PropertyInfo[] properties = type.GetProperties();

// Get methods
MethodInfo[] methods = type.GetMethods();

// Get attributes
var attrs = type.GetCustomAttributes(typeof(MyAttribute), false);
```

##### Creating Instances

```csharp
// Create instance
object obj = Activator.CreateInstance(type);

// Invoke method
MethodInfo method = type.GetMethod("MyMethod");
method.Invoke(obj, new object[] { param1, param2 });

// Set property
PropertyInfo prop = type.GetProperty("Name");
prop.SetValue(obj, "John");
```

#### Attributes

##### Built-in Attributes

- **[Obsolete]** - Mark as deprecated
- **[Serializable]** - Enable serialization
- **[DllImport]** - Import unmanaged code
- **[Conditional]** - Conditional compilation

##### Custom Attributes

```csharp
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public class MyCustomAttribute : Attribute {
    public string Description { get; set; }
    
    public MyCustomAttribute(string description) {
        Description = description;
    }
}

// Usage
[MyCustom("This is a test class")]
public class TestClass {
    [MyCustom("This is a test method")]
    public void TestMethod() { }
}
```

#### Use Cases

- Dependency injection containers
- Serialization/deserialization
- ORM mapping
- Plugin architectures
- Unit testing frameworks

**[⬆ Back to Top](#table-of-contents)**

---

### Records & Init-only Properties

Modern C# features for immutable data structures.

#### Records (C# 9.0+)

Reference types with value-based equality.

##### Record Declaration

```csharp
// Positional record
public record Person(string FirstName, string LastName, int Age);

// Traditional property syntax
public record Person {
    public string FirstName { get; init; }
    public string LastName { get; init; }
    public int Age { get; init; }
}
```

##### Benefits

- Immutable by default
- Value-based equality
- Built-in ToString()
- Deconstruction support
- with-expressions for non-destructive mutation

##### with-expression

```csharp
var person1 = new Person("John", "Doe", 30);
var person2 = person1 with { Age = 31 };
// person1 unchanged, person2 is new instance with Age = 31
```

#### Init-only Properties (C# 9.0+)

Properties that can only be set during object initialization.

```csharp
public class Person {
    public string Name { get; init; }
    public int Age { get; init; }
}

// Valid
var person = new Person { Name = "John", Age = 30 };

// Invalid - compile error
person.Name = "Jane";
```

#### Record Structs (C# 10.0+)

```csharp
public record struct Point(int X, int Y);
```

#### Comparison

##### Record vs Class
- Records: Value equality, immutable by default, concise syntax
- Classes: Reference equality, mutable by default, traditional OOP

##### Init vs Set
- Init: Only during initialization
- Set: Anytime after creation

**[⬆ Back to Top](#table-of-contents)**

---

### Pattern Matching

Powerful feature for testing values against patterns.

#### Type Patterns

```csharp
if (obj is string s) {
    Console.WriteLine(s.Length);
}
```

#### Switch Expression (C# 8.0+)

```csharp
var result = shape switch {
    Circle c => c.Radius * c.Radius * Math.PI,
    Rectangle r => r.Width * r.Height,
    Triangle t => 0.5 * t.Base * t.Height,
    _ => 0
};
```

#### Property Patterns

```csharp
var discount = customer switch {
    { Age: >= 65 } => 0.20m,
    { Age: < 18 } => 0.10m,
    { IsPremium: true } => 0.15m,
    _ => 0
};
```

#### Positional Patterns

```csharp
var point = (x: 10, y: 20);

var quadrant = point switch {
    (0, 0) => "Origin",
    (> 0, > 0) => "Quadrant 1",
    (< 0, > 0) => "Quadrant 2",
    (< 0, < 0) => "Quadrant 3",
    (> 0, < 0) => "Quadrant 4",
    _ => "On axis"
};
```

#### Relational Patterns (C# 9.0+)

```csharp
var category = temperature switch {
    < 0 => "Freezing",
    >= 0 and < 10 => "Cold",
    >= 10 and < 20 => "Cool",
    >= 20 and < 30 => "Warm",
    >= 30 => "Hot"
};
```

#### Logical Patterns

```csharp
var result = value switch {
    > 0 and < 10 => "Single digit positive",
    > 0 or < 0 => "Non-zero",
    not 0 => "Not zero",
    _ => "Zero"
};
```

#### List Patterns (C# 11.0+)

```csharp
var result = array switch {
    [] => "Empty",
    [1] => "Single element: 1",
    [1, 2] => "Two elements",
    [1, ..] => "Starts with 1",
    [.., 9] => "Ends with 9",
    _ => "Other"
};
```

**[⬆ Back to Top](#table-of-contents)**

---

### Nullable Reference Types

Feature to help eliminate null reference exceptions (C# 8.0+).

#### Enabling Nullable Context

```csharp
// In .csproj
<Nullable>enable</Nullable>

// Or in code
#nullable enable
```

#### Non-nullable vs Nullable

```csharp
// Non-nullable (default)
string name = "John"; // Must have value
name = null; // Warning!

// Nullable
string? nullableName = null; // OK
```

#### Null-forgiving Operator

```csharp
string? name = GetName();
int length = name!.Length; // ! tells compiler it won't be null
```

#### Null-conditional Operators

```csharp
// ?. null-conditional operator
int? length = name?.Length;

// ?? null-coalescing operator
string displayName = name ?? "Unknown";

// ??= null-coalescing assignment
name ??= "Default";
```

#### Nullable Attributes

```csharp
public void ProcessName([NotNull] string? name) {
    // name won't be null after this method
}

public bool TryGetValue([NotNullWhen(true)] out string? value) {
    // value is not null when returns true
}
```

#### Benefits

- Fewer null reference exceptions
- Better API design
- Clear intent
- Compile-time null safety

#### Common Attributes

- **[NotNull]** - Won't be null on exit
- **[MaybeNull]** - May be null on exit
- **[NotNullWhen(bool)]** - Not null when returns specific value
- **[AllowNull]** - Allows null input
- **[DisallowNull]** - Disallows null input

**[⬆ Back to Top](#table-of-contents)**

---

### Async/Await & Task Parallel Library

Asynchronous programming for non-blocking operations.

#### Async/Await Basics

```csharp
public async Task<string> GetDataAsync() {
    await Task.Delay(1000);
    return "Data";
}

public async Task ProcessAsync() {
    string result = await GetDataAsync();
    Console.WriteLine(result);
}
```

#### Task vs Task<T>

- **Task** - Async operation with no return value
- **Task<T>** - Async operation returning type T

#### ConfigureAwait

```csharp
// Don't capture context (better performance for libraries)
await SomeMethodAsync().ConfigureAwait(false);

// Capture context (default, needed for UI apps)
await SomeMethodAsync().ConfigureAwait(true);
```

#### Task Parallel Library (TPL)

##### Parallel.For

```csharp
Parallel.For(0, 100, i => {
    ProcessItem(i);
});
```

##### Parallel.ForEach

```csharp
Parallel.ForEach(items, item => {
    ProcessItem(item);
});
```

##### Task.WhenAll

```csharp
var task1 = DownloadAsync("url1");
var task2 = DownloadAsync("url2");
var task3 = DownloadAsync("url3");

await Task.WhenAll(task1, task2, task3);
```

##### Task.WhenAny

```csharp
var completedTask = await Task.WhenAny(task1, task2, task3);
var result = await completedTask;
```

#### Cancellation

```csharp
public async Task ProcessAsync(CancellationToken cancellationToken) {
    for (int i = 0; i < 100; i++) {
        cancellationToken.ThrowIfCancellationRequested();
        await Task.Delay(100, cancellationToken);
    }
}

// Usage
var cts = new CancellationTokenSource();
var task = ProcessAsync(cts.Token);
cts.Cancel(); // Cancel the operation
```

#### Best Practices

- Always use async all the way (avoid sync over async)
- Use ConfigureAwait(false) in library code
- Don't use async void (except event handlers)
- Always await or return Task
- Use CancellationToken for long operations
- Avoid Task.Result and Task.Wait() (can cause deadlocks)

#### Common Mistakes

```csharp
// ❌ Bad - blocks thread
var result = task.Result;

// ✅ Good - non-blocking
var result = await task;

// ❌ Bad - async void
public async void ProcessAsync() { }

// ✅ Good - async Task
public async Task ProcessAsync() { }
```

**[⬆ Back to Top](#table-of-contents)**
