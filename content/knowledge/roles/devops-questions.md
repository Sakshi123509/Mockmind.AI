---
category: ROLE
roleTag: DEVOPS
topic: DevOps interview
---

## [DEVOPS] Linux and shell: How would you investigate a Linux process using high CPU? (easy)
Question: How would you investigate a Linux process using high CPU?

Expected answer: I would first identify the process using tools such as top or ps. I would inspect its CPU and memory behavior and check whether the load is sustained or temporary. Then I would review the process logs and relevant application metrics to understand what work it is doing. If needed, I would inspect threads, open files, or system calls with appropriate tools. I would avoid killing a production process before understanding its role and impact.

Must mention:
- top or ps
- CPU and memory observation
- Logs and application metrics
- Threads or system-level inspection
- Safe remediation

Common mistakes:
- Killing the process immediately without impact assessment
- Assuming high CPU always means a memory leak

Follow-up questions:
- How do you find a process listening on a port?
- What is the difference between a process and a thread?

Tags: linux, troubleshooting, process


## [DEVOPS] Git workflows: What is the difference between merge and rebase in Git? (easy)
Question: What is the difference between merge and rebase in Git?

Expected answer: A merge combines histories by creating a merge commit when needed, preserving the branch structure. A rebase moves commits so they are replayed on top of another base, producing a more linear history. Rebase can make history easier to read, but it rewrites commit identities. I avoid rebasing shared commits unless the team has agreed on that workflow. Before integrating changes, I also review conflicts and run tests.

Must mention:
- Merge preserves branch history
- Rebase replays commits
- Rebase rewrites history
- Avoid rewriting shared public commits
- Test after integration

Common mistakes:
- Saying rebase and merge are identical
- Rebasing a shared branch without coordination

Follow-up questions:
- How do you resolve a merge conflict?
- What does git cherry-pick do?

Tags: git, merge, rebase


## [DEVOPS] CI/CD: What stages would you include in a CI/CD pipeline? (medium)
Question: What stages would you include in a CI/CD pipeline?

Expected answer: A typical pipeline starts with checking out the source and installing dependencies in a reproducible environment. It runs linting, unit tests, security or dependency checks, and builds an artifact. The artifact can then be deployed to a test or staging environment for integration checks before production release. I would include approvals or progressive rollout for higher-risk changes and a rollback strategy. Secrets should be injected securely rather than committed to the repository.

Must mention:
- Reproducible build
- Lint and test stages
- Security checks
- Artifact promotion and deployment
- Approvals, rollback, secret handling

Common mistakes:
- Deploying untested source directly to production
- Building different artifacts for each environment without control

Follow-up questions:
- What is a deployment artifact?
- How would you implement a rollback?

Tags: cicd, pipeline, deployment


## [DEVOPS] Docker: What is the difference between a Docker image and a container? (medium)
Question: What is the difference between a Docker image and a container?

Expected answer: An image is a packaged, immutable template containing an application and its required filesystem layers and metadata. A container is a running or stopped instance created from an image, with its own runtime configuration and writable layer. Multiple containers can be created from the same image. I use Dockerfiles to define repeatable builds and keep images small by using appropriate base images and multi-stage builds. Persistent data should be stored in volumes or external services rather than relying on a container's writable layer.

Must mention:
- Image as template
- Container as instance
- Multiple instances from image
- Dockerfile and layered build
- Volumes for persistent data

Common mistakes:
- Calling an image a running process
- Storing important persistent data only inside the container

Follow-up questions:
- What is a multi-stage build?
- How do Docker volumes differ from bind mounts?

Tags: docker, containers, images


## [DEVOPS] Kubernetes: What is the role of a Pod, Deployment, and Service in Kubernetes? (medium)
Question: What is the role of a Pod, Deployment, and Service in Kubernetes?

Expected answer: A Pod is the smallest deployable unit and can contain one or more closely related containers. A Deployment manages a desired number of replica Pods and supports rolling updates and rollbacks. A Service provides a stable network endpoint for accessing a set of Pods selected by labels. These objects work together so applications can be deployed and reached even as individual Pods are replaced. I would also define resource requests, limits, and health probes for production workloads.

Must mention:
- Pod unit
- Deployment desired replicas and rollout
- Service stable networking
- Labels and selectors
- Resources and probes

Common mistakes:
- Treating a Pod as a durable virtual machine
- Assuming a Deployment itself provides a stable network endpoint

Follow-up questions:
- What is a ConfigMap?
- What is the difference between readiness and liveness probes?

Tags: kubernetes, pod, deployment, service


## [DEVOPS] Infrastructure as code: Why use Terraform or another infrastructure-as-code tool? (medium)
Question: Why use Terraform or another infrastructure-as-code tool?

Expected answer: Infrastructure as code lets teams define infrastructure in version-controlled configuration instead of relying on undocumented manual changes. Tools such as Terraform compare the desired configuration with the current state and produce a plan of changes. This improves repeatability, review, and environment consistency. State must be protected and shared safely, and modules should be designed for reuse without hiding important behavior. I review plans carefully before applying changes, especially in production.

Must mention:
- Declarative infrastructure definition
- Version control and review
- Plan before apply
- State protection and collaboration
- Reusable modules

Common mistakes:
- Applying changes without reviewing the plan
- Committing secrets or sensitive state to a public repository

Follow-up questions:
- What is Terraform state?
- How do you manage remote state locking?

Tags: terraform, iac, infrastructure


## [DEVOPS] Monitoring and logging: How are metrics, logs, and traces different? (medium)
Question: How are metrics, logs, and traces different?

Expected answer: Metrics are numerical measurements over time, such as request rate, latency, and error percentage. Logs are timestamped records of individual events that provide detailed context. Traces show how a request moves across services and help identify where time is spent in a distributed system. They complement one another: metrics can alert on symptoms, while logs and traces help investigate causes. I would correlate them using consistent service and request identifiers.

Must mention:
- Metrics as aggregated measurements
- Logs as event records
- Traces across service boundaries
- Complementary investigation roles
- Correlation identifiers

Common mistakes:
- Using logs as a substitute for metrics-based alerting
- Ignoring trace context across service calls

Follow-up questions:
- What are the four golden signals?
- What is distributed tracing?

Tags: observability, metrics, logs, tracing


## [DEVOPS] Incident handling: What would you do during a production outage? (medium)
Question: What would you do during a production outage?

Expected answer: I would first confirm the impact, scope, and start time using monitoring and reports. I would communicate through the incident process, assign clear ownership, and prioritize restoring service safely. I would inspect recent deployments and infrastructure changes, then use logs, metrics, and traces to narrow down the cause. If a recent change is strongly implicated, I would consider a rollback or mitigation rather than making several untested changes. After recovery, I would document the timeline and run a blameless review with concrete preventive actions.

Must mention:
- Impact and scope
- Communication and ownership
- Evidence-based diagnosis
- Safe mitigation or rollback
- Post-incident review

Common mistakes:
- Making multiple speculative production changes at once
- Focusing on blame instead of recovery and learning

Follow-up questions:
- What information belongs in an incident timeline?
- How would you prioritize follow-up actions?

Tags: incident-management, production, troubleshooting

