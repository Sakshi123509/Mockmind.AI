// Core ("must") and nice-to-have skills per role. Matching is case-insensitive and word-bounded.
// Edit these lists to tune the scoring: it is the main thing that makes the score role-specific.
export type Kw = { label: string; re: RegExp; w: number };
export type RoleSet = { must: Kw[]; nice: Kw[] };

const k = (label: string, pattern: string): Kw => ({
  label,
  w: 1,
  re: new RegExp(`(?<![a-z0-9])(?:${pattern})(?![a-z0-9])`, "i"),
});

const GIT = k("Git", "git|github|gitlab");
const REST = k("REST APIs", "rest(?:ful)?|apis?");
const SQL = k("SQL / databases", "sql|mysql|postgres(?:ql)?|dbms|oracle");
const TS = k("TypeScript", "typescript");
const DOCKER = k("Docker", "docker|containeri[sz]");
const CLOUD = k("Cloud (AWS / Azure / GCP)", "aws|azure|gcp|google cloud|cloud");
const CICD = k("CI/CD", "ci/?cd|github actions|jenkins|gitlab ci|circleci|azure devops");
const NODE = k("Node.js", "node(?:\\.?js)?");
const REACT = k("React", "react(?:\\.?js)?");
const PY = k("Python", "python");
const PANDAS = k("pandas", "pandas");
const NUMPY = k("NumPy", "numpy");
const OOP = k("OOP", "oops?|object[- ]oriented");
const DSA = k("Data structures & algorithms", "dsa|data structures?|algorithms?");
const AGILE = k("Agile / Scrum", "agile|scrum");

export const ROLE_KEYWORDS: Record<string, RoleSet> = {
  "SDE (general)": {
    must: [
      DSA, OOP, SQL, GIT, REST,
      k("Programming language", "java(?!script)|python|c\\+\\+|javascript|typescript|golang|kotlin"),
      k("Operating systems", "os|operating systems?"),
      k("Computer networks", "computer networks?|networking"),
      k("Problem solving", "problem[- ]solving"),
    ],
    nice: [
      k("System design", "system design|low[- ]level design|high[- ]level design|scalab(?:le|ility)"),
      k("Testing", "unit tests?|jest|junit|pytest|mocha|testing"),
      DOCKER, CLOUD, CICD, TS, AGILE,
    ],
  },
  "Frontend Developer": {
    must: [
      k("HTML", "html5?"), k("CSS", "css3?|sass|scss|tailwind"),
      k("JavaScript", "javascript|es6|ecmascript"), REACT,
      k("Responsive design", "responsive|mobile[- ]first|media quer(?:y|ies)"),
      GIT, k("API integration", "rest(?:ful)?|apis?|fetch|axios"), TS,
    ],
    nice: [
      k("Next.js", "next\\.?js"),
      k("Tailwind / UI libraries", "tailwind|bootstrap|material[- ]ui|mui|chakra|shadcn"),
      k("State management", "redux|zustand|context api|recoil|mobx"),
      k("Frontend testing", "jest|cypress|vitest|testing library|playwright|enzyme"),
      k("Accessibility", "accessibility|a11y|aria|wcag"),
      k("Web performance", "lighthouse|web vitals|lazy[- ]load(?:ing)?|code[- ]splitting|performance"),
      k("Build tools", "webpack|vite|babel"),
    ],
  },
  "MERN Stack Developer": {
    must: [
      k("MongoDB", "mongo(?:db)?|mongoose"), k("Express", "express(?:\\.?js)?"), REACT, NODE, REST,
      k("JavaScript", "javascript|es6"), GIT,
      k("Authentication", "jwt|oauth|authentication|clerk|passport|bcrypt|auth0"),
    ],
    nice: [
      k("State management", "redux|zustand|context api"), TS, DOCKER,
      k("Testing", "jest|mocha|chai|supertest|cypress"),
      k("Deployment", "vercel|netlify|render|heroku|aws|railway|deployed|deployment"),
      CICD, k("WebSockets", "websockets?|socket\\.io"),
    ],
  },
  "Java Full Stack Developer": {
    must: [
      k("Java", "java(?!script)"), k("Spring Boot", "spring(?: boot)?"),
      k("Hibernate / JPA", "hibernate|jpa|spring data"), SQL, REST, OOP, GIT,
      k("Frontend (React / Angular)", "react|angular|vue|html|thymeleaf|jsp"),
    ],
    nice: [
      k("Microservices", "microservices?"), k("Maven / Gradle", "maven|gradle"),
      k("JUnit / Mockito", "junit|mockito|testng"), DOCKER, CLOUD,
      k("Kafka / RabbitMQ", "kafka|rabbitmq|activemq"),
      k("Spring Security / JWT", "spring security|jwt|oauth"),
      k("Multithreading", "multithreading|concurrency|threads?"),
    ],
  },
  "Backend Developer": {
    must: [
      REST, SQL,
      k("A backend language", "node(?:\\.?js)?|python|java(?!script)|golang|c#|\\.net|php|ruby"),
      k("Authentication", "jwt|oauth|authentication|authorization|session"), GIT,
      k("Database design", "schemas?|data model(?:l?ing)?|normali[sz]ation|orm|prisma|sequelize|mongoose|erd"),
      k("Middleware / validation", "middleware|validation|error handling"),
    ],
    nice: [
      DOCKER, k("Caching (Redis)", "redis|memcached|caching"),
      k("Message queues", "kafka|rabbitmq|sqs|message queue"), k("Microservices", "microservices?"),
      k("Testing", "unit tests?|jest|junit|pytest|mocha|testing"), CICD, CLOUD,
      k("System design", "system design|scalab(?:le|ility)"),
      k("NoSQL", "mongo(?:db)?|dynamodb|cassandra"),
    ],
  },
  "AI Engineer": {
    must: [
      PY,
      k("LLMs", "llms?|large language models?|gpt|llama|groq|openai|gemini|claude"),
      k("RAG", "rag|retrieval[- ]augmented"),
      k("Prompt engineering", "prompt[- ]?engineer(?:ing|ed)?|prompting"),
      k("Vector databases", "pinecone|faiss|chroma|weaviate|pgvector|qdrant|milvus|vector (?:db|database|search|store)"),
      k("Embeddings", "embeddings?"),
      k("APIs / serving", "rest(?:ful)?|apis?|fastapi|flask"), GIT,
    ],
    nice: [
      k("LangChain / LlamaIndex", "langchain|llama[- ]?index"),
      k("Fine-tuning", "fine[- ]tun(?:e|ing)|lora|peft"),
      k("Evaluation", "evaluation|evals?|benchmark"),
      k("Hugging Face", "hugging ?face|transformers"), DOCKER,
      k("Agents / tool use", "agents?|agentic|tool use|function calling"),
      k("Deployment", "deploy(?:ed|ment)?|vercel|aws|gcp|azure|streamlit"),
    ],
  },
  "ML Developer": {
    must: [
      PY, k("Machine learning", "machine learning|ml"), k("scikit-learn", "scikit[- ]learn|sklearn"),
      PANDAS, NUMPY,
      k("Model evaluation", "precision(?! agriculture)|recall|f1|accuracy|roc|auc|cross[- ]validation|confusion matrix"),
      SQL, GIT,
    ],
    nice: [
      k("Deep learning", "deep learning|neural networks?|cnn|rnn|lstm"),
      k("TensorFlow / PyTorch", "tensorflow|pytorch|keras"),
      k("Feature engineering", "feature engineering|feature selection"),
      k("MLOps", "mlops|mlflow|model deployment|kubeflow"), k("Jupyter / Colab", "jupyter|colab"),
      k("Computer vision / NLP", "computer vision|nlp|natural language|opencv|mobilenet"), DOCKER,
    ],
  },
  "DevOps Engineer": {
    must: [
      k("Linux", "linux|ubuntu|bash"), DOCKER, GIT, CICD,
      k("Cloud (AWS / Azure / GCP)", "aws|azure|gcp|google cloud|ec2|s3"),
      k("Kubernetes", "kubernetes|k8s|helm"), k("Scripting", "bash|shell|python|powershell"),
      k("Monitoring", "prometheus|grafana|monitoring|datadog|cloudwatch|elk"),
    ],
    nice: [
      k("Infrastructure as code", "terraform|cloudformation|pulumi|infrastructure as code|iac"),
      k("Configuration management", "ansible|chef|puppet"),
      k("Networking", "networking|dns|load balanc(?:er|ing)|nginx|tcp"),
      k("Security", "security|iam|vault|ssl|tls"),
      k("Git workflows", "branching|pull requests?|merge conflicts?"),
    ],
  },
  "Data Analyst": {
    must: [
      SQL, k("Excel", "excel|spreadsheets?|google sheets|pivot"), PY, PANDAS,
      k("Data visualization", "tableau|power ?bi|matplotlib|seaborn|plotly|dashboards?|data visuali[sz]ation|looker"),
      k("Statistics", "statistics|statistical|hypothesis|regression|probability"),
      k("Data cleaning", "data cleaning|data cleansing|data wrangling|data preprocessing|etl"),
    ],
    nice: [
      NUMPY, k("A/B testing", "a/?b test(?:ing|s)?"),
      k("Insights / reporting", "insights?|stakeholders?|reporting|kpis?"),
      k("Machine learning", "machine learning|scikit[- ]learn"),
      k("Google Analytics", "google analytics|ga4"),
      k("Big data", "spark|hadoop|bigquery|snowflake"),
    ],
  },
  "Python Developer": {
    must: [
      PY, OOP, SQL, GIT, REST,
      k("Web framework", "flask|django|fastapi"), DSA,
    ],
    nice: [
      k("pandas / NumPy", "pandas|numpy"), k("Testing", "pytest|unittest|tdd"), DOCKER,
      k("Async / Celery", "celery|asyncio|async"), k("PostgreSQL", "postgres(?:ql)?"), CLOUD, CICD,
    ],
  },
  "Android Developer": {
    must: [
      k("Kotlin / Java", "kotlin|java(?!script)"), k("Android SDK", "android(?: studio| sdk)?"),
      k("UI toolkit", "jetpack compose|xml|material design|layouts?"),
      k("Architecture", "mvvm|mvp|clean architecture|viewmodel"),
      k("Networking (Retrofit)", "retrofit|okhttp|rest(?:ful)?|apis?"), GIT,
      k("Local storage", "room|sqlite|sharedpreferences|datastore"),
    ],
    nice: [
      k("Coroutines / Flow", "coroutines?|kotlin flow|rxjava"), k("Firebase", "firebase"),
      k("Dependency injection", "hilt|dagger|koin|dependency injection"),
      k("Testing", "junit|espresso|mockito"), k("Play Store", "play store|google play"),
      k("Material Design", "material design"), CICD,
    ],
  },
  "QA / SDET": {
    must: [
      k("Test design", "test cases?|test plans?|test scenarios?|test strategy"),
      k("Manual testing", "manual testing|exploratory|regression testing|smoke testing"),
      k("Test automation", "selenium|cypress|playwright|appium|test automation|automation testing"),
      k("API testing", "postman|rest assured|restassured|api testing"), SQL, GIT,
      k("Bug tracking", "jira|bug tracking|defect|bug reports?"),
    ],
    nice: [
      k("Test frameworks", "testng|junit|pytest|cucumber|bdd|robot framework"), CICD,
      k("Programming", "java(?!script)|python|javascript"), AGILE,
      k("Performance testing", "jmeter|load testing|performance testing|k6"), DOCKER,
    ],
  },
};

// the defining skills of a role count double or triple in the coverage figure
const ANCHORS: Record<string, Record<string, number>> = {
  "Frontend Developer": { JavaScript: 2, React: 2 },
  "MERN Stack Developer": { MongoDB: 2, Express: 2, React: 2, "Node.js": 2 },
  "Java Full Stack Developer": { Java: 3, "Spring Boot": 3 },
  "Backend Developer": { "A backend language": 2, "SQL / databases": 2, "REST APIs": 2 },
  "AI Engineer": { LLMs: 2, RAG: 2, Python: 2 },
  "ML Developer": { "Machine learning": 2, "scikit-learn": 2 },
  "DevOps Engineer": { Docker: 2, "CI/CD": 2, Kubernetes: 2, "Cloud (AWS / Azure / GCP)": 2 },
  "Data Analyst": { "SQL / databases": 2, Excel: 2, "Data visualization": 2 },
  "Python Developer": { Python: 3, "Web framework": 2 },
  "Android Developer": { "Kotlin / Java": 3, "Android SDK": 3 },
  "QA / SDET": { "Test automation": 2, "Test design": 2 },
};

export const keywordsFor = (role: string): RoleSet => {
  const set = ROLE_KEYWORDS[role] ?? ROLE_KEYWORDS["SDE (general)"];
  const a = ANCHORS[role] ?? {};
  return {
    must: set.must.map((x) => ({ ...x, w: a[x.label] ?? 1 })),
    nice: set.nice,
  };
};