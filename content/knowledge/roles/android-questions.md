---
category: ROLE
roleTag: ANDROID
topic: Android interview
---

## [ANDROID] Android fundamentals: What are the main Android application components? (easy)
Question: What are the main Android application components?

Expected answer: The main Android application components are activities, services, broadcast receivers, and content providers. Activities represent user-facing screens, while services perform work that can continue without a direct UI, subject to modern background execution limits. Broadcast receivers respond to broadcast events, and content providers expose structured data through a standard interface. Components are declared and configured through the app manifest or registered in code where appropriate. I choose components based on lifecycle and platform requirements.

Must mention:
- Activity
- Service
- Broadcast receiver
- Content provider
- Manifest and lifecycle

Common mistakes:
- Treating a service as an unrestricted background thread
- Assuming every component must have its own process

Follow-up questions:
- What is an intent?
- What is the role of AndroidManifest.xml?

Tags: android, components, fundamentals


## [ANDROID] Activity lifecycle: Explain the Android activity lifecycle. (medium)
Question: Explain the Android activity lifecycle.

Expected answer: An activity moves through lifecycle callbacks as it is created, becomes visible, enters the foreground, loses focus, and is stopped or destroyed. Common callbacks include onCreate, onStart, onResume, onPause, onStop, and onDestroy. I use these callbacks to initialize UI, start or pause foreground-related work, and release resources at appropriate times. I do not assume onDestroy is guaranteed in every process-termination scenario. Important UI state should be saved and restored using suitable lifecycle-aware mechanisms.

Must mention:
- Lifecycle callback sequence
- Visible versus foreground states
- Resource management
- onDestroy not guaranteed on process kill
- State restoration

Common mistakes:
- Doing all work in onCreate without lifecycle awareness
- Assuming activity destruction always calls onDestroy

Follow-up questions:
- What is the difference between onPause and onStop?
- How do you preserve state across configuration changes?

Tags: android, activity-lifecycle, lifecycle


## [ANDROID] Intents: What is the difference between explicit and implicit intents? (easy)
Question: What is the difference between explicit and implicit intents?

Expected answer: An explicit intent names the component that should handle it, commonly to navigate to a specific activity within the app. An implicit intent describes an action and optional data, allowing Android to find a component that can handle it. Implicit intents are useful for actions such as opening a web page or sharing content with another app. I validate external input and use the appropriate exported-component and permission settings. I also handle the case where no application can resolve the intent.

Must mention:
- Explicit names target component
- Implicit describes action and data
- Use cases
- Exported-component and permission considerations
- Handle unresolved intent

Common mistakes:
- Assuming implicit intents always open a specific app
- Exposing internal components unnecessarily

Follow-up questions:
- What is an intent filter?
- How do you share a file securely between apps?

Tags: android, intents, navigation


## [ANDROID] Jetpack and architecture: What is the role of ViewModel in Android architecture? (medium)
Question: What is the role of ViewModel in Android architecture?

Expected answer: A ViewModel stores and manages UI-related state in a lifecycle-conscious way. It can survive configuration changes such as screen rotation, so the UI does not need to reload all state from scratch. The activity or composable observes state and renders it, while the ViewModel coordinates business logic through repositories or use cases. A ViewModel should not hold references to views, activities, or other lifecycle-bound UI objects. I use saved-state mechanisms for small state that must survive process recreation.

Must mention:
- UI-related state holder
- Survives configuration changes
- Separates UI and business coordination
- Avoid view or activity references
- Saved state for process recreation

Common mistakes:
- Claiming ViewModel survives every process death automatically
- Storing Activity or View references in ViewModel

Follow-up questions:
- How does StateFlow work with a ViewModel?
- What is the role of a repository?

Tags: android, viewmodel, architecture


## [ANDROID] Kotlin: What is the difference between val and var in Kotlin? (medium)
Question: What is the difference between val and var in Kotlin?

Expected answer: val declares a read-only reference that cannot be reassigned after initialization, while var declares a mutable reference that can be reassigned. A val reference does not make the object itself immutable, so a mutable object referenced by val may still change internally. I prefer val by default because it makes reassignment explicit and reduces accidental state changes. I use var only when the variable genuinely needs a new value.

Must mention:
- val read-only binding
- var reassignable binding
- Object mutability is separate
- Prefer val where possible

Common mistakes:
- Saying val makes the referenced object immutable
- Using var for every declaration

Follow-up questions:
- What is a const val?
- How does lateinit differ from lazy?

Tags: kotlin, val, var


## [ANDROID] Coroutines: Why use Kotlin coroutines in Android development? (medium)
Question: Why use Kotlin coroutines in Android development?

Expected answer: Coroutines provide a structured way to write asynchronous code without deeply nested callbacks. They allow work to suspend and resume without blocking the underlying thread. In Android, I use lifecycle-aware coroutine scopes so work can be cancelled when its owner is no longer active. I also choose dispatchers appropriately for main-thread, I/O, and CPU-intensive work. Cancellation and exception propagation should be designed deliberately rather than ignored.

Must mention:
- Structured concurrency
- Suspension is not thread blocking
- Lifecycle-aware scopes
- Appropriate dispatchers
- Cancellation and error handling

Common mistakes:
- Treating suspend as automatically running on a background thread
- Launching unmanaged global coroutines for UI work

Follow-up questions:
- What is the difference between launch and async?
- What does withContext do?

Tags: kotlin, coroutines, asynchronous


## [ANDROID] Persistence: How would you store data locally in an Android app? (medium)
Question: How would you store data locally in an Android app?

Expected answer: I choose local storage based on the data's size, structure, sensitivity, and access pattern. DataStore is suitable for small preference-like or typed settings, while Room provides an abstraction over SQLite for structured relational data. Files can be used for larger unstructured content, with appropriate app-specific storage and permissions. Sensitive values require careful protection and should not be stored as ordinary plaintext preferences. I also plan migrations and offline synchronization behavior where needed.

Must mention:
- DataStore for preferences
- Room for structured data
- Files for unstructured content
- Protect sensitive data
- Migrations and sync

Common mistakes:
- Using shared preferences for every type of data without considering alternatives
- Storing secrets in plaintext local storage

Follow-up questions:
- When would you use Room over DataStore?
- How would you handle a database schema migration?

Tags: android, room, datastore, storage


## [ANDROID] Testing: How would you test an Android application? (medium)
Question: How would you test an Android application?

Expected answer: I use unit tests for business logic and ViewModel behavior because they are fast and focused. Instrumented tests run on a device or emulator and are useful for verifying integration with Android framework components. UI tests can validate important user journeys and accessibility behavior. I isolate external dependencies, use deterministic test data, and cover lifecycle and configuration changes where relevant. The test pyramid helps balance fast feedback with confidence in end-to-end behavior.

Must mention:
- Unit tests
- Instrumented tests
- UI tests
- Deterministic data and isolation
- Lifecycle and user journey coverage

Common mistakes:
- Relying only on manual testing
- Making every test an expensive end-to-end UI test

Follow-up questions:
- What is the difference between local and instrumented tests?
- How would you test a ViewModel that uses a Flow?

Tags: android, testing, instrumentation

