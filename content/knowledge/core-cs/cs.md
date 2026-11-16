
// # Operating Systems Interview Knowledge Base

// ## Metadata
// - Domain: Core Computer Science
// - Subject: Operating Systems
// - Target Roles: SDE, Backend Developer, Full Stack Developer
// - Seniority: Junior, Mid, Senior
// - Difficulty: Easy to Hard

// ## Topic 1: Process Management

// ### Concept
// A process is a program in execution. It has its own virtual address space and operating-system-managed resources.

// ### Important Concepts
// - Process Control Block (PCB)
// - Process States
// - Context Switching
// - Process Scheduling
// - Inter Process Communication (IPC)

// ### Interview Question
// What is the difference between a process and a thread?

// ### Expected Ideal Answer
// A process is an independent execution environment with its own address space. A thread is an execution unit within a process. Threads of the same process share code, data and heap memory but maintain separate stacks and execution states.

// ### Key Keywords
// PCB, TCB, address space, shared memory, stack, heap, context switching.

// ### Red Flags
// - Claims threads have completely separate address spaces.
// - Cannot explain shared resources.
// - Confuses process creation with thread creation.

// ### Follow-up Questions
// 1. What happens when a process terminates?
// 2. What is a race condition?
// 3. What is context switching?
// 4. Can multiple threads execute concurrently?

// ### Evaluation Criteria
// - Conceptual correctness: 40%
// - Technical depth: 25%
// - Practical understanding: 20%
// - Communication: 15%

// ---

// ## Topic 2: Deadlocks

// ### Concept
// A deadlock occurs when processes remain blocked because each is waiting for resources held by another process.

// ### Four Necessary Conditions
// 1. Mutual Exclusion
// 2. Hold and Wait
// 3. No Preemption
// 4. Circular Wait

// ### Interview Question
// Explain deadlock and its four necessary conditions.

// ### Expected Ideal Answer
// A deadlock is a situation where a group of processes cannot proceed because each process is waiting for a resource held by another process in the group.

// All four Coffman conditions must hold simultaneously.

// ### Key Keywords
// Mutual exclusion, hold and wait, no preemption, circular wait.

// ### Red Flags
// - Missing one of the four conditions.
// - Confusing deadlock with starvation.

// ### Follow-up Questions
// 1. How can deadlocks be prevented?
// 2. What is Banker's algorithm?
// 3. Difference between deadlock and starvation?

// ---

// ## Topic 3: Memory Management

// ### Concepts
// - Paging
// - Segmentation
// - Virtual Memory
// - Page Faults
// - Page Tables
// - TLB
// - Fragmentation
// - Thrashing

// ### Interview Question
// What is paging?

// ### Expected Ideal Answer
// Paging divides virtual memory into fixed-sized pages and physical memory into fixed-sized frames. A page table maps virtual pages to physical frames.

// ### Numerical Example
// Page size = 1000 bytes
// Logical address = 4600

// Page number = 4600 / 1000 = 4
// Offset = 4600 % 1000 = 600

// ### Follow-up Questions
// 1. What is a page fault?
// 2. What is the role of MMU?
// 3. What is TLB?
// 4. Internal vs external fragmentation?

// ---

// ## Evaluation Instructions

// Evaluate candidates based on:
// - Technical accuracy
// - Depth of explanation
// - Practical examples
// - Correct terminology
// - Ability to answer follow-up questions

// Never award full marks merely because a candidate memorizes a definition.
