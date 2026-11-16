---
category: ROLE
roleTag: AI_ENGINEER
topic: AI Engineer interview
---

## [AI_ENGINEER] LLM basics: What are tokens and why do they matter in an LLM application? (easy)
Question: What are tokens and why do they matter in an LLM application?

Expected answer: Tokens are the units an LLM processes, and they may represent whole words, word fragments, punctuation, or other text units. Input prompts and generated responses consume tokens. Token counts matter because models have context limits and usage may affect latency and cost. I would estimate token usage for typical and worst-case requests rather than assuming character count equals token count. I would also leave room in the context window for the model's response.

Must mention:
- Tokenization units
- Input and output token usage
- Context-window limit
- Cost and latency implications

Common mistakes:
- Equating one token with one word
- Ignoring output tokens when estimating usage

Follow-up questions:
- What happens when a prompt exceeds the context window?
- Why can token counts differ across languages?

Tags: llm, tokens, context-window


## [AI_ENGINEER] Prompt engineering: How do you design a reliable prompt for a production use case? (medium)
Question: How do you design a reliable prompt for a production use case?

Expected answer: I begin with a clear task definition, the expected output format, and relevant constraints. I provide only the context the model needs and separate instructions from untrusted user-provided content. I include examples when they clarify the desired behavior, and I specify how the model should respond when information is missing. I then evaluate the prompt against representative and adversarial test cases rather than relying on a few successful examples.

Must mention:
- Clear task and constraints
- Relevant context
- Instruction/data separation
- Missing-information behavior
- Evaluation set

Common mistakes:
- Using vague instructions such as 'be smart'
- Assuming a prompt is reliable after one manual test

Follow-up questions:
- How would you reduce prompt injection risk?
- When are few-shot examples useful?

Tags: prompt-engineering, llm, evaluation


## [AI_ENGINEER] Embeddings and vector search: What are embeddings and how are they used in semantic search? (medium)
Question: What are embeddings and how are they used in semantic search?

Expected answer: An embedding is a numerical representation of content intended to capture useful semantic relationships. Text is converted into vectors, and a vector database or index can retrieve items that are close under a similarity measure. This allows search to find conceptually related content even when the wording differs. Retrieval quality depends on the embedding model, chunking, metadata filters, and the similarity metric. I would evaluate results using real queries and relevant relevance judgments.

Must mention:
- Vector representation
- Similarity-based retrieval
- Semantic matching beyond exact words
- Model, chunking, filters, metric
- Evaluate retrieval quality

Common mistakes:
- Assuming similar vectors guarantee factual correctness
- Ignoring metadata and retrieval evaluation

Follow-up questions:
- What is cosine similarity?
- Why should query and document embeddings use compatible models?

Tags: embeddings, vector-search, semantic-search


## [AI_ENGINEER] RAG: Explain the main stages of a RAG pipeline. (medium)
Question: Explain the main stages of a RAG pipeline.

Expected answer: A RAG pipeline first ingests source documents, cleans them, and splits them into chunks. It creates embeddings for those chunks and stores them with useful metadata in a searchable index. At query time, the system retrieves relevant chunks, may rerank them, and places selected evidence into the model's prompt. The model then generates an answer grounded in that context, ideally with citations or source references. I evaluate retrieval and answer quality separately because a good generator cannot reliably compensate for poor retrieval.

Must mention:
- Ingestion and chunking
- Embedding and indexing
- Retrieval and optional reranking
- Context construction and generation
- Separate retrieval and answer evaluation

Common mistakes:
- Treating RAG as only a vector database lookup
- Assuming retrieved text guarantees a correct answer

Follow-up questions:
- How do chunk size and overlap affect retrieval?
- What is reranking?

Tags: rag, retrieval, grounding


## [AI_ENGINEER] RAG vs fine-tuning: When would you choose RAG instead of fine-tuning? (medium)
Question: When would you choose RAG instead of fine-tuning?

Expected answer: I choose RAG when the model needs access to changing or private knowledge that should be retrieved at request time. It allows source documents to be updated without retraining the model and can provide traceable evidence. Fine-tuning is more appropriate when I need to adapt behavior, style, or task patterns using examples, rather than simply adding a changing knowledge base. The two approaches can also be combined. I would compare them using quality, data governance, latency, and maintenance requirements.

Must mention:
- RAG supplies external context at inference
- Fine-tuning adapts model behavior
- Freshness and traceability
- Can be combined
- Evaluate operational trade-offs

Common mistakes:
- Claiming fine-tuning is the best way to add frequently changing facts
- Treating RAG and fine-tuning as mutually exclusive

Follow-up questions:
- Can fine-tuning reduce hallucinations?
- How would you update a RAG knowledge base?

Tags: rag, fine-tuning, llm


## [AI_ENGINEER] Hallucination mitigation: How would you reduce hallucinations in an LLM-powered application? (medium)
Question: How would you reduce hallucinations in an LLM-powered application?

Expected answer: I would ground answers in trusted context and instruct the model to distinguish supported facts from missing information. I would constrain outputs with schemas where possible and validate important fields after generation. Retrieval quality, source freshness, and prompt design all matter, so I would test them independently. For high-impact actions, I would add deterministic checks or human review rather than trusting generated text alone. I would track unsupported claims through an evaluation set and production feedback.

Must mention:
- Grounding and trusted sources
- Abstention when evidence is missing
- Structured output and validation
- Deterministic checks or human review
- Ongoing evaluation

Common mistakes:
- Assuming a stronger prompt eliminates hallucinations
- Using model confidence language as proof of correctness

Follow-up questions:
- How would you measure groundedness?
- What should the system do when sources conflict?

Tags: hallucination, grounding, llm-safety


## [AI_ENGINEER] Tool use and agents: What is tool calling in an LLM application? (medium)
Question: What is tool calling in an LLM application?

Expected answer: Tool calling lets a model request a structured operation, such as looking up an order or running a calculation. The application validates the requested tool and arguments, executes the operation in a controlled environment, and returns the result to the model. The model can then use that result to form a response or decide on another step. I treat tool calls as untrusted requests and enforce authorization, input validation, timeouts, and audit logging outside the model. I also limit available tools to the minimum needed for the task.

Must mention:
- Structured tool request
- Application executes the tool
- Validate arguments and permissions
- Timeouts and audit logging
- Least privilege

Common mistakes:
- Letting the model directly bypass application authorization
- Executing arbitrary generated code without isolation

Follow-up questions:
- How do you prevent prompt injection through tool results?
- When should a human approve a tool action?

Tags: tool-calling, agents, security


## [AI_ENGINEER] Evaluation: How would you evaluate an LLM application before release? (medium)
Question: How would you evaluate an LLM application before release?

Expected answer: I would build a representative evaluation dataset from expected user tasks, edge cases, and known failure modes. I would measure task-specific outcomes such as retrieval relevance, factual support, format validity, and task completion rather than relying on one generic score. I would include human review for subjective quality and automated checks for repeatable properties. I would test latency, cost, safety, and robustness as well as answer quality. After release, I would monitor real-world failures and add them to the evaluation set.

Must mention:
- Representative test set
- Task-specific metrics
- Human and automated evaluation
- Latency, cost, and safety
- Production feedback loop

Common mistakes:
- Evaluating only with a few hand-picked prompts
- Treating an LLM judge as ground truth

Follow-up questions:
- What is pairwise evaluation?
- How would you evaluate retrieval separately from generation?

Tags: llm-evaluation, testing, production

