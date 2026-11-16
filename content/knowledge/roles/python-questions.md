---
category: ROLE
roleTag: PYTHON
topic: Python interview
---

## [PYTHON] Python fundamentals: What are Python's main built-in collection types? (easy)
Question: What are Python's main built-in collection types?

Expected answer: Python commonly uses lists, tuples, sets, and dictionaries to organize data. Lists are ordered and mutable, tuples are ordered and immutable, sets store unique elements, and dictionaries map keys to values. The choice depends on whether order, uniqueness, mutability, or key-based lookup is important. I also consider the expected operations and readability rather than choosing a type only by habit.

Must mention:
- List, tuple, set, dict
- Mutability differences
- Uniqueness and key-value mapping
- Choose based on operations

Common mistakes:
- Calling tuples completely immutable when they contain mutable objects
- Assuming sets preserve list-style indexing

Follow-up questions:
- When would you use a set for membership checks?
- What types can be dictionary keys?

Tags: python, collections, fundamentals


## [PYTHON] Python functions: What is the difference between *args and **kwargs? (medium)
Question: What is the difference between *args and **kwargs?

Expected answer: *args collects extra positional arguments into a tuple. **kwargs collects extra keyword arguments into a dictionary. They are useful when writing flexible functions or wrappers, but I still prefer explicit parameters when the function contract is known. They can also be used when forwarding arguments to another function. Parameter order matters when combining ordinary parameters, variadic positional arguments, and keyword-only parameters.

Must mention:
- *args tuple
- **kwargs dictionary
- Flexible function signatures
- Argument forwarding
- Parameter ordering

Common mistakes:
- Saying args and kwargs are reserved parameter names
- Using variadic arguments to hide an unclear API

Follow-up questions:
- What is a keyword-only argument?
- How do you unpack a list and dictionary into a call?

Tags: python, functions, args, kwargs


## [PYTHON] Mutability: Why can mutable default arguments cause bugs in Python? (medium)
Question: Why can mutable default arguments cause bugs in Python?

Expected answer: Default argument expressions are evaluated once when the function is defined, not each time it is called. If the default is a mutable object such as a list, changes can persist between calls. This can create surprising shared state across invocations. A common solution is to use None as the default and create a new list inside the function. I would also explain that this behavior is about object reuse, not a special property of lists alone.

Must mention:
- Defaults evaluated at function definition
- Mutable object reused
- State persists across calls
- Use None sentinel and create object inside

Common mistakes:
- Assuming defaults are recreated on each call
- Using an empty list as a default for accumulating per-call data

Follow-up questions:
- Do default arguments behave the same for immutable values?
- How would you test this bug?

Tags: python, mutability, default-arguments


## [PYTHON] Iterators and generators: What is the difference between an iterator and a generator? (medium)
Question: What is the difference between an iterator and a generator?

Expected answer: An iterator is an object that implements the iterator protocol, including __iter__ and __next__. A generator is a convenient way to create an iterator using a function with yield or a generator expression. Generators produce values lazily, which can reduce memory use when processing large sequences. They are usually consumed once, so I avoid assuming a generator can be restarted. I use them for streaming transformations and pipelines.

Must mention:
- Iterator protocol
- Generator uses yield
- Lazy evaluation
- Memory efficiency
- Single-pass behavior

Common mistakes:
- Claiming every iterable is an iterator
- Trying to reuse an exhausted generator

Follow-up questions:
- What is the difference between iterable and iterator?
- What does yield from do?

Tags: python, iterators, generators


## [PYTHON] Exceptions: How should exceptions be handled in Python? (medium)
Question: How should exceptions be handled in Python?

Expected answer: I catch exceptions at a level where I can take meaningful action or add useful context. I prefer catching specific exception types rather than using a broad except that hides unrelated problems. I use finally or context managers for cleanup, and I preserve the original exception when re-raising with additional context. Logging should include useful diagnostic information without exposing secrets. I do not use exceptions as a substitute for ordinary control flow when a simple condition is clearer.

Must mention:
- Catch specific exceptions
- Handle at meaningful boundary
- finally and context managers
- Preserve traceback/context
- Safe diagnostic logging

Common mistakes:
- Using bare except and silently passing
- Logging passwords, tokens, or sensitive payloads

Follow-up questions:
- What is the purpose of else in try/except?
- How does a context manager help with cleanup?

Tags: python, exceptions, error-handling


## [PYTHON] OOP: What is the purpose of __init__ and self in a Python class? (medium)
Question: What is the purpose of __init__ and self in a Python class?

Expected answer: __init__ initializes an instance after it has been created. The first parameter of an instance method is conventionally named self and refers to the particular object receiving the method call. Instance attributes are commonly assigned through self inside __init__. Python passes the instance automatically when an instance method is called. I distinguish instance attributes from class attributes because class attributes are shared through the class unless shadowed.

Must mention:
- Initialization method
- self refers to instance
- Instance attributes
- Automatic instance binding
- Class versus instance attributes

Common mistakes:
- Calling __init__ the object constructor in the strict allocation sense
- Treating self as a Python keyword

Follow-up questions:
- What is __new__?
- How do class methods differ from static methods?

Tags: python, oop, classes


## [PYTHON] Libraries and environments: Why should Python projects use virtual environments? (medium)
Question: Why should Python projects use virtual environments?

Expected answer: A virtual environment isolates a project's installed packages from other projects and the system Python environment. This helps prevent dependency conflicts when applications require different library versions. I create an environment for the project, install dependencies from a declared requirements or project configuration file, and keep the environment itself out of version control. Reproducibility also requires pinning or constraining dependencies appropriately. In team projects, I document the supported Python version and setup steps.

Must mention:
- Dependency isolation
- Avoid conflicts
- Declared dependencies
- Do not commit environment directory
- Reproducible setup

Common mistakes:
- Installing every dependency globally
- Assuming a virtual environment alone guarantees fully reproducible builds

Follow-up questions:
- What is the difference between venv and pip?
- What is a lock file used for?

Tags: python, venv, dependencies


## [PYTHON] Testing: How would you test a Python function? (medium)
Question: How would you test a Python function?

Expected answer: I would identify the function's expected behavior and write tests for normal inputs, boundary values, and invalid inputs. Unit tests should be focused and deterministic, with external dependencies replaced by fakes or mocks when appropriate. I use assertions to check outputs and side effects, and I make sure failures produce useful messages. I also include regression tests when fixing a bug. For integration behavior, I add tests that exercise the real components together in a controlled environment.

Must mention:
- Expected behavior and edge cases
- Unit test isolation
- Assertions and deterministic tests
- Mocks or fakes for external dependencies
- Regression and integration tests

Common mistakes:
- Testing only the happy path
- Mocking so much that the test no longer checks real behavior

Follow-up questions:
- What is the difference between a mock and a stub?
- How do you test code that calls an external API?

Tags: python, testing, pytest

