---
category: CORE_CS
roleTag: GENERAL
topic: OS
---

## [OS] Process and thread: Differentiate a process and a thread. (easy)
Question: Differentiate a process and a thread.

Expected answer: A process is an executing program with its own virtual address space and operating-system resources. A thread is an execution path within a process, and threads in the same process generally share its address space and process resources. Threads are lighter to create and communicate between, but shared memory requires synchronization. Processes provide stronger isolation, though communication between them usually needs IPC mechanisms. The right choice depends on isolation, workload, and coordination needs.

Must mention:
- Process address space and resources
- Threads share process memory
- Thread synchronization
- Process isolation and IPC

Common mistakes:
- Saying threads have completely separate address spaces
- Assuming processes cannot communicate

Follow-up questions:
- What is a race condition?
- What is the difference between user and kernel threads?

Worked example: Two threads in one process can access the same in-memory cache, while two processes normally need IPC or shared memory to share data.

Tags: process, thread, os


## [OS] Process states and context switching: Explain common process states and context switching. (medium)
Question: Explain common process states and context switching.

Expected answer: A process commonly moves among new, ready, running, waiting or blocked, and terminated states. The scheduler selects a ready process or thread to run on a CPU. A context switch saves the execution state of the current task and restores the state of another, allowing multitasking. Context switching has overhead because the CPU performs bookkeeping and may experience cache or translation-lookaside-buffer effects. A task often becomes blocked when it waits for I/O or another event.

Must mention:
- New, ready, running, blocked, terminated
- Scheduler chooses ready task
- Save and restore execution context
- Switching overhead
- Blocking events

Common mistakes:
- Treating ready and running as the same state
- Assuming context switching performs useful application work

Follow-up questions:
- What causes a process to move from running to ready?
- What is a thread context switch?

Worked example: If Process A requests disk I/O, it can move to blocked; the scheduler may run Process B while the I/O completes.

Tags: process-states, context-switching, scheduler


## [OS] Scheduling algorithms: Compare FCFS, SJF, Priority, and Round Robin scheduling. (medium)
Question: Compare FCFS, SJF, Priority, and Round Robin scheduling.

Expected answer: First-Come, First-Served runs tasks in arrival order and is simple but can cause long waiting times behind a large job. Shortest Job First favors tasks with the smallest expected CPU burst and can reduce average waiting time when estimates are good. Priority scheduling runs higher-priority tasks first but can starve lower-priority work unless aging is used. Round Robin gives each ready task a time quantum and is commonly associated with interactive time-sharing. The best algorithm depends on goals such as throughput, fairness, and response time.

Must mention:
- FCFS arrival order
- SJF shortest estimated burst
- Priority and starvation/aging
- Round Robin time quantum
- Scheduling objectives

Common mistakes:
- Claiming SJF always knows exact future burst lengths
- Ignoring starvation in priority scheduling

Follow-up questions:
- What happens when the Round Robin quantum is too small?
- How does aging prevent starvation?

Worked example: With P1=6, P2=2, P3=1 CPU units and all arriving together, non-preemptive SJF order is P3, P2, P1.

Tags: cpu-scheduling, fcfs, sjf, round-robin


## [OS] Synchronization primitives: Differentiate mutexes, semaphores, and monitors. (medium)
Question: Differentiate mutexes, semaphores, and monitors.

Expected answer: A mutex provides mutual exclusion so only one thread at a time enters a protected critical section. A semaphore maintains a counter and can allow a limited number of concurrent accesses or signal availability of a resource. A monitor combines shared state with operations and synchronization, often using condition variables for waiting and notification. Correct synchronization prevents races but can introduce deadlocks or reduce concurrency. I choose the simplest primitive that matches the coordination requirement.

Must mention:
- Mutex ownership and exclusive access
- Semaphore counter
- Monitor encapsulation and condition variables
- Race prevention
- Deadlock and contention risks

Common mistakes:
- Treating a binary semaphore and mutex as identical in every semantic detail
- Holding locks longer than necessary

Follow-up questions:
- What is a counting semaphore?
- What is a condition variable?

Worked example: A semaphore initialized to 3 can limit access to a pool of three database connections.

Tags: mutex, semaphore, monitor, synchronization


## [OS] Classic synchronization problems: Explain the producer-consumer and readers-writers problems. (hard)
Question: Explain the producer-consumer and readers-writers problems.

Expected answer: In producer-consumer, producers add items to a bounded buffer and consumers remove them, so synchronization must prevent overflow, underflow, and unsafe concurrent access. A common design uses a mutex plus counting semaphores for empty and full slots. In readers-writers, multiple readers may access shared data together, but a writer needs exclusive access. Different policies balance reader throughput, writer latency, and starvation. These classic problems illustrate coordination and fairness requirements in concurrent systems.

Must mention:
- Bounded buffer
- Mutex and empty/full counts
- Multiple readers may coexist
- Writer requires exclusive access
- Fairness and starvation

Common mistakes:
- Protecting only producers but not consumers
- Ignoring starvation in readers-writers variants

Follow-up questions:
- How can a readers-preference solution starve writers?
- What does a condition variable solve?

Worked example: For a buffer of size 5, empty starts at 5 and full starts at 0; each produce decreases empty and increases full.

Tags: producer-consumer, readers-writers, synchronization


## [OS] Deadlock and Banker's algorithm: What are the four deadlock conditions, and how does Banker's algorithm help? (hard)
Question: What are the four deadlock conditions, and how does Banker's algorithm help?

Expected answer: Deadlock requires mutual exclusion, hold and wait, no preemption, and circular wait to hold simultaneously. Prevention breaks at least one of these conditions, while avoidance checks whether granting a request keeps the system in a safe state. Banker's algorithm uses each process's maximum resource claim, current allocation, and available resources to test for a safe sequence. Detection and recovery are alternative strategies when prevention or avoidance is not used. The algorithm requires resource needs to be known in advance, which can limit practical use.

Must mention:
- Mutual exclusion
- Hold and wait
- No preemption
- Circular wait
- Safe-state check and Banker's inputs

Common mistakes:
- Confusing deadlock avoidance with detection
- Saying a safe state means every process runs immediately

Follow-up questions:
- What is a safe sequence?
- How can resource ordering prevent circular wait?

Worked example: If available resources can satisfy P2's remaining need, P2 can finish and release its allocation; the check continues until a safe completion order is found.

Tags: deadlock, bankers-algorithm, resource-allocation


## [OS] Paging and segmentation: Differentiate paging and segmentation. (medium)
Question: Differentiate paging and segmentation.

Expected answer: Paging divides virtual memory into fixed-size pages and physical memory into frames. A page table maps virtual pages to physical frames, so a process's pages do not need to be contiguous in physical memory. Segmentation divides a program into variable-sized logical regions such as code, data, and stack. Paging reduces external fragmentation but can cause internal fragmentation, while segmentation can suffer external fragmentation. Systems may combine segmentation concepts with paging or use paging as the main virtual-memory mechanism.

Must mention:
- Fixed-size pages and frames
- Page table mapping
- Variable-sized logical segments
- Internal vs external fragmentation

Common mistakes:
- Calling pages variable-sized
- Claiming paging eliminates all fragmentation

Follow-up questions:
- What is a page fault?
- What is a TLB?

Worked example: A 16 KB virtual page can map to any available 16 KB physical frame; it need not be adjacent to the process's other pages.

Tags: paging, segmentation, memory-management


## [OS] Virtual memory and page replacement: What is virtual memory, and how do page-replacement algorithms work? (hard)
Question: What is virtual memory, and how do page-replacement algorithms work?

Expected answer: Virtual memory gives each process an address space that is mapped to physical memory and possibly backing storage. When a needed page is not resident, a page fault occurs and the operating system brings it into memory. If memory is full, a replacement policy chooses a page to evict; examples include FIFO, LRU, and Clock approximations. The choice affects page-fault rate and performance. Excessive paging can cause thrashing, where the system spends more time moving pages than executing useful work.

Must mention:
- Virtual-to-physical mapping
- Page fault
- FIFO, LRU, Clock examples
- Replacement trade-offs
- Thrashing

Common mistakes:
- Saying every page fault is an error
- Assuming LRU is always implemented exactly with perfect timestamps

Follow-up questions:
- What is the working set?
- Why can FIFO show Belady's anomaly?

Worked example: With three frames and reference sequence 1,2,3,1,4, FIFO may evict page 1 when page 4 arrives because 1 was loaded first.

Tags: virtual-memory, page-fault, page-replacement, thrashing


## [OS] File systems: What does a file system manage? (medium)
Question: What does a file system manage?

Expected answer: A file system organizes persistent data into files and directories and tracks metadata such as names, permissions, sizes, and storage locations. It manages allocation of disk blocks and provides operations such as create, read, write, and delete. File systems may use journaling or copy-on-write techniques to improve crash consistency. They also enforce access permissions and may provide caching. The exact design depends on the operating system and file-system implementation.

Must mention:
- Files and directories
- Metadata and permissions
- Block allocation
- Crash consistency mechanisms
- Caching

Common mistakes:
- Thinking a file is always stored contiguously
- Confusing a file system with a database

Follow-up questions:
- What is an inode?
- What is journaling?

Worked example: A directory maps a filename to file metadata or an inode-like identifier, which then identifies the file's data blocks.

Tags: file-system, storage, os


## [OS] IPC: What are common inter-process communication mechanisms? (medium)
Question: What are common inter-process communication mechanisms?

Expected answer: Processes can communicate through pipes, named pipes, message queues, shared memory, sockets, and signals. Pipes are useful for stream-like communication, while message queues preserve message boundaries. Shared memory can be fast because processes access a common memory region, but it requires synchronization. Sockets support communication between processes on the same machine or across a network. I choose based on data volume, locality, communication pattern, and security needs.

Must mention:
- Pipes and named pipes
- Message queues
- Shared memory and synchronization
- Sockets
- Choose by communication needs

Common mistakes:
- Assuming shared memory is automatically synchronized
- Treating signals as a general high-volume data channel

Follow-up questions:
- When would you use a Unix domain socket?
- What are the trade-offs of shared memory?

Worked example: A shell pipeline connects the stdout of one process to the stdin of another through a pipe.

Tags: ipc, pipes, shared-memory, sockets


## [OS] System calls and kernel mode: What is a system call, and how do user mode and kernel mode differ? (medium)
Question: What is a system call, and how do user mode and kernel mode differ?

Expected answer: A system call is a controlled interface through which a user-space program requests a service from the operating-system kernel. User mode restricts direct access to privileged instructions and hardware resources. Kernel mode has the privileges needed to manage memory, devices, scheduling, and other core functions. A system call causes a controlled transition into kernel execution, after which control returns to user mode. This separation helps protect the system from faulty or malicious applications.

Must mention:
- System call interface
- Restricted user mode
- Privileged kernel mode
- Controlled transition
- Protection and isolation

Common mistakes:
- Saying applications directly execute privileged device operations in user mode
- Confusing a system call with an ordinary library function

Follow-up questions:
- What is a trap or syscall instruction?
- Why are device drivers commonly privileged?

Worked example: A program calls read(); the runtime enters the kernel through the system-call interface to request data from a file descriptor.

Tags: system-calls, kernel-mode, user-mode


## [OS] Boot process: Describe the high-level boot process of a computer. (medium)
Question: Describe the high-level boot process of a computer.

Expected answer: When a computer powers on, firmware such as BIOS or UEFI initializes hardware and performs early checks. It identifies a bootable device and starts a bootloader. The bootloader loads the operating-system kernel and any required initial components into memory. The kernel initializes core subsystems and starts the first user-space process or service manager. Services and login facilities then bring the system to a usable state, with details varying by platform.

Must mention:
- BIOS/UEFI firmware
- Hardware initialization
- Bootloader
- Kernel loading and initialization
- Init/system manager and services

Common mistakes:
- Saying the bootloader is the operating-system kernel
- Assuming every OS uses the same boot sequence

Follow-up questions:
- What is Secure Boot?
- What is the role of an initramfs?

Worked example: A typical Linux flow is UEFI → bootloader → kernel plus initramfs → init/system manager → services.

Tags: boot-process, bios, uefi, kernel

