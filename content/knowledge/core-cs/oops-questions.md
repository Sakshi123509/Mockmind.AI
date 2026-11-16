---
category: CORE_CS
roleTag: GENERAL
topic: OOPS
---

## [OOPS] Classes and objects: What are classes and objects in object-oriented programming? (easy)
Question: What are classes and objects in object-oriented programming?

Expected answer: A class is a blueprint that defines the data and behavior its instances can have. An object is a particular instance of that class, with its own state. For example, a Student class can define fields such as name and methods such as enroll, while each student object has different values. Classes help organize related data and behavior, while objects represent entities used by the program.

Must mention:
- Class defines structure and behavior
- Object is an instance
- State and methods
- Instances can hold different state

Common mistakes:
- Calling a class and an object the same thing
- Assuming every class must represent a real-world noun

Follow-up questions:
- What is the difference between an instance variable and a class variable?
- Can a class have multiple objects?

Worked example: A Car class may define color and start(); two objects can represent a red car and a blue car.

Tags: classes, objects, oop


## [OOPS] Four pillars: Explain the four pillars of OOP. (easy)
Question: Explain the four pillars of OOP.

Expected answer: The four commonly taught pillars are encapsulation, abstraction, inheritance, and polymorphism. Encapsulation groups data with the operations on it and controls access to internal state. Abstraction exposes essential behavior while hiding implementation details. Inheritance allows a type to reuse or specialize another type, while polymorphism lets one interface represent different implementations. I use these ideas to manage complexity, but I avoid inheritance when composition is a better fit.

Must mention:
- Encapsulation
- Abstraction
- Inheritance
- Polymorphism
- Purpose and trade-offs

Common mistakes:
- Describing all four as code reuse
- Assuming inheritance is always preferable

Follow-up questions:
- How does abstraction differ from encapsulation?
- Give an example of runtime polymorphism.

Worked example: A Payment interface can expose pay(), while CardPayment and UpiPayment implement it differently.

Tags: oop, four-pillars, encapsulation


## [OOPS] Constructors and destructors: What are constructors and destructors? (medium)
Question: What are constructors and destructors?

Expected answer: A constructor initializes an object when it is created and can establish valid initial state. A destructor or finalization mechanism is used in some languages to perform cleanup, but its behavior differs by language. In C++, destructors run when an object's lifetime ends and are central to resource management through RAII. In Java and C#, deterministic cleanup is generally handled through constructs such as try-with-resources or using, rather than relying on garbage-collection timing. So I would explain the concept in the context of the language being used.

Must mention:
- Constructor initializes object
- Destructor/finalizer language differences
- C++ RAII
- Managed-language deterministic cleanup

Common mistakes:
- Assuming every language has identical destructor behavior
- Relying on garbage collection to close files or sockets

Follow-up questions:
- Can constructors be overloaded?
- What is RAII in C++?

Worked example: A C++ file-wrapper object's destructor can close its file handle when the object leaves scope.

Tags: constructors, destructors, resource-management


## [OOPS] Polymorphism: Differentiate compile-time and runtime polymorphism. (medium)
Question: Differentiate compile-time and runtime polymorphism.

Expected answer: Compile-time polymorphism is resolved by the compiler, commonly through function or operator overloading. Runtime polymorphism is selected while the program runs, typically through method overriding and dynamic dispatch. Runtime polymorphism lets code work with a base type while invoking the behavior of the actual derived object. The exact mechanisms differ across languages; for example, C++ uses virtual functions for dynamic dispatch. Both forms support flexible APIs, but they solve different problems.

Must mention:
- Overloading as compile-time example
- Overriding and dynamic dispatch
- Base reference to derived object
- Language-specific dispatch rules

Common mistakes:
- Calling overriding compile-time polymorphism
- Assuming every method call is dynamically dispatched

Follow-up questions:
- What is dynamic binding?
- How does a virtual method table support dispatch?

Worked example: A Shape reference pointing to a Circle can call Circle.draw() at runtime when draw is virtual/overridden.

Tags: polymorphism, compile-time, runtime


## [OOPS] Overloading and overriding: What is the difference between method overloading and method overriding? (medium)
Question: What is the difference between method overloading and method overriding?

Expected answer: Overloading means defining methods with the same name but different parameter lists in the same scope or type hierarchy. The compiler selects an overload based on the arguments and applicable type rules. Overriding means a subclass provides a new implementation of an inherited method while respecting the language's signature and access rules. Overridden behavior is selected through runtime dispatch where the language supports it. Return type alone is generally not enough to distinguish overloads.

Must mention:
- Different parameter lists for overloading
- Inherited method redefinition for overriding
- Compile-time selection vs runtime dispatch
- Signature and access constraints

Common mistakes:
- Saying changing only the return type overloads a method
- Confusing overriding with simply declaring a same-named unrelated method

Follow-up questions:
- Can static methods be overridden?
- What is covariant return type?

Worked example: print(int) and print(String) are overloads; a subclass redefining an inherited speak() method overrides it.

Tags: overloading, overriding, methods


## [OOPS] Abstract class and interface: When would you choose an abstract class over an interface? (medium)
Question: When would you choose an abstract class over an interface?

Expected answer: An abstract class is useful when related classes share state, constructors, or common implementation in addition to abstract operations. An interface is useful for defining a capability or contract that different classes can implement, often allowing a class to implement multiple interfaces. Modern languages may allow interfaces to contain default or static methods, so the distinction is not simply implementation versus no implementation. I choose based on shared state, type relationships, and flexibility rather than a fixed rule.

Must mention:
- Shared state and constructors in abstract class
- Contract/capability in interface
- Multiple interface implementation in many languages
- Language-specific default methods

Common mistakes:
- Claiming interfaces can never contain implementation
- Using abstract classes only to avoid defining contracts

Follow-up questions:
- Can a class implement multiple interfaces?
- What is the diamond problem with default methods?

Worked example: An abstract Vehicle class may share registration data; a Drivable interface can be implemented by cars and boats.

Tags: abstract-class, interface, oop


## [OOPS] Virtual functions: What is a virtual function and why is it useful? (medium)
Question: What is a virtual function and why is it useful?

Expected answer: In C++, a virtual function enables dynamic dispatch when called through a base-class pointer or reference. If a derived class overrides that function, the derived implementation is selected according to the object's runtime type. This allows code to depend on an abstraction rather than checking concrete types manually. A base class intended for polymorphic deletion should generally have a virtual destructor. Other languages provide similar runtime polymorphism through their own method-dispatch mechanisms.

Must mention:
- C++ virtual keyword
- Dynamic dispatch through base reference/pointer
- Derived implementation selected
- Virtual destructor for polymorphic deletion

Common mistakes:
- Assuming virtual means asynchronous
- Forgetting virtual destructor in polymorphic base class

Follow-up questions:
- What is a pure virtual function?
- What is an abstract class in C++?

Worked example: Base* p = new Derived(); p->draw() calls Derived::draw() when draw is virtual.

Tags: c-plus-plus, virtual-functions, dynamic-dispatch


## [OOPS] Diamond problem: What is the diamond problem in multiple inheritance? (hard)
Question: What is the diamond problem in multiple inheritance?

Expected answer: The diamond problem occurs when a class inherits from two classes that share a common base, creating ambiguity about which inherited member or base subobject should be used. Languages address it differently. C++ can use virtual inheritance to ensure a shared base subobject, while languages such as Java avoid multiple inheritance of classes and define conflict-resolution rules for interface defaults. The important point is to understand both the ambiguity and the language's resolution mechanism.

Must mention:
- Shared ancestor through two inheritance paths
- Ambiguous member or duplicated base state
- C++ virtual inheritance
- Language-specific alternatives

Common mistakes:
- Saying every language solves it the same way
- Confusing diamond inheritance with a circular dependency

Follow-up questions:
- How does virtual inheritance work in C++?
- How are conflicting interface default methods resolved?

Worked example: If B and C both inherit A and D inherits B and C, D may receive two A subobjects without virtual inheritance in C++.

Tags: diamond-problem, multiple-inheritance, oop


## [OOPS] Static members and access modifiers: What are static members and access modifiers? (medium)
Question: What are static members and access modifiers?

Expected answer: A static member belongs to the class or type rather than to an individual object. It is useful for shared constants, utility methods, or state that is intentionally common to all instances. Access modifiers control where a member can be accessed, with exact rules varying by language. Common levels include public, private, and protected, while some languages also provide package or internal visibility. I keep fields as restricted as practical and expose behavior through methods when invariants need protection.

Must mention:
- Class-level rather than instance-level
- Shared state trade-offs
- public/private/protected and language-specific scope
- Encapsulation and least exposure

Common mistakes:
- Assuming static means immutable
- Making all fields public for convenience

Follow-up questions:
- Can a static method directly access instance fields?
- How does protected access differ across languages?

Worked example: A static counter can track the number of created objects, while each object's name remains an instance field.

Tags: static, access-modifiers, encapsulation


## [OOPS] Composition vs inheritance: When is composition preferable to inheritance? (medium)
Question: When is composition preferable to inheritance?

Expected answer: Inheritance models an is-a relationship and allows a subtype to reuse or specialize base behavior. Composition models a has-a relationship by assembling an object from other objects. Composition is often more flexible because components can be replaced or combined without creating deep class hierarchies. I use inheritance when substitutability is valid and composition when behavior should be delegated or varied independently. The design should avoid inheritance that violates the expectations of the base type.

Must mention:
- Is-a versus has-a
- Reuse through delegation
- Flexibility and reduced coupling
- Substitutability

Common mistakes:
- Using inheritance only to reuse a few lines of code
- Building deep, fragile hierarchies

Follow-up questions:
- What is the Liskov Substitution Principle?
- How would you refactor a deep inheritance tree?

Worked example: A Car has an Engine, so it can contain an Engine object rather than inherit from Engine.

Tags: composition, inheritance, design


## [OOPS] SOLID principles: Explain the SOLID principles. (hard)
Question: Explain the SOLID principles.

Expected answer: SOLID is a set of design principles intended to make object-oriented systems easier to change. Single Responsibility says a module should have one reason to change; Open/Closed favors extension without repeatedly modifying stable code. Liskov Substitution requires subtypes to preserve the expectations of their base types. Interface Segregation favors small, focused interfaces, and Dependency Inversion says high-level policy should depend on abstractions rather than concrete details. These are guidelines, not rules to apply mechanically.

Must mention:
- SRP
- OCP
- LSP
- ISP
- DIP

Common mistakes:
- Treating SOLID as mandatory class-count rules
- Applying abstractions that add complexity without benefit

Follow-up questions:
- Give an example of an LSP violation.
- How does dependency injection support DIP?

Worked example: A report service can depend on a Storage interface, allowing file and cloud storage implementations to be substituted.

Tags: solid, design-principles, oop


## [OOPS] Design patterns: Explain Singleton, Factory, and Observer patterns. (medium)
Question: Explain Singleton, Factory, and Observer patterns.

Expected answer: Singleton controls access to one shared instance, though global shared state and testability are trade-offs. Factory centralizes object creation so callers do not need to know every concrete class. Observer defines a one-to-many notification relationship so subscribers are informed when a subject changes. I select a pattern when it simplifies a recurring design problem, not just to demonstrate pattern knowledge. Modern dependency-injection containers can sometimes replace hand-written singletons or factories.

Must mention:
- Singleton and shared-instance trade-off
- Factory encapsulates creation
- Observer subscription/notification
- Use patterns purposefully

Common mistakes:
- Using Singleton for every service
- Confusing Observer with polling

Follow-up questions:
- How can Singleton create testing problems?
- What is the difference between Factory Method and Abstract Factory?

Worked example: A news publisher notifies registered subscribers when a new article is published.

Tags: singleton, factory, observer, design-patterns


## [OOPS] Exception handling: What are good practices for exception handling in OOP? (medium)
Question: What are good practices for exception handling in OOP?

Expected answer: Exceptions represent failures or exceptional conditions that interrupt normal control flow. I catch an exception at a layer that can recover, add context, or translate it into a meaningful domain error. I avoid swallowing exceptions or catching overly broad types without a reason. Resources should be released reliably through RAII, finally blocks, or language-supported resource-management constructs. Exception messages and logs should help debugging without exposing secrets.

Must mention:
- Meaningful propagation or handling
- Specific exception types
- Avoid swallowing failures
- Reliable resource cleanup
- Safe diagnostics

Common mistakes:
- Empty catch blocks
- Using exceptions for ordinary expected branching

Follow-up questions:
- What is the difference between checked and unchecked exceptions?
- When should an exception be wrapped?

Worked example: If reading a file fails, a repository layer may add file context and propagate a domain-level data-access exception.

Tags: exceptions, error-handling, oop


## [OOPS] Deep and shallow copy: Differentiate shallow copy and deep copy. (medium)
Question: Differentiate shallow copy and deep copy.

Expected answer: A shallow copy creates a new outer object but keeps references to nested objects shared with the original. A deep copy recursively copies nested objects so the copy is more independent. This matters when an object contains mutable collections or child objects. The correct approach depends on ownership, performance, and whether shared references are intended. Some resources, such as sockets or file handles, should not be blindly deep-copied.

Must mention:
- New outer object in shallow copy
- Nested references remain shared
- Deep copy recursively duplicates nested data
- Ownership and resource limitations

Common mistakes:
- Assuming shallow copy duplicates all nested data
- Assuming deep copy is always safe or cheap

Follow-up questions:
- What is aliasing?
- How can immutable objects simplify copying?

Worked example: Copying a list of lists shallowly creates a new outer list, but changing an inner list is visible through both copies.

Tags: copying, deep-copy, shallow-copy

