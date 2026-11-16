---
category: DSA
roleTag: GENERAL
topic: recursion-trees
---

## [DSA] Recursion: Fibonacci Number (easy)
Problem: Compute the nth Fibonacci number, where each value after the first two is the sum of the previous two. With `n = 5` and sequence `0,1,1,2,3,5`, the answer is `5`.

How to recognise the pattern:
Look for a definition in terms of smaller instances, but also consider whether those instances repeat.

Brute force:
A direct recursive definition branches into two calls for most n. Its time is O(2^n) approximately and recursion space is O(n).

Optimal approach:
1. Start with the base cases for n equal to zero or one.
2. Use two variables for the previous two Fibonacci values.
3. Iterate from 2 through n, updating the pair.
4. Return the latest value.
Time: O(n); space: O(1).

Hint level 1: What are the smallest inputs whose answers are directly known?

Hint level 2: Notice that the same recursive subproblems repeat.

Hint level 3: Use the two most recent values iteratively instead of recomputing the recursion tree.

Edge cases:
- n is zero.
- n is one.
- Large n may overflow the chosen numeric type.

Common mistakes:
- Missing a base case.
- Using naive recursion without explaining its repeated work.

How to explain it in an interview:
I would identify the two base cases and the recurrence relation. A direct recursive implementation repeats many calculations, so I would use two rolling variables instead. That reduces the solution to O(n) time and O(1) extra space.

Follow-up: Return the nth value modulo a given number, or compare memoization with tabulation.

## [DSA] Binary trees: Maximum Depth of Binary Tree (easy)
Problem: Find the number of nodes on the longest path from the root down to a leaf. A tree with root `3` and two leaf children has depth `2`.

How to recognise the pattern:
Look for tree height, longest root-to-leaf path, or a value defined from child subtrees.

Brute force:
From each node, search every downward path and count its length. This repeats work and can be O(n²) in an unbalanced tree; recursion space is O(h).

Optimal approach:
1. If the node is null, return zero.
2. Recursively find the depth of the left and right subtrees.
3. Return one plus the larger depth.
Time: O(n); recursion space: O(h), where h is tree height.

Hint level 1: How can the depth at a node be built from the depths of its children?

Hint level 2: Use the larger child depth and count the current node.

Hint level 3: Define null depth as zero and return `1 + max(leftDepth, rightDepth)`.

Edge cases:
- Empty tree.
- Single node.
- Completely skewed tree.

Common mistakes:
- Counting edges when the prompt asks for nodes.
- Forgetting the null base case.

How to explain it in an interview:
I would solve the problem recursively because each subtree's depth is independent. A null node contributes zero, and each real node contributes one plus the larger child depth. Every node is visited once, so time is O(n).

Follow-up: Find the diameter of the tree, which may not pass through the root.

## [DSA] Tree traversal: Binary Tree Level Order Traversal (medium)
Problem: Return the node values grouped by depth, from left to right within each level. For a root `3` with children `9` and `20`, followed by `15` and `7`, the levels are `[[3],[9,20],[15,7]]`.

How to recognise the pattern:
Look for level by level, breadth-first order, or grouping nodes by distance from the root.

Brute force:
Run a separate depth-first traversal for every level. This can revisit nodes and take O(nh) time.

Optimal approach:
1. Initialize a queue with the root if it exists.
2. For each level, record the queue's current size.
3. Remove exactly that many nodes, append their values, and enqueue their children.
4. Add the completed level to the result.
Time: O(n); space: O(w) for the queue, plus O(n) output, where w is maximum width.

Hint level 1: Which traversal visits all nodes at one depth before going deeper?

Hint level 2: Breadth-first search with a queue.

Hint level 3: Capture the queue size before processing a level so newly added children belong to the next level.

Edge cases:
- Empty tree.
- A tree with only one level.
- A highly unbalanced tree.

Common mistakes:
- Processing until the queue is empty without separating levels.
- Adding null children to the queue.

How to explain it in an interview:
I would use BFS with a queue because it naturally visits nodes by depth. At the start of each level, I record the queue size and process exactly those nodes, adding their children for the next round. Each node is processed once, so the time is O(n).

Follow-up: Return the zigzag level order, alternating left-to-right and right-to-left.

## [DSA] BST: Validate Binary Search Tree (medium)
Problem: Determine whether a binary tree obeys the binary search tree ordering at every node. For a node with value `5`, all values in its left subtree must be smaller and all values in its right subtree larger, under a strict-order definition.

How to recognise the pattern:
Look for verifying global ordering constraints, not merely comparing each node with its immediate children.

Brute force:
At each node, inspect its entire left and right subtrees to verify their values. This can take O(n²) time in a skewed tree and O(h) recursion space.

Optimal approach:
1. Traverse with an allowed lower and upper bound for each node.
2. A node must be strictly greater than the lower bound and strictly less than the upper bound.
3. Pass the node value as the upper bound to the left child and lower bound to the right child.
4. Return false as soon as a bound is violated.
Time: O(n); recursion space: O(h).

Hint level 1: Can a node violate the BST rule because of an ancestor several levels above it?

Hint level 2: Each subtree needs inherited value bounds.

Hint level 3: Carry a valid open interval down the tree and tighten one bound at each child.

Edge cases:
- Empty tree.
- Duplicate values under strict versus non-strict rules.
- Very large or small values near numeric limits.

Common mistakes:
- Checking only parent-child relationships.
- Choosing sentinel bounds that are not outside the possible value range.

How to explain it in an interview:
I would validate the tree using lower and upper bounds passed down recursively. This checks the full ancestor constraints, not just immediate children. Each node is visited once, giving O(n) time and O(h) recursion space.

Follow-up: Recover a BST where two node values have been swapped.

## [DSA] Backtracking: Subsets (medium)
Problem: Generate every possible subset of a collection of distinct values. For `[1,2]`, the result is `[], [1], [2], [1,2]`.

How to recognise the pattern:
Look for all combinations where each item can be included or excluded, and every partial choice can lead to valid results.

Brute force:
Enumerate all bitmasks and construct the subset represented by each mask. This takes O(n·2^n) time and O(n·2^n) space if all subsets are stored.

Optimal approach:
1. Maintain a current subset and a starting index.
2. Add a copy of the current subset to the result.
3. For each remaining index, choose that value, recurse from the next index, then remove the value to undo the choice.
4. Stop when no choices remain.
Time: O(n·2^n) including output construction; recursion space: O(n), excluding output.

Hint level 1: At each position, what are the two choices: take the value or leave it?

Hint level 2: Build a partial subset and explore choices without reusing earlier positions.

Hint level 3: Use a recursive choose-recurse-undo structure and record the current subset at every node.

Edge cases:
- Empty input, which has one subset: the empty subset.
- Duplicate input values if the problem's distinctness guarantee changes.
- Output size grows exponentially.

Common mistakes:
- Storing a reference to the mutable current list instead of a copy.
- Reusing the same index and generating duplicate combinations.

How to explain it in an interview:
I would use backtracking to build subsets incrementally. At each step I choose a later element, recurse, and undo that choice before trying the next one. There are 2^n subsets, so exponential output time is unavoidable.

Follow-up: Generate unique subsets when the input contains duplicate values.

## [DSA] Backtracking: Combination Sum (medium)
Problem: Find all unique combinations of candidate numbers that add up to a target, where a candidate may be reused. For candidates `[2,3,6,7]` and target `7`, the combinations are `[2,2,3]` and `[7]`.

How to recognise the pattern:
Look for all combinations that reach a target, with choices that can be reused and a need to avoid duplicate orderings.

Brute force:
Enumerate sequences of candidates and test their sums, then remove duplicates caused by different orders. This can generate many redundant candidates and has exponential search cost.

Optimal approach:
1. Sort candidates if useful for pruning.
2. Backtrack with a start index, remaining target, and current combination.
3. Choose a candidate and recurse using the same index so it can be reused.
4. Undo the choice; stop a branch when the remaining target is negative, or when sorted candidates exceed it.
Time: exponential in the worst case; space: O(target/minCandidate) recursion depth, excluding output.

Hint level 1: How will you prevent `[2,3]` and `[3,2]` from appearing as separate combinations?

Hint level 2: Choose candidates in non-decreasing index order.

Hint level 3: After choosing a value, recurse from its index again to allow reuse but prevent earlier choices from returning.

Edge cases:
- Target is zero.
- No combination reaches the target.
- Candidate values include duplicates or non-positive values if allowed.

Common mistakes:
- Advancing to index + 1 and accidentally forbidding reuse.
- Restarting from zero and generating permutations.

How to explain it in an interview:
I would use backtracking with a start index so combinations are built in a consistent order. I recurse from the same index after choosing a candidate because reuse is allowed. I stop branches that exceed the target and undo each choice before exploring another.

Follow-up: Return the minimum number of candidates needed to reach the target.

## [DSA] Tree traversal: Construct Binary Tree from Preorder and Inorder Traversal (hard)
Problem: Rebuild a binary tree from its preorder and inorder traversal arrays, assuming node values are unique. For preorder `[3,9,20,15,7]` and inorder `[9,3,15,20,7]`, the root is `3` and the remaining values determine its subtrees.

How to recognise the pattern:
Look for reconstructing a tree from traversal orders, with unique values and a need to locate subtree boundaries efficiently.

Brute force:
Find the root in the inorder array by scanning for it at each recursive call, then split the traversals. This can take O(n²) time and O(n) recursion space.

Optimal approach:
1. The first preorder value is the current subtree root.
2. Use a hash map to find that value's index in inorder.
3. The inorder position determines the left-subtree size and the split between left and right preorder segments.
4. Recursively build both subtrees.
Time: O(n) with an index map; space: O(n) for the map and O(h) recursion.

Hint level 1: What does preorder tell you about the root, and what does inorder tell you about the left and right subtrees?

Hint level 2: Preorder visits the root first; inorder places all left-subtree values before it.

Hint level 3: Use a value-to-inorder-index map and pass traversal segment boundaries rather than copying arrays.

Edge cases:
- Empty traversal arrays.
- A single node.
- Inconsistent traversal inputs or duplicate values, which violate the usual assumptions.

Common mistakes:
- Mixing up the left-subtree size when splitting preorder.
- Repeatedly slicing arrays, which may add avoidable copying cost.

How to explain it in an interview:
I would take the root from the start of the preorder segment and locate it in inorder. That position tells me how many nodes belong to the left subtree, so I can split both traversal ranges correctly. A hash map keeps the construction O(n) overall.

Follow-up: Reconstruct a tree from inorder and postorder traversals.

## [DSA] BST: Lowest Common Ancestor of a Binary Search Tree (easy)
Problem: Find the lowest node in a BST that has both given nodes somewhere in its subtree, allowing a node to be its own ancestor. In a BST rooted at `6`, the LCA of `2` and `8` is `6`.

How to recognise the pattern:
Look for a common ancestor in a BST, where values determine which subtree contains each target.

Brute force:
Search from the root for each target's path, then compare the paths to find their last common node. This takes O(h) time and O(h) space for stored paths.

Optimal approach:
1. Start at the root.
2. If both target values are smaller, move left.
3. If both are larger, move right.
4. Otherwise the current node is where the paths split, so return it.
Time: O(h); space: O(1) iteratively.

Hint level 1: Where do the two target paths stop sharing the same direction?

Hint level 2: Use the BST ordering to move toward both targets together.

Hint level 3: The first node whose value lies between the two target values (inclusive) is the LCA.

Edge cases:
- One target is the root.
- One target is an ancestor of the other.
- One or both target nodes are absent, if the prompt does not guarantee presence.

Common mistakes:
- Applying the BST shortcut to an arbitrary binary tree.
- Ignoring whether the targets are guaranteed to exist.

How to explain it in an interview:
I would use the BST ordering to move down from the root. If both targets are smaller, their LCA is left; if both are larger, it is right. Otherwise the current node is the split point and therefore the lowest common ancestor.

Follow-up: Find the LCA in a general binary tree without BST ordering.
