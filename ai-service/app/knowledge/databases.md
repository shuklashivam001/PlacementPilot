# Database fundamentals

## Relational databases and keys
A relational database stores data in tables made of rows and columns. A primary key uniquely identifies each row and must be unique and non-null. A foreign key constrains values in one table to refer to a candidate or primary key in another table, helping preserve referential integrity. Normalization organizes data to reduce unwanted duplication and update anomalies; denormalization may be chosen deliberately for read performance when its trade-offs are understood.

## Transactions and ACID
A transaction groups operations so they can be committed together or rolled back. ACID describes atomicity (all-or-nothing), consistency (preserve declared rules), isolation (concurrent transactions behave according to the selected isolation level), and durability (committed changes survive failures according to the database's guarantees). Isolation levels trade off concurrency and anomalies such as non-repeatable reads or phantom reads. Exact behavior differs by database system.

## Indexes and query performance
An index is an auxiliary data structure that can help a database find rows without scanning every row. Indexes can speed up reads and some ordering operations, but consume storage and add work to inserts, updates, and deletes. Composite index usefulness depends on its column order and the query predicates. A query plan helps inspect how a database intends to execute a query; measure with representative data rather than assuming an index always improves performance.
