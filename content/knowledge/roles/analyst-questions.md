---
category: ROLE
roleTag: ANALYST
topic: Analyst interview
---

## [ANALYST] SQL: What is the difference between WHERE and HAVING? (easy)
Question: What is the difference between WHERE and HAVING?

Expected answer: WHERE filters individual rows before grouping and aggregation. HAVING filters groups after GROUP BY has created them. For example, I would use WHERE to limit records to a date range and HAVING to keep only customers whose total order value exceeds a threshold. Using WHERE for row-level filtering early can also reduce the data that needs to be grouped. I would be careful not to confuse an aggregate condition with a row condition.

Must mention:
- WHERE filters rows
- HAVING filters groups
- GROUP BY relationship
- Example with aggregate condition

Common mistakes:
- Saying HAVING always replaces WHERE
- Using aggregate functions in WHERE in standard SQL

Follow-up questions:
- Can HAVING be used without GROUP BY?
- What is the logical query processing order?

Tags: sql, where, having


## [ANALYST] SQL: What are window functions and when would you use them? (medium)
Question: What are window functions and when would you use them?

Expected answer: Window functions calculate values across a related set of rows while keeping the individual rows in the result. They use an OVER clause that can define partitions and ordering. I use them for ranking, running totals, moving averages, and comparing a row with a previous or next row. Unlike GROUP BY, they do not collapse each group into one output row. I would choose the partition and ordering carefully because they define the calculation's meaning.

Must mention:
- OVER clause
- PARTITION BY and ORDER BY
- Retain individual rows
- Ranking and running calculations
- Difference from GROUP BY

Common mistakes:
- Using GROUP BY when row-level detail must remain
- Forgetting deterministic ordering for row-based calculations

Follow-up questions:
- What is the difference between ROW_NUMBER and RANK?
- How would you calculate a running total?

Tags: sql, window-functions, analytics


## [ANALYST] Excel: When would you use a pivot table in Excel? (easy)
Question: When would you use a pivot table in Excel?

Expected answer: A pivot table summarizes a dataset by grouping fields into rows and columns and calculating values such as sums or counts. It is useful for quickly exploring patterns across categories, dates, or business segments. I first make sure the source data has clear headers and consistent columns, with one record per row where possible. I then choose the correct aggregation and check that filters do not hide important records. I may use slicers or charts to make the summary easier to explore.

Must mention:
- Summarize and group data
- Rows, columns, values, filters
- Clean tabular source
- Correct aggregation
- Validate filters and totals

Common mistakes:
- Building a pivot from inconsistent source data
- Assuming the default aggregation is always correct

Follow-up questions:
- How do you refresh a pivot table?
- When would you use SUMIFS instead?

Tags: excel, pivot-table, data-analysis


## [ANALYST] Statistics: What does a p-value mean in hypothesis testing? (medium)
Question: What does a p-value mean in hypothesis testing?

Expected answer: A p-value is the probability, assuming the null hypothesis and model assumptions are true, of observing a result at least as extreme as the one obtained. It is not the probability that the null hypothesis is true. I compare it with a significance level chosen before analysis, while also considering effect size and practical importance. A small p-value can indicate evidence against the null, but it does not prove a meaningful business impact. I would also report uncertainty and limitations.

Must mention:
- Conditional probability under null
- Not probability null is true
- Compare with preselected alpha
- Effect size and practical significance
- Assumptions and uncertainty

Common mistakes:
- Saying p-value is the chance results happened by luck
- Treating statistical significance as business significance

Follow-up questions:
- What is a Type I error?
- What is a confidence interval?

Tags: statistics, hypothesis-testing, p-value


## [ANALYST] Data cleaning: How would you handle missing values in a dataset? (medium)
Question: How would you handle missing values in a dataset?

Expected answer: I would first measure how much data is missing and check whether missingness is concentrated in particular groups or fields. The right treatment depends on why values are missing and how the variable is used. Options include correcting the source, removing records when justified, or imputing values using a suitable method. I would preserve an indicator when missingness itself may carry information. Any imputation parameters should be learned from training data only when building a predictive model.

Must mention:
- Profile missingness
- Understand why values are missing
- Choose removal or imputation carefully
- Missingness indicator when useful
- Avoid leakage in model pipelines

Common mistakes:
- Replacing every missing value with zero automatically
- Dropping rows without checking the impact

Follow-up questions:
- What is the difference between MCAR, MAR, and MNAR?
- How would you impute a skewed numeric variable?

Tags: data-cleaning, missing-values, data-quality


## [ANALYST] Visualization: How do you choose an appropriate chart for a business question? (medium)
Question: How do you choose an appropriate chart for a business question?

Expected answer: I start with the question and the type of comparison the audience needs to make. A line chart is often useful for trends over time, while bars work well for comparing categories. A scatter plot can reveal relationships between two numeric variables, and a histogram shows a distribution. I keep labels, scales, and units clear and avoid visual effects that distort comparisons. I also highlight the main insight without hiding uncertainty or important segments.

Must mention:
- Question-first chart choice
- Line, bar, scatter, histogram use cases
- Clear labels and units
- Avoid misleading scales and decoration
- Show uncertainty or segments when relevant

Common mistakes:
- Choosing charts for appearance rather than analytical purpose
- Using truncated axes without making them clear

Follow-up questions:
- When would you use a box plot?
- How can dual axes mislead?

Tags: data-visualization, charts, business-insights


## [ANALYST] A/B testing: How would you explain an A/B test to a business stakeholder? (medium)
Question: How would you explain an A/B test to a business stakeholder?

Expected answer: An A/B test randomly assigns eligible users to two experiences so we can estimate the effect of a change. Before running it, I define the primary metric, guardrail metrics, target population, and decision rule. Randomization helps balance other factors, but I still check sample-ratio mismatch and whether the experiment ran as intended. I avoid repeatedly checking results and stopping early without a valid sequential method. At the end, I explain both statistical uncertainty and the practical size of the effect.

Must mention:
- Random assignment
- Primary and guardrail metrics
- Population and decision rule
- Experiment integrity checks
- Uncertainty and practical effect

Common mistakes:
- Changing multiple major variables without a design
- Stopping as soon as a favorable p-value appears

Follow-up questions:
- What is sample-ratio mismatch?
- What is a guardrail metric?

Tags: ab-testing, experimentation, statistics


## [ANALYST] Communicating insights: How do you present an analysis to a non-technical stakeholder? (medium)
Question: How do you present an analysis to a non-technical stakeholder?

Expected answer: I begin with the business question and give the main finding in plain language. I support it with a small number of relevant metrics or visuals and explain the comparison or baseline. I distinguish observed facts from assumptions and mention important limitations. I then translate the finding into an actionable recommendation, including the expected trade-offs or next test. I invite questions and adjust the level of detail to the audience.

Must mention:
- Lead with business question and finding
- Evidence and baseline
- Plain language
- Limitations and assumptions
- Actionable recommendation

Common mistakes:
- Presenting tables of numbers without interpretation
- Claiming causation from a simple correlation

Follow-up questions:
- How would you explain an inconclusive result?
- How do you prioritize competing stakeholder requests?

Tags: storytelling, stakeholder-communication, insights

