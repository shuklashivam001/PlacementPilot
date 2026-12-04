# Operating systems and computer networks

## Processes and threads
A process is a running program with its own address space and operating-system resources. Threads are execution paths within a process and typically share that process's memory. Threads can reduce some coordination costs, but shared mutable state requires synchronization to avoid race conditions. A context switch saves and restores execution state so the processor can run another task; it has overhead.

## Deadlocks and synchronization
A deadlock is a state where a group of tasks cannot proceed because each waits for a resource held by another. The classic Coffman conditions are mutual exclusion, hold and wait, no preemption, and circular wait. Avoidance and prevention strategies break one or more conditions; detection and recovery allow deadlocks to occur and handle them later. A mutex provides mutual exclusion for a critical section; a semaphore can represent a count of available resources or coordinate signaling.

## HTTP and network basics
IP routes packets between hosts, while TCP provides an ordered byte stream with retransmission and flow control. HTTP is an application-layer protocol with requests and responses; HTTPS protects HTTP traffic with TLS. A DNS lookup resolves a domain name to records used to locate services. HTTP status codes communicate broad outcomes: 2xx success, 4xx client-side request issues, and 5xx server-side failures. These categories do not replace checking the specific status and response body.
