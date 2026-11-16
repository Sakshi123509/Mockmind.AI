---
category: ROLE
roleTag: QA_SDET
topic: QA / SDET interview
---

## [QA_SDET] Testing fundamentals: Differentiate smoke testing, sanity testing, and regression testing. (easy)
Question: Differentiate smoke testing, sanity testing, and regression testing.

Expected answer: Smoke testing is a broad, shallow check that the critical functions of a build work well enough for further testing. Sanity testing is a focused check around a specific change or fix. Regression testing checks that existing functionality has not been broken by recent changes. The exact use of smoke and sanity can vary between teams, so I would follow the project's definitions. I select the scope based on release risk and available test time.

Must mention:
- Smoke is broad and shallow
- Sanity is focused
- Regression checks existing behavior
- Terminology may vary
- Risk-based scope

Common mistakes:
- Treating all three as interchangeable
- Claiming one fixed industry definition applies to every team

Follow-up questions:
- When should regression tests run?
- What would you include in a smoke suite?

Tags: testing, smoke, sanity, regression


## [QA_SDET] Test design: What is equivalence partitioning and boundary value analysis? (medium)
Question: What is equivalence partitioning and boundary value analysis?

Expected answer: Equivalence partitioning divides inputs into groups expected to behave similarly, so one or a few representative values can test each group. Boundary value analysis focuses on values at and around the edges of valid and invalid ranges, where defects are common. For a field that accepts values from 1 to 100, I would test values such as 0, 1, 2, 99, 100, and 101. These techniques help create a compact but effective test set. I would combine them with risk-based scenarios for complex business rules.

Must mention:
- Input classes
- Representative values
- Boundary and adjacent values
- Compact test coverage
- Combine with risk analysis

Common mistakes:
- Testing only typical middle values
- Ignoring inclusive versus exclusive boundaries

Follow-up questions:
- What is decision table testing?
- How would you test a field with multiple constraints?

Tags: test-design, boundary-values, equivalence-partitioning


## [QA_SDET] Automation strategy: What makes a good candidate for test automation? (medium)
Question: What makes a good candidate for test automation?

Expected answer: A good automation candidate is repeatable, stable, valuable, and expensive to execute manually over time. Regression checks for critical user journeys are often strong candidates. I avoid automating a frequently changing flow before its behavior is stable, because maintenance can outweigh the benefit. I also consider test data, environment reliability, execution time, and how clearly failures can be diagnosed. Automation should support testing strategy, not replace exploratory testing or judgment.

Must mention:
- Repeatability and value
- Stable behavior
- Maintenance cost
- Test data and environment
- Exploratory testing still matters

Common mistakes:
- Automating every manual test indiscriminately
- Ignoring flaky tests and maintenance effort

Follow-up questions:
- Which tests belong at unit, API, and UI levels?
- How do you prioritize automation candidates?

Tags: test-automation, strategy, sdet


## [QA_SDET] API testing: What would you validate when testing a REST API? (medium)
Question: What would you validate when testing a REST API?

Expected answer: I would validate status codes, response structure, headers, and the correctness of returned data. I would test valid, invalid, missing, and boundary inputs, along with authentication and authorization behavior. I would also check pagination, filtering, sorting, and error responses where relevant. For state-changing operations, I would verify persistence and side effects, not just the immediate response. I include performance and security checks according to the API's risk and expected usage.

Must mention:
- Status and response schema
- Positive and negative inputs
- Authentication and authorization
- Persistence and side effects
- Pagination and non-functional checks

Common mistakes:
- Checking only status code 200
- Testing authenticated success but not forbidden or unauthorized cases

Follow-up questions:
- How would you test idempotency?
- How would you validate rate limiting?

Tags: api-testing, rest, sdet


## [QA_SDET] Selenium and UI automation: What is the Page Object Model? (medium)
Question: What is the Page Object Model?

Expected answer: The Page Object Model is a design pattern that represents a page or reusable UI component as an object. It keeps locators and interaction methods in one place, while test cases focus on business scenarios. This can reduce duplication and make UI changes easier to maintain. I avoid turning page objects into large collections of unrelated helper methods. I also use stable selectors and explicit waits rather than relying on arbitrary sleep calls.

Must mention:
- Page or component abstraction
- Locators and actions encapsulated
- Tests express business behavior
- Focused page objects
- Stable selectors and explicit waits

Common mistakes:
- Putting all assertions and test logic into one giant page object
- Using fixed sleeps as the main synchronization strategy

Follow-up questions:
- What is the difference between implicit and explicit waits?
- How do you choose robust locators?

Tags: selenium, page-object-model, ui-automation


## [QA_SDET] Flaky tests: How would you investigate a flaky automated test? (medium)
Question: How would you investigate a flaky automated test?

Expected answer: I would first determine whether the failure is intermittent, environment-specific, or caused by test data and ordering. I would inspect logs, screenshots, traces, timing, and the exact failing assertion. Common causes include race conditions, unstable selectors, shared state, and external service dependencies. I would fix the underlying synchronization or isolation issue rather than simply adding retries. Retries can help identify flakiness, but they should not hide a real defect.

Must mention:
- Reproduce and classify
- Inspect diagnostic artifacts
- Timing, selectors, shared state, dependencies
- Fix root cause
- Retries are not a substitute for a fix

Common mistakes:
- Adding long sleeps without understanding the race
- Increasing retries until failures disappear

Follow-up questions:
- How can tests be made independent?
- When are retries appropriate?

Tags: flaky-tests, debugging, automation


## [QA_SDET] CI testing: How would you integrate automated tests into CI? (medium)
Question: How would you integrate automated tests into CI?

Expected answer: I would run fast unit tests early and then execute integration or API tests as the build progresses. Critical smoke tests can run after deployment to a test environment, while broader regression suites may run in parallel or on a scheduled cadence. The pipeline should publish test reports and diagnostic artifacts so failures are actionable. I would define clear quality gates and distinguish product failures from infrastructure failures. Test data and secrets must be managed safely in the CI environment.

Must mention:
- Fast feedback order
- Unit, integration, smoke, regression
- Reports and artifacts
- Quality gates
- Safe test data and secrets

Common mistakes:
- Running only UI tests in every pipeline stage
- Failing the pipeline without preserving useful diagnostics

Follow-up questions:
- How do you parallelize tests safely?
- What should happen when a test environment is unavailable?

Tags: ci, test-pipeline, automation


## [QA_SDET] Performance testing: Differentiate load, stress, and spike testing. (medium)
Question: Differentiate load, stress, and spike testing.

Expected answer: Load testing checks system behavior under an expected or forecast workload. Stress testing pushes beyond normal capacity to understand breaking points and recovery behavior. Spike testing applies a sudden increase or decrease in traffic to see how the system responds to abrupt changes. I define realistic user journeys, workload profiles, and success criteria before running tests. I monitor latency percentiles, throughput, errors, and resource utilization rather than relying only on average response time.

Must mention:
- Expected workload for load
- Beyond capacity for stress
- Sudden traffic change for spike
- Realistic workload and criteria
- Latency percentiles and resource metrics

Common mistakes:
- Using average latency as the only metric
- Running tests without controlling environment or workload

Follow-up questions:
- What is soak testing?
- Why are p95 and p99 latency useful?

Tags: performance-testing, load, stress, spike

