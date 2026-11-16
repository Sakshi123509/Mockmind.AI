---
category: ROLE
roleTag: MERN
topic: MERN interview
---

## [MERN] JavaScript core: What is a closure in JavaScript? (medium)
Question: What is a closure in JavaScript?

Expected answer: A closure is created when a function remembers variables from the scope in which it was created, even after that outer function has finished running. It is useful for maintaining private state and creating function factories. For example, a counter function can keep its count variable private between calls. Closures are common in callbacks, event handlers, and React hooks. I would also be careful about retaining large objects longer than necessary.

Must mention:
- Lexical scope
- Function plus preserved outer lexical environment
- Private state or function factory use case
- Memory-retention consideration

Common mistakes:
- Saying a closure is simply a nested function
- Claiming the outer variables are copied rather than retained through the environment

Follow-up questions:
- How can closures cause memory leaks?
- How would you implement a private counter?

Tags: javascript, closures, scope


## [MERN] JavaScript core: Explain the JavaScript event loop. (medium)
Question: Explain the JavaScript event loop.

Expected answer: JavaScript executes synchronous code on the call stack. Asynchronous operations are handled by the host environment, and their callbacks are queued for later execution. Promise callbacks run as microtasks, while timers and many other callbacks use task queues. After the current stack is empty, the event loop processes microtasks before moving to the next task. This explains why a resolved promise callback usually runs before a zero-delay timer.

Must mention:
- Call stack
- Host environment and task queues
- Microtasks before next task
- Synchronous code completes first

Common mistakes:
- Saying setTimeout guarantees execution after an exact delay
- Treating promises and timers as the same queue

Follow-up questions:
- What is the output order of a promise and setTimeout?
- What can block the event loop?

Tags: javascript, event-loop, async


## [MERN] JavaScript core: What is the difference between var, let, and const? (medium)
Question: What is the difference between var, let, and const?

Expected answer: All three declare variables, but they differ in scope and reassignment rules. var is function-scoped and can be redeclared, while let and const are block-scoped. let allows reassignment, whereas const prevents reassignment of the binding but does not make an object immutable. let and const are in the temporal dead zone before their declaration is initialized. I generally use const by default and let when reassignment is needed.

Must mention:
- Function scope vs block scope
- Redeclaration and reassignment
- Temporal dead zone
- const binding versus object mutation

Common mistakes:
- Claiming const makes objects immutable
- Saying let and const are hoisted in exactly the same usable way as var

Follow-up questions:
- Can a const object be changed?
- What is the temporal dead zone?

Tags: javascript, variables, scope


## [MERN] JavaScript core: How do promises differ from async/await? (medium)
Question: How do promises differ from async/await?

Expected answer: A promise represents the eventual success or failure of an asynchronous operation. We can handle it with then, catch, and finally. Async/await is syntax built on promises that makes asynchronous code read more like sequential code. An async function always returns a promise, and await pauses that function until the awaited promise settles without blocking the JavaScript thread. I use try/catch with async/await when I want clear error handling.

Must mention:
- Promise states
- then/catch/finally
- async function returns a promise
- await does not block the thread

Common mistakes:
- Saying await makes JavaScript synchronous
- Ignoring rejected promises

Follow-up questions:
- How do you run independent promises in parallel?
- When would you use Promise.allSettled?

Tags: javascript, promises, async-await


## [MERN] React: What is the difference between props and state in React? (medium)
Question: What is the difference between props and state in React?

Expected answer: Props are inputs passed from a parent component to a child, while state is data managed by a component or a hook. A component should treat its props as read-only. Updating state schedules a render so React can reflect the new data in the UI. I use props for configuration and communication down the component tree, and state for values that change through user interaction or application events. If multiple components need the same state, I consider lifting it to their closest common parent.

Must mention:
- Props are parent-provided inputs
- State is component-managed data
- State updates trigger rendering
- Lift shared state when appropriate

Common mistakes:
- Mutating props directly
- Updating state directly instead of using its setter

Follow-up questions:
- What is lifting state up?
- Can a child modify parent state?

Tags: react, props, state


## [MERN] React: Why are keys important when rendering lists in React? (medium)
Question: Why are keys important when rendering lists in React?

Expected answer: Keys help React identify which list items remain the same when a collection changes. They allow React to match elements across renders and update, insert, or remove items efficiently. I prefer stable unique identifiers from the data, such as a database ID. Using an array index can cause incorrect state or UI reuse when items are reordered or deleted. Keys should be unique among siblings, not necessarily across the whole application.

Must mention:
- Identity across renders
- Stable unique key
- Avoid index for changing or reordered lists
- Sibling-level uniqueness

Common mistakes:
- Using random values as keys on every render
- Assuming keys are passed to the component as a normal prop

Follow-up questions:
- When is an array index acceptable as a key?
- What problem can occur with index keys in editable lists?

Tags: react, lists, keys


## [MERN] React: What are common useEffect pitfalls? (hard)
Question: What are common useEffect pitfalls?

Expected answer: useEffect is intended to synchronize a component with external systems, such as subscriptions, timers, or network connections. A missing or incorrect dependency can create stale values or repeated effects. If an effect starts a subscription or timer, its cleanup should undo that work. I avoid using effects for values that can be calculated during rendering, because that adds unnecessary state and complexity. For data fetching, I also consider cancellation or ignoring outdated responses when dependencies change.

Must mention:
- Effect synchronizes with external systems
- Correct dependency list
- Cleanup for subscriptions and timers
- Avoid derived state in effects
- Handle stale or out-of-order requests

Common mistakes:
- Using an empty dependency array for every effect
- Omitting cleanup for ongoing external work

Follow-up questions:
- What is a stale closure?
- How would you prevent an old request overwriting newer data?

Tags: react, useEffect, hooks


## [MERN] Node.js: Why is Node.js called non-blocking and event-driven? (medium)
Question: Why is Node.js called non-blocking and event-driven?

Expected answer: Node.js uses an event-driven architecture and performs many I/O operations asynchronously. JavaScript callbacks are scheduled when operations such as network or file I/O complete, allowing the process to handle other work in the meantime. The event loop coordinates the execution of callbacks. This makes Node.js effective for I/O-heavy applications with many concurrent connections. CPU-heavy synchronous work can still block the event loop, so it may need worker threads or separate services.

Must mention:
- Event-driven architecture
- Asynchronous I/O
- Event loop
- Good fit for I/O-heavy workloads
- CPU-bound work can block

Common mistakes:
- Claiming Node.js runs every operation on multiple JavaScript threads
- Assuming asynchronous code can never block

Follow-up questions:
- How would you handle CPU-intensive work?
- What is the role of libuv?

Tags: nodejs, event-loop, non-blocking-io


## [MERN] Node.js: What are streams in Node.js and when would you use them? (medium)
Question: What are streams in Node.js and when would you use them?

Expected answer: Streams let an application process data in chunks instead of loading the entire resource into memory. Node.js provides readable, writable, duplex, and transform streams. They are useful for large file transfers, uploads, downloads, and data transformations. Piping streams can connect a readable source to a writable destination. I also pay attention to backpressure so a fast producer does not overwhelm a slower consumer.

Must mention:
- Chunk-based processing
- Four stream types
- Use for large data
- Piping
- Backpressure

Common mistakes:
- Reading the entire large file into memory unnecessarily
- Ignoring errors and backpressure

Follow-up questions:
- What is backpressure?
- How would you stream a large file to an HTTP response?

Tags: nodejs, streams, backpressure


## [MERN] Express: What is Express middleware and in what order does it execute? (medium)
Question: What is Express middleware and in what order does it execute?

Expected answer: Middleware is a function that can inspect or modify the request and response objects, end the response, or pass control to the next middleware. Express executes middleware in the order in which it is registered. Therefore, request parsing, logging, and authentication middleware usually need to be registered before the routes that depend on them. If middleware neither sends a response nor calls next, the request can remain pending. Error-handling middleware uses the error-handler signature and is placed after the relevant routes and middleware.

Must mention:
- Request-response lifecycle
- Registration order matters
- next() passes control
- Middleware can end response
- Error middleware placement

Common mistakes:
- Assuming Express automatically sorts middleware by type
- Forgetting to call next or send a response

Follow-up questions:
- How does error middleware differ from regular middleware?
- Where would you register authentication middleware?

Tags: express, middleware, request-lifecycle


## [MERN] MongoDB: When would you embed documents versus reference them in MongoDB? (medium)
Question: When would you embed documents versus reference them in MongoDB?

Expected answer: I would embed related data when it is usually read with the parent, has a bounded size, and benefits from being updated together. I would use references when related data is large, shared by many documents, or changes independently. Embedding can reduce the need for extra queries, but unbounded arrays can create document growth and performance problems. References reduce duplication but may require additional queries or aggregation lookups. I choose based on access patterns, consistency needs, and expected data growth.

Must mention:
- Read and update access patterns
- Bounded versus unbounded relationships
- Duplication and document growth
- Additional query cost for references

Common mistakes:
- Always embedding every related object
- Choosing references only because relational databases use joins

Follow-up questions:
- How would you model user orders?
- What are the risks of an unbounded embedded array?

Tags: mongodb, schema-design, embedding, referencing


## [MERN] Authentication and security: How should a MERN application store passwords securely? (medium)
Question: How should a MERN application store passwords securely?

Expected answer: Passwords should never be stored as plaintext or encrypted with a reversible scheme. The server should hash passwords with a password-hashing algorithm designed to resist brute-force attacks, such as bcrypt or Argon2, using an appropriate work factor. During login, the submitted password is verified against the stored hash using the library's verification function. I would also use HTTPS, rate-limit login attempts, and avoid exposing whether a particular email address exists. Secrets and database credentials should be kept outside source control.

Must mention:
- Password hashing rather than encryption
- bcrypt or Argon2
- Salt and work factor handled by library
- Rate limiting and HTTPS
- Protect secrets

Common mistakes:
- Storing plaintext passwords
- Using a fast general-purpose hash such as plain SHA-256 for password storage

Follow-up questions:
- What is a salt?
- Where should JWT secrets be stored?

Tags: security, password-hashing, authentication

