# .NET Interview Prep (C#, ASP.NET Core)

Welcome to the .NET Interview Questions repository. This guide covers C#, OOP in C#, ASP.NET Core, EF Core, and LINQ, with deeper Q&A tracks in each folder.

## Table of Contents

### 1. C# Language
- 1.1 [Value types vs reference types](#11-value-types-vs-reference-types)
- 1.2 [class vs struct vs record](#12-class-vs-struct-vs-record)
- 1.3 [Boxing and unboxing](#13-boxing-and-unboxing)
- 1.4 [const vs readonly](#14-const-vs-readonly)
- 1.5 [ref, out, and in](#15-ref-out-and-in)

### 2. OOP in C#
- 2.1 [Abstract class vs interface](#21-abstract-class-vs-interface)
- 2.2 [Overloading vs overriding](#22-overloading-vs-overriding)
- 2.3 [== vs Equals](#23--vs-equals)
- 2.4 [string vs StringBuilder](#24-string-vs-stringbuilder)

### 3. Advanced C#
- 3.1 [Generics](#31-generics)
- 3.2 [LINQ execution](#32-linq-execution)
- 3.3 [async/await](#33-asyncawait)
- 3.4 [IEnumerable vs IQueryable vs List](#34-ienumerable-vs-iqueryable-vs-list)

### 4. ASP.NET Core
- 4.1 [Request pipeline and middleware](#41-request-pipeline-and-middleware)
- 4.2 [Dependency injection lifetimes](#42-dependency-injection-lifetimes)
- 4.3 [Filters vs middleware](#43-filters-vs-middleware)
- 4.4 [Authentication and authorization](#44-authentication-and-authorization)

### 5. EF Core
- 5.1 [DbContext role](#51-dbcontext-role)
- 5.2 [Tracking vs no-tracking](#52-tracking-vs-no-tracking)
- 5.3 [Lazy, eager, and explicit loading](#53-lazy-eager-and-explicit-loading)
- 5.4 [What is the N+1 problem?](#54-what-is-the-n1-problem)

### 6. Study Tracks in This Repo
- 6.1 [Topic index](#61-topic-index)

---

## 1. C# Language

### 1.1 Value types vs reference types
- Value types store data directly and copy by value. Examples: `int`, `struct`.
- Reference types store a reference to heap data. Examples: `class`, `string`, arrays.

### 1.2 class vs struct vs record
- **class**: reference type, inheritance.
- **struct**: value type, best for small immutable data.
- **record**: value-based equality, concise immutable models.

### 1.3 Boxing and unboxing
- Boxing wraps a value type as `object`. Unboxing extracts it.
- Both allocate or copy and should be avoided in hot paths.

### 1.4 const vs readonly
- `const` is compile-time and implicitly static.
- `readonly` is assigned in declaration or constructor and can be instance-level.

### 1.5 ref, out, and in
- `ref`: pass by reference, must be assigned before the call.
- `out`: pass by reference, must be assigned by the callee.
- `in`: readonly pass by reference, useful for large structs.

[Back to Top](#table-of-contents)

---

## 2. OOP in C#

### 2.1 Abstract class vs interface
- Abstract class can hold state and shared implementation.
- Interface defines a contract. A class can implement many interfaces.

### 2.2 Overloading vs overriding
- Overloading: same name, different signature, compile time.
- Overriding: `virtual`/`override`, runtime polymorphism.

### 2.3 == vs Equals
- `==` can be overloaded. For reference types it defaults to reference equality unless overloaded.
- `Equals` is the virtual equality method and should stay consistent with `GetHashCode`.

### 2.4 string vs StringBuilder
- `string` is immutable. Repeated concatenation allocates.
- `StringBuilder` mutates a buffer and is better for loops.

[Back to Top](#table-of-contents)

---

## 3. Advanced C#

### 3.1 Generics
- Type-safe reusable code without boxing.
- Constraints (`where T : class`, `new()`, interface) restrict allowed type arguments.

### 3.2 LINQ execution
- Deferred execution: the query runs when enumerated.
- Immediate operators: `ToList`, `Count`, `First`. Watch multiple enumeration.

### 3.3 async/await
- Frees the thread during I/O waits.
- Avoid `.Result` and `.Wait()` on ASP.NET request threads. Use `ConfigureAwait` appropriately in libraries.

### 3.4 IEnumerable vs IQueryable vs List
- `IEnumerable`: in-memory iteration.
- `IQueryable`: expression tree that a provider can translate to SQL.
- `List`: materialized, indexable collection.

[Back to Top](#table-of-contents)

---

## 4. ASP.NET Core

### 4.1 Request pipeline and middleware
- Middleware components form a chain. Each can run logic, call `next`, or short-circuit.
- Order matters: exception handling, HTTPS, routing, auth, endpoints.

### 4.2 Dependency injection lifetimes
- **Singleton**: one instance for the app.
- **Scoped**: one instance per request.
- **Transient**: new instance every resolve.
- A singleton must not capture a scoped service.

### 4.3 Filters vs middleware
- Middleware sees every request.
- Filters run in the MVC/API action pipeline and know about actions, models, and results.

### 4.4 Authentication and authorization
- Authentication identifies the caller, often with JWT or cookies.
- Authorization decides whether that identity may perform the action, via roles, policies, or claims.

[Back to Top](#table-of-contents)

---

## 5. EF Core

### 5.1 DbContext role
- Unit of work and session with the database.
- Tracks entities, translates LINQ, and saves changes in a transaction.

### 5.2 Tracking vs no-tracking
- Tracking is required for updates.
- `AsNoTracking` is cheaper for read-only queries.

### 5.3 Lazy, eager, and explicit loading
- **Eager**: `Include` loads related data up front.
- **Lazy**: loads on navigation access and can cause extra queries.
- **Explicit**: load related data on demand with `Entry().Collection().Load()`.

### 5.4 What is the N+1 problem?
- One query loads parents, then one extra query per parent loads children.
- Fix with `Include`, projection, or a joined query.

[Back to Top](#table-of-contents)

---

## 6. Study Tracks in This Repo

### 6.1 Topic index
- [C# & OOPS Concepts](./C%23%20%26%20OOPS%20Concepts/README.md)
- [Advanced C# Features](./Advanced%20C%23%20Features/README.md)
- [ASP.NET Core Essentials](./ASP.NET%20Core%20Essentials/README.md)
- [Entity Framework Core & LINQ](./Entity%20Framework%20Core%20%26%20LINQ/README.md)

[Back to Top](#table-of-contents)

---

Personal Project by Abhinav Jha
