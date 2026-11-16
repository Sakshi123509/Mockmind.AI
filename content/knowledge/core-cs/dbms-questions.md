---
category: CORE_CS
roleTag: GENERAL
topic: DBMS
---

## [DBMS] DBMS vs RDBMS: What is the difference between a DBMS and an RDBMS? (easy)
Question: What is the difference between a DBMS and an RDBMS?

Expected answer: A DBMS is software for storing, managing, and retrieving data. An RDBMS is a type of DBMS based on the relational model, where data is organized into tables with relationships represented through keys. Relational systems commonly support constraints and SQL, and many provide transactions with ACID properties. Not every DBMS is relational, and products differ in their exact features and guarantees. I would choose based on data relationships, consistency requirements, query patterns, and operational needs.

Must mention:
- DBMS is broad category
- RDBMS uses relational tables
- Keys and constraints
- SQL and transaction support vary by product

Common mistakes:
- Saying every DBMS is relational
- Assuming all database products provide identical ACID behavior

Follow-up questions:
- What is a schema?
- Can a relational database store JSON?

Worked example: A relational university database may store Students and Courses in separate tables linked by enrollment records.

Tags: dbms, rdbms, database


## [DBMS] Keys: Explain primary, candidate, foreign, and composite keys. (medium)
Question: Explain primary, candidate, foreign, and composite keys.

Expected answer: A candidate key is a minimal set of attributes that uniquely identifies a row. One candidate key is selected as the primary key, and the remaining candidate keys are alternate keys. A foreign key references a candidate or primary key in another or the same table to enforce referential integrity. A composite key uses more than one attribute to identify a row. A good primary key should be stable and uniquely identify each record.

Must mention:
- Candidate key minimal uniqueness
- Primary key selected candidate
- Foreign key relationship and integrity
- Composite key has multiple columns

Common mistakes:
- Calling any unique column a candidate key even when it is not minimal
- Confusing foreign keys with indexes

Follow-up questions:
- What is a surrogate key?
- Can a foreign key contain NULL?

Worked example: In Enrollment(StudentId, CourseId), the pair can be a composite primary key because one student may take many courses.

Tags: keys, primary-key, foreign-key


## [DBMS] ER model: What are entities, attributes, and relationships in an ER model? (medium)
Question: What are entities, attributes, and relationships in an ER model?

Expected answer: An entity represents a type of thing about which the system stores data, such as Student or Course. Attributes describe properties of an entity, such as StudentId or Name. Relationships describe associations between entities and have cardinality such as one-to-one, one-to-many, or many-to-many. An ER diagram helps clarify requirements before converting the model into tables. I also identify optional participation and relationship attributes where they matter.

Must mention:
- Entities and attributes
- Relationship types
- Cardinality
- ER model maps requirements to schema

Common mistakes:
- Treating an attribute as a relationship
- Ignoring many-to-many relationships

Follow-up questions:
- How do you map many-to-many relationships into tables?
- What is a weak entity?

Worked example: A Student can enroll in many Courses and each Course can have many Students, so Enrollment models the many-to-many relationship.

Tags: er-model, entities, relationships


## [DBMS] Normalization: Explain 1NF, 2NF, 3NF, and BCNF with a simple example. (hard)
Question: Explain 1NF, 2NF, 3NF, and BCNF with a simple example.

Expected answer: Normalization organizes relational data to reduce redundancy and update anomalies. First Normal Form requires atomic values and no repeating groups. Second Normal Form requires 1NF and that each non-prime attribute depends on the whole candidate key, not just part of a composite key. Third Normal Form removes relevant transitive dependencies, while BCNF requires every determinant of a non-trivial functional dependency to be a superkey. I normalize based on functional dependencies and then check that decomposition preserves the needed information and constraints.

Must mention:
- 1NF atomic values
- 2NF no partial dependency on candidate key
- 3NF no disallowed transitive dependency
- BCNF every determinant is a superkey
- Functional dependencies

Common mistakes:
- Defining 2NF as simply having a primary key
- Assuming BCNF and 3NF are always identical

Follow-up questions:
- Can decomposition be lossless but not dependency-preserving?
- Give an example where 3NF holds but BCNF does not?

Worked example: For Enrollment(StudentId, CourseId, StudentName, CourseName), if StudentId determines StudentName and CourseId determines CourseName, split Students and Courses from Enrollment to remove partial dependencies on the composite key.

Tags: normalization, 1nf, 2nf, 3nf, bcnf


## [DBMS] ACID: Explain the ACID properties of a database transaction. (medium)
Question: Explain the ACID properties of a database transaction.

Expected answer: Atomicity means a transaction's operations succeed together or are rolled back. Consistency means a committed transaction preserves database constraints and invariants. Isolation controls how concurrent transactions observe one another's intermediate work. Durability means committed changes survive failures according to the database's guarantees. ACID is a useful framework, but exact behavior depends on the database engine and configuration.

Must mention:
- Atomicity
- Consistency
- Isolation
- Durability
- Engine-specific guarantees

Common mistakes:
- Defining consistency only as data being unchanged
- Assuming ACID removes every concurrency problem

Follow-up questions:
- How does a write-ahead log support durability?
- What is a transaction boundary?

Worked example: A bank transfer debits one account and credits another; if the credit fails, atomicity requires the debit not to remain committed.

Tags: acid, transactions, reliability


## [DBMS] Transactions and isolation: What are common transaction isolation levels? (hard)
Question: What are common transaction isolation levels?

Expected answer: Read Uncommitted may allow dirty reads, while Read Committed prevents reading uncommitted changes. Repeatable Read provides stronger guarantees for rows already read, though phantom behavior depends on the database implementation and isolation model. Serializable aims to produce an outcome equivalent to some serial execution of transactions. Stronger isolation can reduce anomalies but may reduce concurrency or increase retries. I choose an isolation level based on correctness requirements and the database's documented behavior.

Must mention:
- Read Uncommitted
- Read Committed
- Repeatable Read
- Serializable
- Trade-off and implementation differences

Common mistakes:
- Assuming all databases implement every level identically
- Claiming Repeatable Read always prevents every phantom in every engine

Follow-up questions:
- What is a dirty read?
- What is a phantom read?

Worked example: If T1 reads an uncommitted balance written by T2 and T2 rolls back, T1 experienced a dirty read.

Tags: isolation-levels, transactions, concurrency


## [DBMS] Concurrency problems: What are dirty reads, non-repeatable reads, and phantom reads? (medium)
Question: What are dirty reads, non-repeatable reads, and phantom reads?

Expected answer: A dirty read occurs when a transaction reads data written by another transaction that has not committed. A non-repeatable read occurs when the same row is read twice and another committed transaction changes it between reads. A phantom read occurs when repeating a predicate query returns a different set of rows because another transaction inserted or removed matching rows. Isolation levels and locking or multiversion concurrency control determine which anomalies are possible. I use examples to connect each anomaly to a real business risk.

Must mention:
- Dirty read is uncommitted data
- Non-repeatable read changes same row
- Phantom changes matching row set
- Isolation controls anomalies

Common mistakes:
- Confusing non-repeatable and phantom reads
- Assuming a phantom must mean a duplicate row

Follow-up questions:
- Which isolation levels prevent dirty reads?
- How does MVCC help concurrency?

Worked example: A transaction counts orders over $100 twice; another transaction inserts a qualifying order between the counts, creating a phantom.

Tags: dirty-read, non-repeatable-read, phantom-read


## [DBMS] Locks and deadlocks: How do database locks work, and what is a deadlock? (hard)
Question: How do database locks work, and what is a deadlock?

Expected answer: Locks coordinate concurrent access to data, commonly distinguishing shared/read and exclusive/write access. A transaction may need to wait when another transaction holds an incompatible lock. A deadlock occurs when transactions wait in a cycle for resources held by one another, so none can proceed. Databases detect or prevent deadlocks using techniques such as wait-for graphs, timeouts, or victim selection. Applications should keep transactions short and be prepared to retry a transaction chosen as a deadlock victim.

Must mention:
- Shared and exclusive locks
- Conflicting lock waits
- Circular wait creates deadlock
- Detection and victim rollback
- Short transactions and retries

Common mistakes:
- Assuming deadlock means the database server has crashed
- Retrying without making the operation safe to repeat

Follow-up questions:
- What is two-phase locking?
- How can consistent lock ordering reduce deadlocks?

Worked example: T1 holds row A and waits for B, while T2 holds B and waits for A; the cycle is a deadlock.

Tags: locks, deadlocks, concurrency


## [DBMS] Indexing and B+ trees: How does a B+ tree index help database queries? (medium)
Question: How does a B+ tree index help database queries?

Expected answer: A B+ tree is a balanced tree structure commonly used for database indexes. Internal nodes guide the search, while leaf nodes contain ordered key entries and often pointers to rows or data pages. Because the tree remains balanced, lookup and range scans can be efficient with a small number of page accesses. Linked leaf pages can help sequential range retrieval. Indexes improve some reads but consume space and add write-maintenance cost.

Must mention:
- Balanced tree
- Internal navigation and leaf entries
- Efficient lookup and range scans
- Leaf-level ordering/linking
- Read-write trade-off

Common mistakes:
- Calling a B+ tree an unbalanced binary tree
- Assuming every query can use every index

Follow-up questions:
- Why are B+ trees useful for range queries?
- What is a composite index?

Worked example: An index on OrderDate can help retrieve all orders between two dates by locating the first key and scanning the ordered leaf entries.

Tags: indexing, b-plus-tree, query-performance


## [DBMS] Joins: Explain INNER, LEFT, RIGHT, and FULL OUTER JOIN. (medium)
Question: Explain INNER, LEFT, RIGHT, and FULL OUTER JOIN.

Expected answer: An INNER JOIN returns rows with matching join keys in both tables. A LEFT JOIN keeps all rows from the left table and adds matching right-side values, using NULL when there is no match. RIGHT JOIN does the corresponding operation while preserving the right table, and FULL OUTER JOIN preserves unmatched rows from both sides. Join choice depends on which unmatched records must remain in the result. I also check whether duplicate keys cause row multiplication.

Must mention:
- INNER matching rows
- LEFT preserves left side
- RIGHT preserves right side
- FULL preserves both sides
- NULLs and cardinality

Common mistakes:
- Reversing preserved side
- Ignoring one-to-many row multiplication

Follow-up questions:
- How does CROSS JOIN work?
- How can a WHERE condition turn a LEFT JOIN into inner-like behavior?

Worked example: To list every customer including those with no orders, LEFT JOIN Customers to Orders.

Tags: sql-joins, inner-join, outer-join


## [DBMS] SQL aggregation and subqueries: How do GROUP BY, HAVING, and subqueries work together? (medium)
Question: How do GROUP BY, HAVING, and subqueries work together?

Expected answer: GROUP BY forms groups of rows so aggregate functions such as COUNT, SUM, and AVG can be calculated per group. WHERE filters individual rows before grouping, while HAVING filters the resulting groups. A subquery is a query nested inside another query and can provide a value, a set of values, or a correlated result. I choose between joins, subqueries, and common table expressions based on clarity and query plan behavior. I also ensure selected non-aggregated columns are valid for the grouping rules of the database.

Must mention:
- GROUP BY aggregates
- WHERE before grouping
- HAVING after grouping
- Subquery can be scalar, set-based, or correlated
- Readability and plan

Common mistakes:
- Using WHERE for aggregate filters
- Assuming a subquery is always slower than a join

Follow-up questions:
- What is a correlated subquery?
- What is the difference between EXISTS and IN?

Worked example: SELECT department, COUNT(*) FROM Employee GROUP BY department HAVING COUNT(*) > 5 returns departments with more than five employees.

Tags: group-by, having, subqueries


## [DBMS] Views, procedures, and triggers: What are views, stored procedures, and triggers? (medium)
Question: What are views, stored procedures, and triggers?

Expected answer: A view is a named query that presents data from one or more tables and can simplify access or restrict exposed columns. A stored procedure is a database-side routine that can accept parameters and perform operations. A trigger runs automatically in response to defined database events, such as inserts or updates. These features can centralize logic, but excessive database-side logic can make behavior harder to test and maintain. I use them when they provide a clear benefit and document their side effects.

Must mention:
- View as stored query interface
- Procedure as callable database routine
- Trigger runs on event
- Security and maintainability trade-offs

Common mistakes:
- Assuming every view stores a separate copy of data
- Adding triggers without understanding side effects

Follow-up questions:
- What is a materialized view?
- When might a trigger be preferable to application logic?

Worked example: A view can expose employee names and departments while hiding salary columns from a reporting user.

Tags: views, stored-procedures, triggers


## [DBMS] SQL vs NoSQL and CAP: Compare SQL and NoSQL databases and explain the CAP theorem at a basic level. (hard)
Question: Compare SQL and NoSQL databases and explain the CAP theorem at a basic level.

Expected answer: Relational SQL databases use structured tables and relationships, while NoSQL is a broad category that includes document, key-value, wide-column, and graph databases. The choice depends on access patterns, consistency, data relationships, and operational needs rather than a simple scalability rule. CAP describes a trade-off during a network partition: a distributed system cannot guarantee both strong consistency and availability for every request in that partition scenario. Systems make different design choices, and real products may offer tunable consistency or different behavior across operations. I would evaluate the actual database guarantees rather than label a product only by SQL or NoSQL.

Must mention:
- SQL relational model
- NoSQL categories
- Workload-based choice
- CAP applies during partition
- Consistency/availability trade-off

Common mistakes:
- Saying CAP means choose any two at all times without context
- Assuming NoSQL is always eventually consistent

Follow-up questions:
- What is eventual consistency?
- What is the difference between CP and AP behavior?

Worked example: For a replicated shopping cart during a network partition, a system may accept updates on both sides and reconcile later, favoring availability over immediate global consistency.

Tags: sql, nosql, cap-theorem

