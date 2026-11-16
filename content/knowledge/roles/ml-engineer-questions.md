---
category: ROLE
roleTag: ML_ENGINEER
topic: ML Engineer interview
---

## [ML_ENGINEER] ML fundamentals: Explain the bias-variance trade-off. (easy)
Question: Explain the bias-variance trade-off.

Expected answer: Bias is error from assumptions that are too simple to capture the underlying pattern, while variance is sensitivity to the particular training data. A high-bias model may underfit both training and validation data. A high-variance model may fit training data well but perform poorly on unseen data. The goal is to find a model and regularization level that generalize well. I use validation data and learning curves to understand the problem rather than judging only training accuracy.

Must mention:
- Bias and underfitting
- Variance and overfitting
- Generalization
- Validation data and learning curves

Common mistakes:
- Saying high bias means the model is too complex
- Choosing a model only from training performance

Follow-up questions:
- How can regularization affect bias and variance?
- What do learning curves reveal?

Tags: bias-variance, generalization, ml-fundamentals


## [ML_ENGINEER] Supervised and unsupervised learning: How do supervised and unsupervised learning differ? (easy)
Question: How do supervised and unsupervised learning differ?

Expected answer: Supervised learning uses labeled examples where the target outcome is known. It includes tasks such as classification and regression. Unsupervised learning works with data without target labels and looks for structure, such as clusters or lower-dimensional representations. The choice depends on the problem and the availability and quality of labels. Some practical systems combine both approaches or use self-supervised pretraining.

Must mention:
- Labeled versus unlabeled data
- Classification and regression
- Clustering and dimensionality reduction
- Data and task determine approach

Common mistakes:
- Saying unsupervised learning never has evaluation
- Confusing classification with clustering

Follow-up questions:
- What is semi-supervised learning?
- How would you evaluate clustering?

Tags: supervised-learning, unsupervised-learning, ml


## [ML_ENGINEER] Classic algorithms: How does a decision tree make predictions? (medium)
Question: How does a decision tree make predictions?

Expected answer: A decision tree repeatedly splits the data using feature-based rules. The algorithm chooses splits that improve a criterion, such as reducing impurity for classification or prediction error for regression. A prediction follows the rules from the root to a leaf. Trees are interpretable, but deep trees can overfit, so depth limits, minimum leaf sizes, and pruning can help. Ensembles such as random forests combine multiple trees to improve robustness.

Must mention:
- Recursive feature splits
- Impurity or error criterion
- Root-to-leaf prediction
- Overfitting controls
- Ensemble connection

Common mistakes:
- Claiming a tree always finds the globally optimal tree
- Ignoring overfitting in deep trees

Follow-up questions:
- What is Gini impurity?
- How does a random forest reduce variance?

Tags: decision-tree, random-forest, algorithms


## [ML_ENGINEER] Metrics: When would you prioritize precision over recall? (medium)
Question: When would you prioritize precision over recall?

Expected answer: Precision measures how many predicted positives are actually positive, while recall measures how many actual positives the model finds. I prioritize precision when false positives are especially costly, such as automatically blocking legitimate transactions. I prioritize recall when missing a true positive is more harmful, such as an initial medical screening step that is followed by expert review. The correct trade-off depends on business costs and the operating threshold. I would also inspect the confusion matrix and class balance.

Must mention:
- Precision definition
- Recall definition
- False-positive versus false-negative cost
- Threshold trade-off
- Confusion matrix

Common mistakes:
- Claiming one metric is always best
- Ignoring class imbalance and decision costs

Follow-up questions:
- How is F1 calculated?
- What does ROC-AUC tell you?

Tags: precision, recall, classification-metrics


## [ML_ENGINEER] Feature engineering: What is feature engineering and why is it important? (medium)
Question: What is feature engineering and why is it important?

Expected answer: Feature engineering transforms raw data into representations that help a model learn useful patterns. Examples include extracting date components, encoding categories, scaling numeric values, or creating domain-based aggregates. Good features can improve performance and make the problem easier for a model to learn. Transformations must be fitted using training data only to avoid leakage. I would compare feature sets through cross-validation and keep the pipeline reproducible.

Must mention:
- Transform raw inputs
- Domain knowledge
- Encoding, scaling, aggregates
- Avoid leakage
- Reproducible pipeline

Common mistakes:
- Calculating aggregates using future information
- Applying transformations inconsistently between train and inference

Follow-up questions:
- When is feature scaling important?
- How would you encode high-cardinality categories?

Tags: feature-engineering, preprocessing, ml


## [ML_ENGINEER] Data leakage: What is data leakage and how can you prevent it? (hard)
Question: What is data leakage and how can you prevent it?

Expected answer: Data leakage occurs when information unavailable at prediction time influences model training or evaluation. It can produce unrealistically strong validation results that fail in production. Leakage can happen through target-derived features, preprocessing performed before splitting, or random splitting of time-dependent data. I prevent it by defining the prediction time clearly, splitting data appropriately, and fitting preprocessing only on training folds. I also review features with domain experts for hidden future information.

Must mention:
- Information unavailable at prediction time
- Inflated evaluation results
- Target leakage and preprocessing leakage
- Time-aware splitting where needed
- Fit transforms within training folds

Common mistakes:
- Assuming a high validation score proves a model is good
- Scaling or imputing the full dataset before cross-validation

Follow-up questions:
- What is target leakage?
- How would you split time-series data?

Tags: data-leakage, validation, ml-pipeline


## [ML_ENGINEER] Cross-validation: Why do we use cross-validation? (medium)
Question: Why do we use cross-validation?

Expected answer: Cross-validation estimates how a model may perform on unseen data by repeating training and evaluation across different data splits. In k-fold cross-validation, the data is divided into k folds and each fold is used for validation once. The scores provide a more stable view than relying on a single split, especially when data is limited. The split strategy must match the data, so grouped or time-based data needs specialized splitting. A final untouched test set can still be reserved for the final evaluation.

Must mention:
- Repeated train-validation splits
- K-fold process
- More stable estimate
- Appropriate grouped or temporal split
- Untouched final test set

Common mistakes:
- Using random folds when records from the same entity leak across folds
- Tuning repeatedly on the final test set

Follow-up questions:
- What is stratified k-fold?
- What is nested cross-validation?

Tags: cross-validation, model-selection, evaluation


## [ML_ENGINEER] Deployment and monitoring: What should be monitored after deploying a machine-learning model? (medium)
Question: What should be monitored after deploying a machine-learning model?

Expected answer: I would monitor service health such as latency, errors, throughput, and resource usage alongside model-specific behavior. Data quality and feature distributions can reveal data drift, while changes in the relationship between features and outcomes may indicate concept drift. When labels arrive later, I would track performance metrics over time and compare them with a baseline. I would also monitor fairness or segment-level outcomes when relevant. There should be a rollback or retraining plan when agreed thresholds are breached.

Must mention:
- Service metrics
- Data and concept drift
- Delayed-label performance
- Segment-level checks
- Rollback and retraining plan

Common mistakes:
- Monitoring only server uptime
- Assuming drift automatically means accuracy has dropped

Follow-up questions:
- How would you detect data drift?
- How would you handle delayed ground-truth labels?

Tags: mlops, monitoring, deployment

