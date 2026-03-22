# C# & OOPS Concepts

### Table of Contents

| No. | Questions |
| --- | --------- |
| 1 | [IEnumerable vs IQueryable vs List - When to Use Each](#ienumerable-vs-iqueryable-vs-list---when-to-use-each) |
| 2 | [Equals() vs ==](#equals-vs-) |
| 3 | [ref, out, and in Parameters](#ref-out-and-in-parameters) |
| 4 | [Value Types vs Reference Types](#value-types-vs-reference-types) |
| 5 | [Abstract Class vs Interface](#abstract-class-vs-interface) |
| 6 | [Class vs Structure](#class-vs-structure) |
| 7 | [Overloading vs Overriding](#overloading-vs-overriding) |
| 8 | [Static Class vs Singleton](#static-class-vs-singleton) |
| 9 | [Partial Classes - Why and When](#partial-classes---why-and-when) |
| 10 | [Extension Methods](#extension-methods) |
| 11 | [Boxing vs Unboxing](#boxing-vs-unboxing) |
| 12 | [const vs readonly](#const-vs-readonly) |
| 13 | [Managed vs Unmanaged Code](#managed-vs-unmanaged-code) |
| 14 | [Events vs Delegates](#events-vs-delegates) |
| 15 | [Interface Conflicts (Same Method Names)](#interface-conflicts-same-method-names) |
| 16 | [String vs StringBuilder](#string-vs-stringbuilder) |
| 17 | [Access Modifiers](#access-modifiers) |
| 18 | [throw vs throw ex](#throw-vs-throw-ex) |

---

### IEnumerable vs IQueryable vs List - When to Use Each

#### IEnumerable

- Used for in-memory collections
- Executes on client side
- Suitable for LINQ to Objects
- Best for: Already loaded data, small datasets
- Query execution happens in-memory

#### IQueryable

- Used for out-of-memory collections (databases)
- Executes on server side
- Suitable for LINQ to SQL/EF
- Best for: Database queries, large datasets
- Supports expression trees, query optimization
- Allows filtering before loading data

#### List

- Concrete implementation of IEnumerable
- Fixed type collection in memory
- Best for: Known dataset size, frequent access, indexing needed
- Provides methods like Add, Remove, Insert

**[⬆ Back to Top](#table-of-contents)**

---

### Equals() vs ==

#### == operator

- Checks reference equality for reference types (by default)
- Checks value equality for value types
- Can be overloaded
- Fast comparison

#### Equals() method

- Virtual method from Object class
- Can be overridden to define custom equality logic
- Checks value equality (when properly implemented)
- Safer for null checks (use obj?.Equals())
- More flexible for custom types

#### Example

```csharp
string a = "hello";
string b = "hello";
string c = new string("hello".ToCharArray());

a == b      // true (string overloads ==)
a == c      // true
a.Equals(c) // true
```

**[⬆ Back to Top](#table-of-contents)**

---

### ref, out, and in Parameters

#### ref

- Variable must be initialized before passing
- Can read and modify the value
- Two-way communication

#### out

- Variable need not be initialized before passing
- Must be assigned inside the method
- One-way communication (method to caller)

#### in

- Pass by reference but read-only
- Prevents modification inside method
- Performance benefit for large structs

#### Example

```csharp
void RefExample(ref int x) { x += 10; } // x must be initialized
void OutExample(out int x) { x = 10; }  // x need not be initialized
void InExample(in int x) { int y = x; } // x cannot be modified
```

**[⬆ Back to Top](#table-of-contents)**

---

### Value Types vs Reference Types

#### Value Types

- Stored on stack
- Contains actual data
- Examples: int, float, struct, enum
- Copied by value
- No garbage collection overhead
- Default value initialized

#### Reference Types

- Stored on heap
- Contains reference to data
- Examples: class, interface, delegate, string
- Copied by reference
- Managed by garbage collector
- Default value is null

**[⬆ Back to Top](#table-of-contents)**

---

### Abstract Class vs Interface

#### Abstract Class

- Can have implementation (methods with body)
- Can have fields and constructors
- Supports access modifiers
- Single inheritance only
- Use when: Classes share common implementation

#### Interface

- No implementation (until C# 8.0 default methods)
- Cannot have fields
- All members public by default
- Multiple inheritance supported
- Use when: Defining contracts, multiple inheritance needed

**[⬆ Back to Top](#table-of-contents)**

---

### Class vs Structure

#### Class

- Reference type (heap)
- Supports inheritance
- Can be null
- Better for large, complex objects
- Can have explicit parameterless constructor

#### Structure

- Value type (stack)
- No inheritance (only interfaces)
- Cannot be null (unless nullable)
- Better for small, simple data
- Always has default parameterless constructor

**[⬆ Back to Top](#table-of-contents)**

---

### Overloading vs Overriding

#### Overloading

- Compile-time polymorphism
- Same method name, different parameters
- Same class or derived class
- No virtual/override keywords needed

#### Overriding

- Runtime polymorphism
- Same method signature
- Base class has virtual/abstract method
- Derived class uses override keyword

#### Example

```csharp
// Overloading
void Print(int x) { }
void Print(string x) { }

// Overriding
class Base { public virtual void Show() { } }
class Derived : Base { public override void Show() { } }
```

**[⬆ Back to Top](#table-of-contents)**

---

### Static Class vs Singleton

#### Static Class

- Cannot be instantiated
- All members must be static
- Cannot implement interfaces
- Cannot have instance constructor
- Sealed by default
- Use when: Utility methods, no state needed

#### Singleton

- Can be instantiated (once)
- Can implement interfaces
- Can have instance members
- Lazy initialization possible
- Can be passed as parameter
- Use when: Controlled single instance with state

**[⬆ Back to Top](#table-of-contents)**

---

### Partial Classes - Why and When

#### Purpose

- Split class definition across multiple files
- Separate auto-generated code from manual code
- Team collaboration on same class

#### When to Use

- Large classes
- Generated code (EF models, designer files)
- Separation of concerns

#### Example

```csharp
// File1.cs
partial class Employee {
    public string Name { get; set; }
}

// File2.cs
partial class Employee {
    public void Display() { }
}
```

**[⬆ Back to Top](#table-of-contents)**

---

### Extension Methods

Extension methods allow adding methods to existing types without modifying them.

#### Rules

- Defined in static class
- Method must be static
- First parameter uses `this` keyword

#### Example

```csharp
public static class StringExtensions {
    public static bool IsValidEmail(this string str) {
        return str.Contains("@") && str.Contains(".");
    }
}

// Usage
string email = "test@example.com";
bool valid = email.IsValidEmail();
```

**[⬆ Back to Top](#table-of-contents)**

---

### Boxing vs Unboxing

#### Boxing

- Converting value type to reference type
- Allocates heap memory
- Performance overhead

#### Unboxing

- Converting reference type back to value type
- Requires explicit cast
- Can throw InvalidCastException

#### Example

```csharp
int num = 10;
object obj = num;        // Boxing
int num2 = (int)obj;     // Unboxing
```

**[⬆ Back to Top](#table-of-contents)**

---

### const vs readonly

#### const

- Compile-time constant
- Must be initialized at declaration
- Implicitly static
- Value types and strings only
- Better performance

#### readonly

- Runtime constant
- Can be initialized in constructor
- Can be instance or static
- Any type allowed
- More flexible

#### Example

```csharp
public const double PI = 3.14159;
public readonly DateTime CreatedDate = DateTime.Now;
```

**[⬆ Back to Top](#table-of-contents)**

---

### Managed vs Unmanaged Code

#### Managed Code

- Executed by CLR (Common Language Runtime)
- Automatic memory management (GC)
- Type safety, security
- Examples: C#, VB.NET code

#### Unmanaged Code

- Executed directly by OS
- Manual memory management
- No CLR features
- Examples: C, C++ code, Windows APIs

**[⬆ Back to Top](#table-of-contents)**

---

### Events vs Delegates

#### Delegate

- Type-safe function pointer
- Can be invoked by anyone
- Can be assigned
- Direct invocation

#### Event

- Special delegate with restrictions
- Can only be invoked by containing class
- Subscribe/unsubscribe only (+=, -=)
- Encapsulation and safety
- Built on delegates

#### Example

```csharp
// Delegate
public delegate void NotifyHandler();
public NotifyHandler OnNotify;

// Event
public event NotifyHandler OnNotify;
```

**[⬆ Back to Top](#table-of-contents)**

---

### Interface Conflicts (Same Method Names)

When implementing multiple interfaces with same method signature, use explicit interface implementation.

#### Example

```csharp
interface IA { void Print(); }
interface IB { void Print(); }

class Test : IA, IB {
    void IA.Print() { Console.WriteLine("IA"); }
    void IB.Print() { Console.WriteLine("IB"); }
}

// Usage
Test t = new Test();
((IA)t).Print();  // Calls IA.Print()
((IB)t).Print();  // Calls IB.Print()
```

**[⬆ Back to Top](#table-of-contents)**

---

### String vs StringBuilder

#### String

- Immutable (cannot be changed)
- Creates new object on modification
- Thread-safe
- Use when: Few modifications

#### StringBuilder

- Mutable (can be changed)
- Modifies same object
- Not thread-safe
- Better performance for multiple concatenations
- Use when: Many string operations

**[⬆ Back to Top](#table-of-contents)**

---

### Access Modifiers

- **public**: Accessible everywhere
- **private**: Accessible only within class
- **protected**: Accessible in class and derived classes
- **internal**: Accessible within same assembly
- **protected internal**: Protected OR internal
- **private protected**: Protected AND internal

**[⬆ Back to Top](#table-of-contents)**

---

### throw vs throw ex

#### throw

- Preserves original stack trace
- Better for debugging
- Recommended

#### throw ex

- Resets stack trace
- Loses original error location
- Not recommended

**[⬆ Back to Top](#table-of-contents)**
