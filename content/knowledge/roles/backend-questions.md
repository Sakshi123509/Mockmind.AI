---
category: ROLE
roleTag: BACKEND
topic: BACKEND interview
---

## [BACKEND] HTTP and REST: What happens when a client sends an HTTP request to a backend service? (easy)
Question: What happens when a client sends an HTTP request to a backend service?

Expected answer: The client sends a request containing a method, URL, headers, and sometimes a body. The request travels through the network to a server or gateway, where routing and middleware may process it before the application handler runs. The handler validates input, performs business logic, may access databases or other services, and creates an HTTP response. The response includes a status code, headers, and usually a body. I would also consider authentication, logging, timeouts, and error handling across this flow.

Must mention:
- Request method, URL, headers, body
- Routing and middleware
- Business logic and data access
- Response status, headers, body

Common mistakes:
- Describing only the controller and ignoring middleware or infrastructure
- Assuming every request must return JSON

Follow-up questions:
- What is the difference between PUT and PATCH?
- What does a reverse proxy do?

Tags: http, request-lifecycle, backend


## [BACKEND] API design: How do you design a consistent REST API? (medium)
Question: How do you design a consistent REST API?

Expected answer: I start by identifying the resources and representing them with clear noun-based URLs. I use HTTP methods consistently, return suitable status codes, and validate request data at the boundary. Responses and errors should follow a predictable structure, with pagination and filtering for collection endpoints. I also document the contract and consider versioning when changes could break existing clients. Authorization must be checked for each operation, not just at the route level.

Must mention:
- Resource-oriented URLs
- Correct HTTP methods and status codes
- Validation and consistent errors
- Pagination and documentation
- Authorization

Common mistakes:
- Using verbs in every resource URL without a reason
- Returning success status for failed operations

Follow-up questions:
- How would you handle API versioning?
- How would you design pagination?

Tags: rest, api-design, http


## [BACKEND] Authentication: Differentiate authentication and authorization. (medium)
Question: Differentiate authentication and authorization.

Expected answer: Authentication verifies who a user or service is, usually through credentials or a token. Authorization determines what that authenticated identity is allowed to do. A user may be authenticated but still lack permission to access a particular record or action. I enforce authorization on the server for every protected operation and avoid relying on hidden buttons or frontend checks. I also apply least privilege and test both allowed and denied cases.

Must mention:
- Identity verification
- Permission evaluation
- Authenticated does not mean authorized
- Server-side enforcement
- Least privilege

Common mistakes:
- Treating login as proof of access to every resource
- Enforcing permissions only in the frontend

Follow-up questions:
- What is role-based access control?
- How would you prevent an IDOR vulnerability?

Tags: authentication, authorization, rbac


## [BACKEND] SQL and NoSQL: How do you choose between SQL and NoSQL databases? (medium)
Question: How do you choose between SQL and NoSQL databases?

Expected answer: I choose based on the data model, query patterns, consistency needs, and operational requirements. Relational databases are a strong fit for structured relationships, joins, and transactional constraints. Document databases can fit flexible or aggregate-oriented data where access patterns align with documents. Neither category is automatically faster or more scalable in every situation. I would model representative queries and validate the choice with realistic workload tests.

Must mention:
- Data shape and relationships
- Query patterns
- Consistency and transactions
- Operational and scaling needs
- No universal winner

Common mistakes:
- Choosing NoSQL simply because a project expects growth
- Assuming SQL cannot scale

Follow-up questions:
- When would you denormalize relational data?
- What does ACID mean?

Tags: sql, nosql, database-design


## [BACKEND] Indexing: What is a database index and what trade-offs does it introduce? (medium)
Question: What is a database index and what trade-offs does it introduce?

Expected answer: An index is a data structure that helps the database locate rows or documents without scanning the entire collection. It can improve reads for queries that match the indexed fields and ordering. Indexes consume storage and add work to inserts, updates, and deletes because they must also be maintained. I choose indexes based on query patterns and verify their impact with query plans and measurements. I avoid creating indexes speculatively on every field.

Must mention:
- Faster data lookup
- Storage overhead
- Write and maintenance cost
- Query-plan validation
- Index based on workload

Common mistakes:
- Claiming indexes always improve performance
- Creating many overlapping indexes without measurement

Follow-up questions:
- What is a composite index?
- How can column order affect a composite index?

Tags: database, indexing, query-optimization


## [BACKEND] Caching: How would you use Redis to cache a backend response? (medium)
Question: How would you use Redis to cache a backend response?

Expected answer: I would identify data that is expensive to compute or fetch and can tolerate a defined freshness window. The application checks Redis using a stable cache key, returns the cached value when present, and otherwise loads the source data and stores the result with a TTL. I would define invalidation or refresh behavior when the underlying data changes. I also consider cache stampedes, serialization, and what should happen if Redis is unavailable. The database remains the source of truth unless the architecture explicitly says otherwise.

Must mention:
- Cache-aside flow
- Stable keys and TTL
- Invalidation strategy
- Stampede and failure handling
- Source of truth

Common mistakes:
- Caching sensitive user data without access-aware keys
- Treating cached values as permanently correct

Follow-up questions:
- What is cache invalidation?
- How can you prevent a cache stampede?

Tags: redis, caching, backend


## [BACKEND] Message queues: When would you use a message queue? (medium)
Question: When would you use a message queue?

Expected answer: A message queue decouples a producer from a consumer and allows work to be processed asynchronously. It is useful for tasks such as sending emails, processing files, or handling events that do not need to finish during the user's request. I would design consumers to handle retries and duplicate delivery safely, because many queue systems provide at-least-once delivery. I would also monitor queue depth, processing failures, and dead-letter messages. The queue improves decoupling, but it introduces eventual consistency and operational complexity.

Must mention:
- Producer-consumer decoupling
- Asynchronous workloads
- Retries and idempotency
- Dead-letter handling
- Monitoring and eventual consistency

Common mistakes:
- Assuming messages are always delivered exactly once
- Ignoring duplicate processing

Follow-up questions:
- What is idempotency?
- What is a dead-letter queue?

Tags: message-queue, async-processing, reliability


## [BACKEND] Scaling and load balancing: What is the role of a load balancer in a backend system? (medium)
Question: What is the role of a load balancer in a backend system?

Expected answer: A load balancer distributes incoming traffic across multiple healthy application instances. It can improve availability and help scale capacity horizontally. Health checks allow it to stop sending traffic to unhealthy instances, and some systems also support TLS termination or routing rules. The application should ideally be stateless or use shared storage for session data so requests can reach different instances. I would also consider connection limits, timeouts, and graceful shutdown.

Must mention:
- Traffic distribution
- Health checks
- Horizontal scaling and availability
- Stateless application or shared session store
- Timeouts and graceful shutdown

Common mistakes:
- Assuming a load balancer automatically fixes slow application code
- Keeping critical session state only in one instance's memory

Follow-up questions:
- What is sticky-session routing?
- How does a reverse proxy differ from a load balancer?

Tags: load-balancing, scalability, backend

