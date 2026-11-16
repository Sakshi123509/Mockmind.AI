---
category: ROLE
roleTag: JAVA
topic: JAVA interview
---

## [JAVA] OOP in Java: What are the four pillars of object-oriented programming? (easy)
Question: What are the four pillars of object-oriented programming?

Expected answer: The four commonly described pillars are encapsulation, abstraction, inheritance, and polymorphism. Encapsulation keeps data and the operations on that data together while controlling access. Abstraction exposes essential behavior and hides implementation details. Inheritance allows a class to reuse or specialize behavior from another class, while polymorphism lets the same interface or parent type represent different implementations. I use these ideas to make code easier to extend and maintain, without forcing inheritance where composition is simpler.

Must mention:
- Encapsulation
- Abstraction
- Inheritance
- Polymorphism
- Prefer composition when suitable

Common mistakes:
- Defining all four as code reuse
- Assuming inheritance is always better than composition

Follow-up questions:
- What is runtime polymorphism?
- How is abstraction different from encapsulation?

Tags: java, oops, fundamentals


## [JAVA] OOP in Java: What is the difference between an interface and an abstract class in Java? (medium)
Question: What is the difference between an interface and an abstract class in Java?

Expected answer: An interface defines a contract that classes can implement, and a class can implement multiple interfaces. An abstract class can hold instance state, constructors, and both abstract and concrete methods. A class can extend only one class, so an abstract class is useful when related classes share common state or implementation. Interfaces are useful for capabilities that can be shared across otherwise unrelated classes. Modern Java interfaces can also contain default and static methods.

Must mention:
- Multiple interface implementation
- Single class inheritance
- State and constructors in abstract classes
- Default and static interface methods

Common mistakes:
- Saying interfaces cannot contain method implementations
- Choosing an abstract class only to avoid writing interfaces

Follow-up questions:
- Can an interface have private methods?
- When would you choose composition over inheritance?

Tags: java, interface, abstract-class


## [JAVA] String and immutability: Why is String immutable in Java? (medium)
Question: Why is String immutable in Java?

Expected answer: A String object cannot be changed after it is created. Operations that appear to modify a string create a new String instead. Immutability supports safe sharing, predictable behavior, and use as a reliable key in hash-based collections. It also helps with security-sensitive values and string pooling. When I need frequent modifications, I use StringBuilder rather than repeatedly creating new strings.

Must mention:
- Cannot mutate existing String object
- Operations create new values
- Safe sharing and predictable hashing
- String pool
- StringBuilder for repeated changes

Common mistakes:
- Confusing reassignment of a variable with mutation of the object
- Claiming StringBuilder is immutable

Follow-up questions:
- What is the difference between StringBuilder and StringBuffer?
- Why is String useful as a HashMap key?

Tags: java, string, immutability


## [JAVA] Collections: How does HashMap work internally at a high level? (medium)
Question: How does HashMap work internally at a high level?

Expected answer: HashMap stores key-value entries in an internal array of buckets. It uses the key's hash code to help determine a bucket, and then uses equality checks to identify the correct key within that bucket. Collisions can be handled by storing multiple entries in a bucket, with implementation details that can include tree-based bins in modern Java. A good hashCode and equals implementation is important for correct behavior. HashMap allows one null key and is not designed for concurrent modification by multiple threads without coordination.

Must mention:
- Buckets and hashing
- hashCode and equals
- Collision handling
- Tree bins in modern implementations
- Not thread-safe

Common mistakes:
- Saying hash codes are guaranteed unique
- Overlooking the equals/hashCode contract

Follow-up questions:
- What happens if two keys have the same hash code?
- Why must equals and hashCode be consistent?

Tags: java, collections, hashmap


## [JAVA] Exceptions: What is the difference between checked and unchecked exceptions? (medium)
Question: What is the difference between checked and unchecked exceptions?

Expected answer: Checked exceptions are checked by the compiler, so a method must catch them or declare them with throws. Unchecked exceptions are subclasses of RuntimeException and do not have that compile-time requirement. Checked exceptions are often used for recoverable conditions that callers are expected to handle, while unchecked exceptions commonly indicate programming errors or invalid usage. The right choice depends on whether the caller can reasonably take corrective action. I avoid catching exceptions only to suppress them.

Must mention:
- Compiler enforcement for checked exceptions
- RuntimeException hierarchy for unchecked
- Caller recovery expectations
- Meaningful handling or propagation

Common mistakes:
- Claiming unchecked exceptions are never handled
- Using catch blocks that silently ignore failures

Follow-up questions:
- What is the difference between throw and throws?
- When would you create a custom exception?

Tags: java, exceptions, error-handling


## [JAVA] Generics: Why do we use generics in Java? (medium)
Question: Why do we use generics in Java?

Expected answer: Generics allow classes, interfaces, and methods to work with types while preserving compile-time type safety. For example, a List<String> communicates that the list is intended to contain strings, reducing the need for manual casts. The compiler catches many type mismatches before the program runs. Generics also make reusable APIs clearer. Java implements generics largely through type erasure, which affects what type information is available at runtime.

Must mention:
- Compile-time type safety
- Reusable typed classes and methods
- Fewer casts
- Type erasure

Common mistakes:
- Treating generics as runtime-specialized templates
- Using raw types unnecessarily

Follow-up questions:
- What is a bounded type parameter?
- Why can't you create new T() directly?

Tags: java, generics, type-safety


## [JAVA] Multithreading: What is the difference between synchronized and volatile? (medium)
Question: What is the difference between synchronized and volatile?

Expected answer: synchronized provides mutual exclusion around a critical section and also establishes visibility guarantees when threads acquire and release the same monitor. volatile ensures visibility and ordering for reads and writes of a variable, but it does not make compound operations such as increment atomic. I use synchronized when multiple steps must be protected as one operation. I may use volatile for a simple shared status flag when no compound update is required. The choice should be based on the actual concurrency requirement.

Must mention:
- Mutual exclusion with synchronized
- Visibility and ordering with volatile
- Volatile does not make increment atomic
- Choose based on shared-state operation

Common mistakes:
- Saying volatile makes all operations thread-safe
- Using synchronization without identifying shared mutable state

Follow-up questions:
- Why is count++ not atomic?
- What is a race condition?

Tags: java, multithreading, synchronization


## [JAVA] JVM and memory: Explain the main memory areas of the JVM. (medium)
Question: Explain the main memory areas of the JVM.

Expected answer: At a high level, each thread has its own JVM stack containing method frames and local variables. The heap is shared and stores objects and arrays. The method area is a logical runtime area for class-level structures, while the program counter and native method stack are also part of the runtime data areas. The exact implementation details can vary by JVM. Garbage collection primarily manages objects in the heap, not local stack frames.

Must mention:
- Per-thread JVM stack
- Shared heap
- Method area concept
- Program counter and native method stack
- Implementation variation

Common mistakes:
- Saying every variable is stored on the heap
- Treating JVM memory areas as identical across implementations

Follow-up questions:
- What causes StackOverflowError?
- What is the difference between stack and heap?

Tags: java, jvm, memory


## [JAVA] Java 8+: What are Java Streams and how are they different from collections? (medium)
Question: What are Java Streams and how are they different from collections?

Expected answer: A collection stores data, while a Stream describes a pipeline of operations to process data. Stream operations can be intermediate, such as filter and map, or terminal, such as collect and forEach. Intermediate operations are generally lazy and execute when a terminal operation is invoked. Streams do not normally modify the source collection, and a stream is intended to be consumed once. I use streams for readable transformations, but prefer a loop when it makes complex logic clearer.

Must mention:
- Data storage versus processing pipeline
- Intermediate and terminal operations
- Lazy evaluation
- Single-use stream
- Readability trade-off

Common mistakes:
- Claiming streams store the data themselves
- Reusing a consumed stream

Follow-up questions:
- What is the difference between map and flatMap?
- When would you avoid parallel streams?

Tags: java, streams, java-8


## [JAVA] Spring Boot: What are dependency injection and inversion of control in Spring? (medium)
Question: What are dependency injection and inversion of control in Spring?

Expected answer: Inversion of control means an application delegates the creation and management of components to a framework or container. Dependency injection is one way to achieve that by providing a class with the dependencies it needs. In Spring, the application context manages beans and wires them together. Constructor injection makes required dependencies explicit and helps with testing. It also reduces tight coupling because a class depends on an abstraction rather than creating concrete dependencies itself.

Must mention:
- IoC shifts object management to container
- DI supplies dependencies
- Spring beans and application context
- Constructor injection
- Loose coupling and testability

Common mistakes:
- Confusing dependency injection with inheritance
- Using field injection everywhere without considering testability

Follow-up questions:
- What is a Spring bean?
- Why is constructor injection often preferred?

Tags: spring-boot, dependency-injection, ioc


## [JAVA] Spring Boot: How does Spring Data JPA reduce database access boilerplate? (medium)
Question: How does Spring Data JPA reduce database access boilerplate?

Expected answer: Spring Data JPA provides repository abstractions that let an application perform common persistence operations without writing every implementation manually. A repository interface can extend a suitable base interface, and Spring creates the implementation at runtime. Query methods can be derived from method names, or I can define queries explicitly when needed. JPA maps Java entities to relational tables, but developers still need to understand transactions, lazy loading, and query performance. I would inspect generated SQL when diagnosing unexpected database behavior.

Must mention:
- Repository abstraction
- Runtime implementation
- Derived or explicit queries
- Entity mapping
- Transactions and query performance

Common mistakes:
- Assuming JPA removes the need to understand SQL
- Ignoring N+1 query and lazy-loading issues

Follow-up questions:
- What is the N+1 query problem?
- What does @Transactional do?

Tags: spring-data-jpa, hibernate, persistence


## [JAVA] SQL: What is the difference between INNER JOIN and LEFT JOIN? (medium)
Question: What is the difference between INNER JOIN and LEFT JOIN?

Expected answer: An INNER JOIN returns rows where the join condition matches in both tables. A LEFT JOIN returns every row from the left table and matching rows from the right table. When there is no match, the right-side columns are returned as NULL. I choose the join based on whether unmatched rows from the left table should remain in the result. I also make the join condition explicit to avoid accidental row multiplication.

Must mention:
- Matching rows for INNER JOIN
- All left rows for LEFT JOIN
- NULLs for missing right-side match
- Join cardinality awareness

Common mistakes:
- Reversing which side is preserved in a LEFT JOIN
- Ignoring duplicate matches that multiply rows

Follow-up questions:
- How does FULL OUTER JOIN differ?
- How can a WHERE condition accidentally change LEFT JOIN behavior?

Tags: sql, joins, relational-database

