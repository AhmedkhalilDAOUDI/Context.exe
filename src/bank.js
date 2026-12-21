// Fixed curriculum. Each four-line block pairs related terms with their definitions.
// Cases below are deliberately finite. No network or random questions at runtime.
export const bank = []
const counts = {}
function add(level, topic, question, answer, distractors, explanation) {
  const group = level + '-' + topic
  const n = counts[group] = (counts[group] || 0) + 1
  const id = group + '-' + String(n).padStart(2, '0')
  // Permute in blocks of four so every topic has equal answer positions.
  const positions = [2,0,3,1, 3,2,1,0, 1,3,0,2, 0,1,2,3, 2,1,3,0]
  const i = ['SQL','Python','ML','DL','GenAI'].indexOf(topic)
  const correct = (positions[(n-1)%20] + i + Math.floor((n-1)/20)) % 4
  const options = distractors.map(String)
  if (n % 2) options.reverse()
  options.splice(correct, 0, String(answer))
  bank.push({id, level, topic, question, options, correct, explanation})
}

function cards(topic, text) {
  const pairs = text.trim().split('\n').map(row => row.split('|'))
  pairs.forEach(([term, definition], i) => {
    const start = i - i%4
    const alternatives = pairs.slice(start,start+4).filter(([other]) => other !== term)
    const reverse = Math.floor(i/4)%2
    const question = reverse ? 'What does ' + term + ' mean in ' + topic + '?' : 'Which term fits this description? ' + definition
    add('easy', topic, question, reverse ? definition : term, alternatives.map(pair => pair[reverse]), term + ' — ' + definition)
  })
}
cards('SQL', `
SELECT|Chooses the expressions returned by a query.
FROM|Names the source tables of a query.
WHERE|Filters individual rows before grouping.
ORDER BY|Sorts the final result.
GROUP BY|Forms groups of rows with matching keys.
HAVING|Filters groups after aggregation.
DISTINCT|Eliminates duplicate result rows.
AS|Introduces an alias.
INNER JOIN|Returns only matching pairs of rows.
LEFT JOIN|Also preserves unmatched rows from the left side only.
FULL OUTER JOIN|Also preserves unmatched rows from both sides.
CROSS JOIN|Returns every possible pair from two tables.
SUM|Adds the non-null values.
AVG|Computes the arithmetic mean of non-null values.
MIN|Finds the smallest non-null value.
MAX|Finds the largest non-null value.
COUNT(*)|Counts all rows, even rows containing nulls.
COUNT(x)|Counts rows where x is not null, including duplicates.
COUNT(DISTINCT x)|Counts different non-null values of x.
COALESCE|Returns the first non-null argument.
INSERT|Adds new rows.
UPDATE|Modifies values in existing rows.
DELETE|Removes rows that meet a condition.
DROP TABLE|Removes the table itself.
PRIMARY KEY|Designates the main unique, non-null row identifier.
FOREIGN KEY|Requires a reference to a key in a related row, allowing nulls when permitted.
CHECK|Tests a logical constraint on row values.
DEFAULT|Supplies a value when a column is omitted on insert.
LIKE|Matches text against a pattern with wildcards.
BETWEEN|Tests an inclusive range.
IS NULL|Tests directly for a missing value.
IN|Tests membership in a list or subquery.
UNION|Combines two compatible results, eliminating duplicates.
UNION ALL|Combines two results while keeping all copies.
INTERSECT|Returns distinct rows common to two results.
EXCEPT|Returns distinct rows in the first result absent from the second.
COMMIT|Makes transaction changes permanent.
ROLLBACK|Undoes uncommitted transaction changes.
SAVEPOINT|Marks a point for partial rollback.
BEGIN|Starts a transaction in PostgreSQL.
ROW_NUMBER|Numbers rows consecutively, even when sort values tie.
RANK|Gives ties equal ranks and leaves gaps.
DENSE_RANK|Gives ties equal ranks without gaps.
LAG|Looks back at an earlier row in an ordered window.
View|A named query used as a virtual table.
Index|An auxiliary structure for locating rows efficiently.
Trigger|Logic invoked automatically by a database event.
Schema|A namespace for database objects in PostgreSQL.
INTEGER|Stores whole numbers.
VARCHAR|Stores variable-length character strings.
DATE|Stores a calendar day without a time.
BOOLEAN|Represents truth values.
CASE|Chooses a result based on conditions.
CAST|Converts a value to a specified type.
NULLIF(a,b)|Returns null when a equals b, otherwise a.
EXISTS|Tests whether a subquery returns any rows.
ALTER TABLE|Changes a table definition.
CREATE TABLE|Defines a new table.
GRANT|Gives a database privilege.
REVOKE|Withdraws a database privilege.
`)
cards('Python', `
list|An ordered, mutable sequence, often written with square brackets.
tuple|An immutable sequence often made with commas.
dict|A mapping of unique keys to values.
set|An unordered collection of distinct hashable elements.
int|A whole number with arbitrary precision.
float|A binary floating-point number.
str|An immutable sequence of Unicode characters.
bool|The type of True and False.
def|Starts a regular named function definition.
return|Ends a function call and passes a result to the caller.
yield|Produces a value and suspends a generator.
lambda|Creates an anonymous function from one expression.
if|Starts a conditional branch.
elif|Tests another condition when previous branches failed.
else in an if chain|Runs when all tested conditions fail.
pass|Does nothing where a statement is required.
for|Iterates over items in an iterable.
while|Repeats while a condition remains true.
break|Exits the innermost loop immediately.
continue|Skips the rest of the current loop iteration.
len|Returns the number of items.
type(x)|Returns the class of x.
id|Returns an identity number unique during an object’s lifetime.
repr|Returns a developer-oriented string representation.
list.append|Adds one item at the end.
list.extend|Adds every item from an iterable at the end.
list.insert|Adds one item at a specified position.
list.pop|Removes and returns an item by position.
str.split|Divides text into a list of pieces.
str.join|Combines strings with a separator.
str.strip|Removes whitespace at both ends by default.
str.replace|Substitutes occurrences of one substring for another.
try|Starts a block whose exceptions can be handled.
except|Handles matching exceptions.
finally|Runs on normal or exceptional exit from a try block.
raise|Signals an exception explicitly.
KeyError|A missing key was requested by dictionary indexing.
IndexError|A sequence index was out of bounds.
TypeError|An operation received an incompatible type.
NameError|A referenced name was not found.
enumerate|Pairs items with a running counter.
zip|Combines iterables position by position.
range|Represents an arithmetic sequence of integers.
reversed|Returns an iterator over items in reverse order.
is|Checks object identity.
==|Tests equality of values.
in|Tests membership.
not|Negates a truth value.
**|Raises a number to a power.
//|Performs floor division.
% on integers|Computes the remainder corresponding to floor division.
/ on integers|Performs true division and returns a float.
import|Loads a module and binds a name.
class|Defines a new object type.
with|Manages entry and exit via a context manager.
del|Removes a binding or an indexed item.
sorted|Builds a new list in sorted order.
sum|Adds numeric items to a starting value.
any|Tests whether at least one item is truthy.
all|Tests whether every item is truthy.
`)
cards('ML', `
Supervised learning|Learns a mapping from examples with target labels.
Unsupervised learning|Finds structure in unlabeled data.
Reinforcement learning|Learns a policy from interactions and rewards.
Semi-supervised learning|Uses both labeled and unlabeled examples for a prediction task.
Regression|Predicting a continuous numerical target.
Classification|Predicting a category.
Clustering|Grouping similar examples without given class labels.
Dimensionality reduction|Representing data with fewer feature dimensions.
Feature|An input attribute used to make a prediction.
Target|The value a model learns to predict.
Sample|One example in a dataset.
Hyperparameter|A training or model setting chosen outside the fitting process.
Training set|Examples used to fit model parameters.
Validation set|Examples used to choose settings during development.
Test set|Held-out examples reserved for final evaluation.
Cross-validation|Repeating fitting and evaluation on different partitions.
Overfitting|Learning training details that fail to generalize.
Underfitting|Failing to capture even the training pattern adequately.
Data leakage|Using information unavailable at prediction time during development.
Distribution shift|A change in data distribution between environments.
Accuracy|The fraction of all predictions that are correct.
Precision|The fraction of predicted positives that are truly positive.
Recall|The fraction of actual positives found.
Specificity|The fraction of actual negatives correctly rejected.
True positive|A positive example predicted positive.
False positive|A negative example predicted positive.
True negative|A negative example predicted negative.
False negative|A positive example predicted negative.
Mean absolute error|Average absolute distance between targets and predictions.
Mean squared error|Average squared distance between targets and predictions.
Root mean squared error|Square root of the average squared prediction error.
Median absolute error|Middle absolute prediction error after sorting, averaging the middle pair if needed.
Decision tree|A series of branching feature tests leading to predictions.
Random forest|An ensemble of randomized decision trees combined by voting or averaging.
K-nearest neighbors|Predicts using the closest stored examples.
Logistic regression|Maps a linear score through a sigmoid for binary classification.
Standardization|Subtracting the training mean and dividing by the training standard deviation.
Min-max scaling|Mapping the training minimum and maximum to specified endpoints.
Imputation|Filling in missing values.
One-hot encoding|Representing categories with separate binary indicators.
L1 penalty|Adds a cost proportional to the sum of absolute weights.
L2 squared penalty|Adds a cost proportional to the sum of squared weights.
Early stopping|Ends training when validation performance stops improving.
Feature selection|Retains a subset of the original inputs.
Bagging|Fits models on resampled datasets and combines predictions.
Boosting|Adds learners sequentially to correct previous errors.
Stacking|Trains a second model to combine base predictions.
Majority vote|Chooses the class backed by more than half the votes when one exists.
Gradient|The vector of partial derivatives of a scalar objective.
Learning rate|A step-size multiplier for gradient updates.
Loss|A numerical cost measuring prediction error.
Epoch|One complete pass over the training set.
Confusion matrix|A table counting actual classes against predicted classes.
ROC curve|Plots true positive rate against false positive rate over thresholds.
F1 score|Harmonic mean of precision and recall.
Calibration|Agreement between predicted probabilities and observed frequencies.
Principal component analysis|Finds orthogonal directions of maximum remaining variance.
K-means|Assigns examples to nearest centroids and updates means.
DBSCAN|Finds density-connected groups and can mark points as noise.
Silhouette score|Compares within-cluster distance with distance to the nearest other cluster.
`)
cards('DL', `
Weight|A learned multiplier on a connection.
Bias|A learned offset added to a weighted sum.
Activation function|A transformation such as ReLU applied to a unit’s input.
Hidden layer|A layer between the network input and output.
ReLU|Returns the larger of zero and its input.
Sigmoid|Maps a real scalar smoothly into the interval from zero to one using the logistic curve.
Tanh|Maps real numbers smoothly into the interval from minus one to one using a hyperbolic function.
Softmax|Normalizes exponentials into a probability distribution.
Forward pass|Computes predictions from the current inputs and weights.
Backpropagation|Uses the chain rule to propagate derivatives backward.
Optimizer step|Updates parameters using gradients and possibly stored state.
Inference|Uses a trained model to produce predictions without fitting it.
Batch size|Number of examples processed together in a batch.
Epoch|One complete training pass over the examples.
Learning rate|The multiplier controlling the size of gradient steps.
Momentum|An update mechanism that carries past gradient direction forward.
Vanishing gradients|Derivatives become extremely small across many layers.
Exploding gradients|Derivatives grow very large across many layers.
Gradient clipping|Limits gradient magnitude before an update.
Dead ReLU|A rectified unit that outputs zero and receives no activation gradient across training inputs.
Dropout|Randomly zeroing activations during training.
Weight decay|Shrinking weights toward zero during updates.
Data augmentation|Creating varied training examples with transformations.
Early stopping|Halting training based on validation behavior.
Convolution|Slides a shared filter across local neighborhoods.
Max pooling|Selects the largest value in each pooling window.
Average pooling|Averages values in each pooling window.
Flattening|Reshapes multiple feature axes into one vector.
Stride|Spacing between consecutive filter positions.
Padding|Extra border values around the input.
Dilation|Spacing between sampled positions within a kernel.
Receptive field|The input region that can influence a particular output.
Dense layer|Connects each output unit to every input feature.
Embedding layer|Looks up a learned vector for an index.
Residual connection|Adds an earlier representation to a transformed one.
Normalization layer|Rescales activations using statistics such as mean and variance.
Recurrent network|Carries a hidden state from one time step to the next.
LSTM|A recurrent design with a separate gated memory cell.
Transformer|A sequence architecture built around attention blocks.
Autoencoder|An encoder and decoder trained to reconstruct inputs.
Query|The vector asking what information an attention position needs.
Key|The vector compared with a query to score relevance.
Value|The information vector mixed by attention weights.
Attention mask|A rule restricting which positions may attend to which others.
Tensor|A multidimensional array of values.
Shape|The ordered sizes of a tensor’s axes.
Data type|The representation used for each element, such as float32.
Tensor rank|The number of axes of an array.
Logit|A raw classification score before probability normalization.
Cross-entropy|An objective that penalizes low probability on the target class.
Argmax|Returns an index of a largest value.
One-hot vector|A class representation with a single one and zeros elsewhere.
Pretraining|Initial training that learns representations for later use.
Fine-tuning|Adapting learned weights on a downstream task.
Freezing|Keeping selected parameters unchanged during training.
Distillation|Training a student using a teacher’s predictions.
Checkpoint|A saved snapshot of model state.
Initialization|Setting starting weights before learning.
Learning rate schedule|A rule changing step size over training.
Gradient accumulation|Combining gradients over several smaller batches before updating.
`)
cards('GenAI', `
Token|A unit of text represented by a vocabulary ID.
Tokenizer|Splits text into units and maps them to IDs.
Vocabulary|The collection of token types a model recognizes.
Context window|The maximum span of tokens a model can consider in one context.
Prompt|Input supplied to guide a model’s response.
Completion|Text generated in response to input.
System message|An instruction from the application’s governing layer.
Few-shot prompt|A request containing a small set of worked examples.
Temperature|Rescales logits before sampling to control concentration.
Top-k sampling|Restricts sampling to a fixed number of highest-scoring tokens.
Top-p sampling|Keeps the smallest high-probability prefix reaching a cumulative probability threshold.
Greedy decoding|Always chooses a highest-scoring next token.
Autoregressive generation|Predicting successive tokens conditioned on earlier ones.
Masked language modeling|Predicting hidden tokens using surrounding context.
Diffusion generation|Learning to reverse a noise process to produce samples.
Adversarial training of a GAN|Training a generator against a discriminator.
Retrieval-augmented generation|Supplies retrieved evidence to a generator at answer time.
Fine-tuning|Adapts model parameters using additional training data.
Prompt engineering|Changes instructions and examples without updating weights.
Knowledge distillation|Uses outputs from a teacher model to train a student.
Chunking|Splitting source documents into retrievable passages.
Embedding|A vector representation capturing useful properties of an input.
Indexing|Organizing documents or vectors for efficient search.
Reranking|Reordering retrieved candidates using another relevance score.
Cosine similarity|Compares directions by dividing a dot product by both vector lengths.
Euclidean distance|Measures straight-line separation between vectors.
Dot product|Sums corresponding coordinate products without normalization.
Manhattan distance|Adds absolute coordinate differences.
Hallucination|A plausible-sounding output that is fabricated or unsupported.
Grounding|Connecting claims to supplied evidence.
Citation|A pointer to the source supporting a claim.
Abstention|Declining to answer when evidence is insufficient.
Recall at k|Fraction of all relevant items found among the first k results.
Precision at k|Fraction of the first k results that are relevant.
Reciprocal rank|One divided by the first relevant result’s rank, or zero if absent.
Exact match|A score based on equality with a reference answer under defined normalization.
Self-attention|Relating positions within the same sequence.
Cross-attention|Using queries from one sequence and keys and values from another.
Causal mask|A restriction preventing attention to future positions.
Positional encoding|Information representing where tokens occur in a sequence.
Parameter|A learned numerical value in the model.
Hyperparameter|A setting chosen to control learning or architecture.
Training corpus|The collection of material used for learning.
Checkpoint|A saved version of model state.
Quantization|Representing values with fewer numerical levels.
Pruning|Removing selected model connections or components.
Low-rank adaptation|Learning small matrix factors for updates to frozen base weights.
Key-value cache|Storing earlier attention keys and values to reuse when decoding.
Tool call|A structured request for an external operation.
Structured output|A response constrained to a specified format or schema.
Streaming|Delivering portions of an answer as generation progresses.
Batch inference|Processing multiple requests together.
Encoder|Transforms input into a representation for downstream use.
Decoder|Produces an output sequence from a representation or preceding tokens.
Latent space|A representation space of underlying features.
Multimodal model|A model that processes more than one kind of data, such as text and images.
Human preference data|Judgments about which responses people prefer.
Supervised instruction tuning|Training on example requests paired with desired responses.
Reward model|A learned scorer of response quality or preference.
Evaluation set|Examples used to assess model behavior outside training.
`)

// Each case has a fixed set of inputs. Keep plausible intermediate results
// as distractors, filling any coincidences with nearby integers.
function cases(topic, level, write) {
  const inputs = level === 'hard' ? [3, 5, 7, 8, 11] : [4, 6, 9, 13]
  for (const n of inputs) {
    write(n, (question, answer, choices, why) => {
      const near = [answer+1, answer-1, answer+2, answer-2]
      const wrong = [...new Set([...choices, ...near])].filter(v => v !== answer).slice(0,3)
      add(level, topic, question, answer, wrong, why)
    })
  }
}
cases('SQL','hard',(n,q) => {
  q(`A has ${n} rows with k=1 and two with k=2. B has 3 rows with k=1 only. How many rows does A LEFT JOIN B USING(k) return?`,
    n*3+2,[n*3,n+2,(n+2)*3],`Each match produces three pairs. Both unmatched rows survive once, so 3 × ${n} + 2.`)
  q(`Column v holds ${n} distinct integers, ${n-1} extra copies of the first, and three NULLs. What is COUNT(*) - COUNT(DISTINCT v)?`,
    n+2,[3,n-1,2*n+2],'The repeats and three nulls contribute only to COUNT(*).')
  q(`An ordered score list starts with ${n} tied 100s, then two 90s, then 80. What RANK does 80 receive under ORDER BY score DESC?`,
    n+3,[3,n+2,n+1],'RANK counts preceding rows plus one, including every tied row.')
  q(`v contains the integers 1 through ${n} once each. How many rows satisfy v NOT IN (2, NULL) OR v > 2?`,
    n-2,[n-1,n,0],'NOT IN cannot be true here because of NULL. Only values above 2 pass the OR.')
  q(`A returns keys 1 through ${n}, B returns 2 through ${n+2}, all once. How many rows does SELECT k FROM A UNION SELECT k FROM B return?`,
    n+2,[2*n+1,n-1,n+1],`UNION deduplicates the overlap, leaving all keys from 1 through ${n+2}.`)
  q(`There are ${n} teams. Each has two active and three inactive users except one team with only inactive users. How many groups survive WHERE active = TRUE GROUP BY team HAVING COUNT(*) >= 2?`,
    n-1,[n,2*(n-1),0],'WHERE removes every inactive row before the count, eliminating exactly one team.')
  q(`A table has ${n} rows, all x=1. What is SUM(x) OVER (ORDER BY x RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) on the first result row?`,
    n,[1,0,n-1],'RANGE includes every peer with the same sort value as the current row.')
  q(`In PostgreSQL, x holds 0, NULL and ${2*n}. What is AVG(x) before rounding?`,
    n,[2*n,0,n+1],'AVG excludes the null, so it divides by two.')
  q(`Of ${n} customers, two have no orders. Every other customer has three paid orders. How many rows does a LEFT JOIN to orders return after WHERE orders.paid = TRUE?`,
    3*(n-2),[3*(n-2)+2,n-2,n*3],'The filter rejects null-extended rows. Only the paid order pairs remain.')
  q(`A transaction inserts ${n} rows into an empty table, sets SAVEPOINT s, adds 4 rows, rolls back to s, deletes two rows, then commits. How many rows remain?`,
    n-2,[n+2,n,0],'Rollback to s undoes the four later inserts only. The two deletes then commit.')
  q(`Two tables each contain ${n} rows with k=NULL and ${n-1} with k=5. How many rows result from an inner join ON a.k = b.k?`,
    (n-1)**2,[n*n+(n-1)**2,n-1,0],'Equality of nulls is unknown. Every five matches every five on the other side.')
  q(`Each of ${n} authors has four books. How many rows come from SELECT * FROM authors a WHERE EXISTS (SELECT 1 FROM books b WHERE b.author_id = a.id)?`,
    n,[4*n,1,0],'EXISTS tests whether any match exists without multiplying the outer rows.')
})
cases('SQL','expert',(n,q) => {
  q(`A key has ${n} invoices and 3 payments. Join invoices to payments by that key. Every invoice amount is 10. What is SUM(invoice.amount) - SUM(DISTINCT invoice.amount)?`,
    30*n-10,[20*n,30*n,10*n-10],'Each invoice occurs three times. DISTINCT removes duplicate amounts, even across separate invoices.')
  q(`For one value, A has ${2*n+1} copies, B has ${n} copies and C has ${n-1}. How many rows does (A EXCEPT ALL B) INTERSECT ALL C return in PostgreSQL?`,
    n-1,[1,n+1,2*n+1],'EXCEPT ALL subtracts multiplicities. INTERSECT ALL takes the smaller of the remaining counts.')
  q(`Values are ${n} ones followed by two twos. In PostgreSQL, what is SUM(v) OVER (ORDER BY v GROUPS BETWEEN 1 PRECEDING AND CURRENT ROW EXCLUDE CURRENT ROW) on the last row?`,
    n+2,[n+4,n,2],'The previous peer group contributes all ones. Only the other two in the current group survives.')
  q(`A has ${n} null keys and one non-null key 7. B has two null keys and one key 8. How many rows does A LEFT JOIN B ON a.k IS NOT DISTINCT FROM b.k return?`,
    2*n+1,[n+1,2*n,2*n+2],'Null-safe comparison matches each null twice. Only the left side’s unmatched 7 survives.')
  q(`There are ${n} regions, each selling 3 distinct products in 2 distinct years, with every combination present. How many rows result from GROUP BY ROLLUP(region, product, year)?`,
    10*n+1,[6*n,9*n+1,10*n],'There are 6n detail groups, 3n region-product groups, n regions and one grand total.')
})
cases('Python','hard',(n,q) => {
  q(`Python 3: a = [[0]] * ${n}; a[1][0] = 4. What is sum(row[0] for row in a)?`,
    4*n,[4,0,n],'List repetition copies references. Every position refers to the same inner list.')
  q(`What is sum(f() for f in fs) after fs = [lambda: i for i in range(${n})] in Python 3?`,
    n*(n-1),[n*(n-1)/2,n*n,n-1],'The closures share the same cell. The last loop value is used in every call.')
  q(`In Python 3, it = iter(range(${n})); next(it); next(it). What is sum(it) + sum(it)?`,
    n*(n-1)/2-1,[n*(n-1)/2,n*(n-1)-2,0],'The first sum consumes the values starting at 2. The exhausted iterator adds zero.')
  q(`Python 3: d = {True: 1, 1: 2, 1.0: ${n}}; what is len(d) + d[True]?`,
    n+1,[n+3,3,4],'All three keys compare equal and have equal hashes. The last assignment leaves one entry with the final value.')
  q(`What does len(list(range(${n*2+1}))[-2:0:-2]) return in Python 3?`,
    n,[n+1,n-1,2*n],`The slice visits odd indices from ${2*n-1} down to 1 inclusive.`)
  q(`Python 3: a = list(range(${n})); b = a; a = a + [9]; b += [8, 7]. What is len(a) + len(b)?`,
    2*n+3,[2*n+6,2*n+4,2*n+1],'The first addition creates a new list for a. In-place addition then extends only the old list.')
  q(`What is (-${n*3+1} // 3) + (-${n*3+1} % 3) in Python 3?`,
    1-n,[-n-1,-n,-n+2],`Floor division rounds toward negative infinity to ${-n-1}, with a remainder of 2.`)
  q(`Python 3: xs = [i for i in range(${n}) if i % 2 == 0 for _ in range(i)]. What is len(xs)?`,
    Math.floor((n-1)/2)*Math.ceil(n/2),[n,n*(n-1)/2,Math.ceil(n/2)],'Each even index i contributes i copies. Add the even integers below the upper bound.')
  q(`After def f(x, a=[]): a.append(x); return len(a) is defined once, Python runs [f(i) for i in range(${n})], then f(0, []). What does the next f(1) return?`,
    n+1,[1,n,n+2],'The default list persists across calls. The explicit empty list does not change it.')
  q(`Python 3: a = [${n}, 0]; b = a.copy(); a[:1] = [1, 2]. What is sum(a) + sum(b)?`,
    n+3,[6,n,2*n],'Slice assignment mutates a. Its prior shallow copy still contains the original integers.')
  q(`Python 3: it = iter(range(${n*2+1})); pairs = list(zip(it, it)). What is len(pairs) + len(list(it))?`,
    n,[n+1,2*n+1,0],'zip consumes adjacent pairs and takes the final unpaired item before detecting exhaustion.')
  q(`What is sum({i % 3: i for i in range(${n})}.values()) in Python 3?`,
    3*n-6,[n*(n-1)/2,3*n-3,3],'The last three consecutive integers overwrite all earlier values for the three residue keys.')
})
cases('Python','expert',(n,q) => {
  q(`Python 3: a = (list(range(${n})),). Inside try, a[0] += [1, 2] raises TypeError, which is caught. What is len(a[0]) afterward?`,
    n+2,[n,n+1,2],'The in-place addition mutates the list before assignment back into the immutable tuple fails.')
  q(`Python 3: xs = range(${n}); g = (x * len(xs) for x in xs); xs = [0, 1]. What is sum(g)?`,
    n*(n-1),[2,n*n*(n-1)/2,n*(n-1)/2],'The outer iterator is captured immediately, but len(xs) is evaluated lazily as 2.')
  q(`Python 3: a = [[]] * ${n}; b = copy.deepcopy(a); b[0].append(7). What is sum(map(len,b)) - sum(map(len,a))?`,
    n,[0,1,n-1],'deepcopy memoizes the shared inner list. All copied positions alias each other but no original position.')
  q(`Python 3: it = iter(range(${2*n})); result = any(x == ${n} for x in it). What is sum(it)?`,
    (n-1)*3*n/2,[n*(3*n-1)/2,n*(2*n-1),0],'any stops after consuming the matching item. The remaining integers run from n+1 to 2n−1.')
  q(`Python 3: class A: xs = [0] * ${n}. For separate instances a and b, run a.xs += [1]; b.xs = b.xs + [2,3]. What is len(A.xs) + len(b.xs)?`,
    2*n+4,[2*n+3,2*n+6,2*n+2],'The first in-place operation extends the class list. The second addition creates a new instance list two items longer.')
})
cases('ML','hard',(n,q) => {
  q(`A classifier has ${n+6} true positives, ${12-n} false positives and ${16-n} false negatives. What is its F1 score as a percentage?`,
    5*(n+6),[5*(14-n),2.5*(n+6),5*(n+5)],'F1 is 2TP / (2TP + FP + FN). Convert this ratio to a percentage.')
  q(`Among 1000 cases, ${n*10} are positive. A model finds 80% of them and raises ${n*2+5} false alarms. How many cases are classified correctly?`,
    995-4*n,[1000-2*n,995-2*n,1000-4*n],'Subtract both the missed positives and the false alarms from the total.')
  q(`A regression model has residuals [−${n}, 0, ${n}, ${2*n}]. What is its mean squared error?`,
    1.5*n*n,[n,n*n,6*n*n],'Square all four errors and divide their sum by four, including the zero.')
  q(`A regression evaluation has total sum of squares 200 and residual sum of squares ${n*6}. What is R² as a percentage?`,
    100-3*n,[3*n,100-6*n,100-n],'R² is one minus the residual sum of squares divided by the total sum of squares.')
  q(`You search ${n} learning rates, three depths and two penalties with five-fold cross-validation. Include one final refit of the best setting. How many fits?`,
    n*30+1,[n*30,n*6+1,(n+5)*5+1],'Multiply the Cartesian product by five folds, then add one refit.')
  q(`A one-dimensional K-means cluster has points [0, ${n}, ${2*n}, ${5*n}]. What centroid minimizes squared distances with these assignments fixed?`,
    n*2,[1.5*n,2.5*n,8*n],'The arithmetic mean minimizes the sum of squared deviations.')
  q(`A scaler was fitted with mean 20 and standard deviation 4. A new batch has mean 12 and standard deviation 2. What z-score should production assign to ${20+n*4}?`,
    n,[n*2+4,n+2,n*2],'Use the training statistics at inference to maintain the same feature scale.')
  q(`A continuous feature contains ${n+2} distinct non-null values across ${n*4} rows. For a binary threshold split with two nonempty sides, how many distinct partitions can x ≤ t produce?`,
    n+1,[n+2,4*n-1,n],'Only gaps between successive distinct values can produce different nonempty splits.')
  q(`A pipeline uses full one-hot encoding for two fields with ${n} and 4 categories, plus 3 numeric columns. How many coefficients does binary logistic regression fit, including one intercept?`,
    n+8,[n+7,n+6,4*n+4],'One column per category, three numeric columns and one intercept give n + 4 + 3 + 1.')
  q(`Positive examples carry weight 4, negatives weight 1. A constant least-squares model sees ${n} positives (1) and ${80-4*n} negatives (0). What percentage is its optimal prediction?`,
    5*n,[100-5*n,1.25*n,4*n],'Weighted squared error is minimized by the weighted mean. Divide total positive weight by the combined weight.')
  q(`For loss L(w) = (w − 2)², start at w = ${4*n+2} and take one gradient descent step of size 0.25. What is the new w?`,
    2*n+2,[3*n+2,2*n,2],'The derivative is 2(w − 2). This step halves the distance to 2.')
  q(`A time series starts with ${n*10} training observations. Each fold tests the next 5 observations and expands training by those 5. How many training observations does fold 4 use?`,
    10*n+15,[10*n+20,10*n+10,10*n],'Before fold four, exactly three five-observation test blocks have become available for training.')
})
cases('ML','expert',(n,q) => {
  q(`ROC AUC: among 100 positive-negative pairs, ${54+2*n} are correctly ordered and ${20-n} tied. What is AUC in percent with conventional tie handling?`,
    64+1.5*n,[54+2*n,74+n,50],'Each tie receives half credit. Divide the adjusted count by all pairs.')
  q(`For a ridge objective Σ(y − wx)² + ${n}w² without intercept, Σx² = ${3*n} and Σxy = ${4*n*n}. What w minimizes the objective?`,
    n,[4*n/3,2*n,n/2],'Setting the derivative to zero gives Σxy divided by Σx² plus the penalty coefficient.')
  q(`A balanced binary parent has 40 samples. Its two equal children each have ${n+6} examples of one class, with opposite class majorities when unequal. What is the weighted Gini decrease in percentage points?`,
    (n-4)**2/2,[50,50-(n-4)**2/2,(n-4)**2],'Parent impurity is 0.5. Subtract the children’s shared impurity 2p(1−p), then multiply by 100.')
  q(`A calibrated classifier’s false negative costs ${20-n} and a false positive costs ${n}. Correct decisions cost zero. At what probability in percent are the two actions equally costly?`,
    5*n,[100-5*n,50,4*n],'Equate p times the miss cost to (1 − p) times the false alarm cost.')
  q(`PCA has ${n} positive eigenvalues summing to ${6*n}. Whiten all but the last component to unit variance and drop the last. What is the total retained variance after whitening?`,
    n-1,[6*n,n,1],'Whitening divides each nonzero component by its own standard deviation, leaving variance one per retained axis.')
})
cases('DL','hard',(n,q) => {
  q(`A dense layer maps ${n} inputs to 8 outputs with bias. It processes 32 examples at once. How many trainable scalars does the layer have?`,
    (n+1)*8,[n*8,n*8+1,32*n*8],'Each of the eight neurons has one weight per input and its own bias, shared across the batch.')
  q(`A standard 2D convolution has 3 input channels, ${n} output channels, 3×3 kernels and one bias per output channel. How many parameters?`,
    28*n,[27*n,10*n,27*n+3],'Each output filter spans all three input channels and has 27 weights plus one bias.')
  q(`A 1D convolution has input length ${2*n+2}, kernel 3, stride 2, dilation 1 and one zero padded on each end. What is the output length?`,
    n+1,[n,n+2,2*n+2],'Use floor((length + 2 × padding − kernel) / stride) + 1.')
  q(`Stack ${n} stride-one 3×3 convolutions with no dilation or pooling. How wide is the theoretical receptive field of an interior output in input pixels?`,
    2*n+1,[3*n,2*n,3**n],'Start at width one. Each convolution adds two input pixels to the width.')
  q(`A network has ${n*32+1} training examples. Use batch size 32, keep the last partial batch and accumulate gradients over two batches. Flush at epoch end. How many optimizer steps in one epoch?`,
    Math.ceil((n+1)/2),[n+1,Math.floor(n/2),n],'Round up the number of batches first, then round up the number of two-batch groups.')
  q(`In inverted dropout with drop probability 0.25, what value does an activation of ${3*n} take during training if retained?`,
    4*n,[3*n,12*n,0],'Divide surviving activations by the keep probability 0.75 to preserve their expectation.')
  q(`A four-head attention layer has model width ${8*n}. With equally sized heads, how many coordinates does each key have per head?`,
    2*n,[8*n,4*n,n],'The model width is divided equally across four heads.')
  q(`An embedding table has ${100*n} rows of width 16, all trainable. A batch references only 5 unique IDs. How many trainable scalars are in the table?`,
    1600*n,[80,100*n+16,5*100*n],'The batch affects which rows receive gradients, not how many rows are trainable.')
  q(`A unit has y = ReLU(2x − 1), loss L = y² and input x = ${n}. What is dL/dx?`,
    4*(2*n-1),[2*(2*n-1),4*n,0],'The active ReLU passes the gradient. Multiply 2y by the inner derivative 2.')
  q(`A classifier assigns probability 1/${2**n} to the true class. What is the one-hot cross-entropy loss in bits?`,
    n,[2**n,1/2**n,n+1],'For a one-hot target, the loss is minus log base two of the true class probability.')
  q(`BatchNorm has ${n} channels, affine parameters enabled and running statistics stored as buffers. How many trainable scalars does it have?`,
    2*n,[4*n,n,2*n+1],'Each channel has a learned scale and shift. Running statistics are not trainable parameters.')
  q(`An image batch has shape [16, 3, ${4*n}, ${4*n}]. Apply 2×2 max pooling with stride 2 and no padding, then flatten each example. What is the feature count per example?`,
    12*n*n,[16*12*n*n,48*n*n,4*n*n],'Pooling halves each spatial side but retains all three channels.')
})
cases('DL','expert',(n,q) => {
  q(`A grouped 3×3 convolution maps ${4*n} inputs to ${8*n} output channels in ${n} groups. With no bias, how many learned weights?`,
    288*n,[288*n*n,72*n,288*n+8*n],'Each output sees only four inputs per group. Multiply 9 × 4 by the output count.')
  q(`A 1D transposed convolution takes length ${n}, stride 3, padding 1 on both sides, kernel 4, dilation 2 and output padding 1. What length results?`,
    3*n+3,[3*n+2,3*n,3*n+4],'Use (L−1) × 3 − 2 + 2 × (4−1) + 1 + 1, including output padding.')
  q(`Self-attention uses batch 2, ${n} heads and length 32. How many attention score entries are causally allowed across the batch, including each diagonal?`,
    1056*n,[2048*n,992*n,528*n],'Each head allows 32 × 33 / 2 entries. Multiply by the head count and batch size.')
  q(`A scalar network reuses w twice: y = w(w x + 1), x = 2, w = ${n}. What is dy/dw with both paths attached?`,
    4*n+1,[2*n+1,2*n,4*n],'Expand y to 2w² + w. Shared weights receive contributions from both occurrences.')
  q(`A stride-2 kernel-3 convolution feeds a stride-1 kernel-3 convolution with dilation ${n}. What is the final theoretical receptive field width, counting the full span?`,
    3+4*n,[3+2*n,5+2*n,3+6*n],'The first layer spans three positions with jump two. The next adds two times dilation times that jump.')
})
cases('GenAI','hard',(n,q) => {
  q(`A model has a ${n*1000}-token combined window. The prompt uses 700 tokens before retrieval and reserves 800 for output. How many whole 400-token passages fit without extra separators?`,
    Math.floor((n*1000-1500)/400),[Math.ceil((n*1000-1500)/400),Math.floor((n*1000-700)/400),Math.floor(n*1000/400)],'Subtract both prompt and response budgets before rounding down to complete passages.')
  q(`A document has ${n*150+50} tokens. Split it into 200-token chunks with a 50-token overlap. Stop as soon as the last token is covered. How many chunks?`,
    n,[n+1,n-1,Math.ceil((n*150+50)/200)],'After the first 200 tokens each additional passage adds 150 new tokens.')
  q(`The first ${n*2} retrieved passages contain ${n} distinct relevant ones. There are 20 relevant passages in the corpus. What is recall at ${n*2} in percent?`,
    5*n,[50,100-5*n,10*n],'Recall divides relevant retrieved passages by all relevant passages in the corpus.')
  q(`Across 20 requests, ${n} have the first relevant result at rank 1, 6 at rank 2, and ${14-n} never find it. What is mean reciprocal rank in percent?`,
    5*(n+3),[5*(n+6),5*n,5*(n+2)],'Each hit at rank two contributes half a point, each miss zero. Divide the total by twenty.')
  q(`Two next-token logits differ by ln(${n*n}). After dividing by temperature 2, what are the odds of the higher token relative to the lower token?`,
    n,[n*n,n**4,2*n],'Softmax odds are the exponential of the scaled logit difference. Halving the log gap takes a square root.')
  q(`A top-p sampler has ${n*4} equally probable tokens. What minimum number of tokens reaches a cumulative probability of 0.75?`,
    n*3,[n*4,n,3*n+1],'For equal probabilities, exactly three quarters of the vocabulary supplies the required mass.')
  q(`A model stores ${n} million weights using four bits each. Ignoring metadata and padding, how many decimal MB do the packed weights occupy?`,
    n/2,[n*4,n*2,n],'Two four-bit weights fit in one byte. One million bytes is one decimal MB.')
  q(`A vector index stores ${n*1024} embeddings of dimension 512 with float32 components. Ignoring overhead, how many MiB do the vectors occupy?`,
    2*n,[n/2,n*4,n*8],'Each vector occupies 2048 bytes. Divide the total bytes by 1,048,576 for MiB.')
  q(`Given query (1, 0) and document vector (${n}, ${n+1}), what is their cosine similarity multiplied by 100, rounded to the nearest integer?`,
    Math.round(100*n/Math.hypot(n,n+1)),[Math.round(100*(n+1)/Math.hypot(n,n+1)),Math.round(100*n/(n+1)),50],'Divide the first coordinate by the document vector’s Euclidean norm before scaling and rounding.')
  q(`An evaluation uses ${n*10} reference tokens and a total negative log likelihood of ${n*n*10} bits. What is token perplexity?`,
    2**n,[n,2*n,10*n*n],'Perplexity is two raised to mean loss in bits. Divide the total loss by the token count first.')
  q(`A client issues ${n*1000} requests, each with 2000 input tokens and 500 generated tokens. Prices per million are 2 for input and 8 for output. What is the total cost?`,
    8*n,[4*n,5*n,10*n],'Each thousand requests costs four for input and four for output.')
  q(`A rank-${n} adapter represents a 256 × 128 weight update by two trainable factors. Without bias, how many trainable adapter parameters are there?`,
    n*384,[256*128,n*256,n*128],'The factors have shapes 256 × rank and rank × 128. Add their sizes.')
})
cases('GenAI','expert',(n,q) => {
  q(`A decoder has ${n} layers, 32 query heads, 4 key/value heads, head size 64 and 1024 cached tokens for one sequence. At two bytes per element, how many MiB does its KV cache use?`,
    n,[8*n,2*n,n/2],'Count keys and values separately. Per layer 2 × 4 × 64 × 1024 × 2 bytes equals one MiB.')
  q(`Two retrieval lists rank a passage at ${n} and ${2*n+10}. Use reciprocal rank fusion with offset 10 and weights 1 and ${n}, respectively. What is the score multiplied by ${2*(n+10)}?`,
    2+n,[3,n+1,2*n+1],'The second denominator is twice the first. Scaling by the second gives twice the first weight plus the second weight.')
  q(`For single-token speculative decoding, draft probabilities are [0.${String(n).padStart(2,'0')}, ${(1-n/100).toFixed(2)}] and target probabilities [${((n*3)/100).toFixed(2)}, ${(1-(n*3)/100).toFixed(2)}]. What percentage of draft tokens are accepted in expectation using min(1, target/draft)?`,
    100-2*n,[2*n,100,100-n],'Expected acceptance sums the smaller probability at each index.')
  q(`Two evaluation documents have ${n} and ${3*n} target tokens. Their per-token losses are ${4*n-3} and 1 bits respectively. What is perplexity over the concatenated targets?`,
    2**n,[n,2*n,2**(2*n-1)],'Weight the losses by token counts before exponentiation. The second document has three times the weight.')
  q(`A causal decoder prefills ${n*10} tokens, then processes 4 additional tokens one at a time with KV caching. Counting self-attention to each new token itself, how many new query-key pairs are scored per head after prefill?`,
    n*40+10,[n*40,n*40+6,(n*10+4)**2],'Each new query sees the original prompt and the newly processed prefix, adding 1 + 2 + 3 + 4 to four prompt lengths.')
})
