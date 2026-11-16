---
category: DSA
roleTag: GENERAL
topic: linear-structures
---

## [DSA] Linked list: Reverse Linked List (easy)
Problem: Reverse the direction of every link in a singly linked list and return the new head. For `1 → 2 → 3`, the result is `3 → 2 → 1`.

How to recognise the pattern:
Look for changing link direction, in-place reversal, or a request to reverse a singly linked list.

Brute force:
Copy node values into an array and rebuild the list in reverse order. This takes O(n) time and O(n) extra space.

Optimal approach:
1. Keep a previous pointer initially null and a current pointer at the head.
2. Save the next node before changing the current node's link.
3. Point the current node to previous, then advance both pointers.
4. Return previous as the new head.
Time: O(n); space: O(1).

Hint level 1: Can you reverse one pointer at a time without losing the rest of the list?

Hint level 2: Keep track of the previous node and save the next node before rewiring.

Hint level 3: Iterate through the list, reverse each `next` link, and advance until current becomes null.

Edge cases:
- Empty list.
- One node.
- Two nodes.

Common mistakes:
- Overwriting `next` before saving the next node.
- Returning the old head instead of the new head.

How to explain it in an interview:
I would traverse the list once using previous and current pointers. Before reversing a link, I save the next node so the remaining list is not lost. The new head is the final previous pointer, and the operation uses O(1) extra space.

Follow-up: Reverse nodes in groups of k.

## [DSA] Stack: Valid Parentheses (easy)
Problem: Check whether every opening bracket is closed by the correct type of bracket and in the correct order. For `({[]})`, the string is valid; for `([)]`, it is not.

How to recognise the pattern:
Look for nested delimiters, matching pairs, or last-opened-first-closed behavior.

Brute force:
For each opening bracket, search forward for a matching closing bracket and repeatedly remove matched pairs. This can take O(n²) time with repeated scans and edits.

Optimal approach:
1. Scan characters from left to right.
2. Push each opening bracket onto a stack.
3. For a closing bracket, check that the stack is non-empty and its top is the matching opener; then pop.
4. The string is valid only if the stack is empty at the end.
Time: O(n); space: O(n).

Hint level 1: Which data structure naturally matches the most recently opened bracket?

Hint level 2: Use last-in, first-out order.

Hint level 3: Push openers and require every closer to match the current stack top.

Edge cases:
- Empty string.
- A closing bracket appears first.
- Extra opening brackets remain at the end.

Common mistakes:
- Checking only the number of opening and closing brackets.
- Popping without checking that the stack is non-empty.

How to explain it in an interview:
I would use a stack because nested brackets must close in reverse order of opening. Each closing bracket must match the top opener, and no unmatched opener can remain at the end. Each character is processed once, so the time is O(n).

Follow-up: Support additional bracket types or report the index of the first invalid character.

## [DSA] Queue: Implement Queue Using Stacks (easy)
Problem: Design a first-in-first-out queue using stack operations only. For example, enqueueing `1`, then `2`, should make `1` the next value returned by dequeue.

How to recognise the pattern:
Look for implementing FIFO behavior with LIFO-only operations.

Brute force:
Move elements between stacks for every dequeue until the oldest element is exposed. This can take O(n) per dequeue and O(n) space.

Optimal approach:
1. Maintain an input stack for newly added elements and an output stack for removals.
2. Push every enqueue onto the input stack.
3. When dequeue or peek is requested and the output stack is empty, move all input elements to output.
4. Use the top of output; each element moves at most once between stacks.
Amortized time: O(1) per operation; worst-case transfer: O(n); space: O(n).

Hint level 1: How can reversing the input stack expose the oldest item?

Hint level 2: Use one stack for incoming values and another for outgoing values.

Hint level 3: Transfer only when the outgoing stack is empty, not on every operation.

Edge cases:
- Dequeue from an empty queue.
- Peek after several enqueues.
- Interleaved enqueue and dequeue operations.

Common mistakes:
- Moving items back and forth on every operation.
- Claiming each individual operation is worst-case O(1).

How to explain it in an interview:
I would use two stacks: one for incoming values and one for outgoing values. When the outgoing stack is empty, I transfer all incoming values, which reverses their order. Each element is transferred at most once, so operations are O(1) amortized.

Follow-up: Implement the queue with a single stack and recursion.

## [DSA] Monotonic stack: Daily Temperatures (medium)
Problem: For each day, find how many days must pass until a warmer temperature occurs, or return zero if none does. For `[73,74,75,71,69,72,76,73]`, the result is `[1,1,4,2,1,1,0,0]`.

How to recognise the pattern:
Look for the next greater element to the right, or distance until a future value exceeds the current value.

Brute force:
For each day, scan forward until a warmer day is found. This takes O(n²) time and O(1) extra space.

Optimal approach:
1. Keep indices in a stack whose temperatures are in decreasing order.
2. For each new day, while its temperature is warmer than the temperature at the stack top, pop that index and calculate the distance.
3. Push the current index.
4. Unresolved indices remain zero.
Time: O(n); space: O(n).

Hint level 1: Can unresolved days wait until a warmer day arrives?

Hint level 2: Keep indices whose next warmer day has not yet been found.

Hint level 3: Use a decreasing stack; a warmer current temperature resolves all smaller temperatures at the top.

Edge cases:
- No warmer day occurs later.
- All temperatures are equal.
- A warmer day occurs immediately after the current day.

Common mistakes:
- Storing temperatures instead of indices when distances are required.
- Popping on equal temperatures when the condition requires strictly warmer.

How to explain it in an interview:
I would maintain a decreasing stack of unresolved day indices. When a warmer temperature arrives, it resolves every smaller temperature at the top, and the index difference gives the wait. Every index is pushed and popped at most once, so the solution is O(n).

Follow-up: Find the next warmer day in a circular temperature array.

## [DSA] Heap and priority queue: Kth Largest Element in an Array (medium)
Problem: Find the kth largest value without requiring the array to be sorted. For `[3,2,1,5,6,4]` and `k = 2`, the answer is `5`.

How to recognise the pattern:
Look for kth largest/smallest, streaming top-k, or repeated access to the best-ranked item.

Brute force:
Sort the array and select the element at the appropriate position. This takes O(n log n) time and O(1) or O(n) auxiliary space depending on the sorting implementation.

Optimal approach:
1. Maintain a min-heap containing at most k values.
2. Insert each value; if the heap grows beyond k, remove its smallest value.
3. At the end, the heap contains the k largest values, and its root is the kth largest.
Time: O(n log k); space: O(k).

Hint level 1: Can you keep only the k largest values seen so far?

Hint level 2: Use a min-heap so the smallest among the current top k is easy to remove.

Hint level 3: Keep heap size k; the root after processing all values is the answer.

Edge cases:
- k equals one.
- k equals the array length.
- Duplicate values count as separate positions unless the prompt says distinct.

Common mistakes:
- Using a max-heap of all n values unnecessarily.
- Confusing kth largest with the element at index k after sorting ascending.

How to explain it in an interview:
I would use a min-heap of size k. Whenever it grows beyond k, I remove its smallest value, leaving the k largest values seen so far. The heap root is the kth largest, with O(n log k) time and O(k) space.

Follow-up: Find the kth largest element in a continuous stream of values.

## [DSA] Linked list: Merge Two Sorted Lists (easy)
Problem: Combine two sorted singly linked lists into one sorted list by reusing their nodes. For `1 → 2 → 4` and `1 → 3 → 4`, one valid result is `1 → 1 → 2 → 3 → 4 → 4`.

How to recognise the pattern:
Look for merging two already sorted sequences or lists.

Brute force:
Collect all values, sort them, and build a new list. This takes O((m+n) log(m+n)) time and O(m+n) space.

Optimal approach:
1. Use a dummy node to simplify the head case.
2. Compare the current nodes of both lists and attach the smaller one.
3. Advance the list whose node was attached.
4. Attach the remaining suffix when one list ends.
Time: O(m+n); extra space: O(1) when reusing nodes.

Hint level 1: Can the sorted order tell you which current node belongs next?

Hint level 2: Compare only the two current heads.

Hint level 3: Use a dummy head and repeatedly link the smaller current node, then append the remainder.

Edge cases:
- One or both lists are empty.
- Equal values.
- Lists have very different lengths.

Common mistakes:
- Losing the remainder of a list after relinking.
- Forgetting to attach the unconsumed suffix.

How to explain it in an interview:
I would use two pointers because both lists are already sorted. At each step I attach the smaller current node to a result list, then advance that list's pointer. The merge takes O(m+n) time and constant auxiliary space when nodes are reused.

Follow-up: Merge k sorted linked lists efficiently.

## [DSA] Monotonic stack: Largest Rectangle in Histogram (hard)
Problem: Find the largest rectangular area that can fit entirely under adjacent histogram bars. For heights `[2,1,5,6,2,3]`, the maximum area is `10`, using bars of heights `5` and `6`.

How to recognise the pattern:
Look for the largest rectangle under bars, where each bar's usable width depends on the nearest shorter bar on both sides.

Brute force:
For every bar, scan left and right to find the nearest shorter bars, then compute its maximal rectangle. This takes O(n²) time and O(1) extra space.

Optimal approach:
1. Maintain a stack of bar indices with increasing heights.
2. When a shorter bar arrives, pop taller bars; each popped bar is the limiting height of a rectangle.
3. Use the new stack top as the previous smaller boundary and the current index as the next smaller boundary.
4. Compute area as height times the width between those boundaries; use a final sentinel to flush the stack.
Time: O(n); space: O(n).

Hint level 1: For each bar, what determines the widest rectangle in which it is the minimum height?

Hint level 2: The nearest shorter bar on each side limits its width.

Hint level 3: Use an increasing stack of indices; when a bar is popped, the current index is its right boundary and the new stack top is its left boundary.

Edge cases:
- Empty histogram.
- Increasing heights, which may leave many indices pending.
- Equal heights, where the pop condition must be consistent.

Common mistakes:
- Calculating width without excluding the shorter boundary bars.
- Forgetting to process remaining stack entries after the scan.

How to explain it in an interview:
I would use an increasing monotonic stack of bar indices. When a shorter bar appears, it tells me the right boundary for taller bars being popped, while the new stack top gives the left boundary. Each bar is pushed and popped once, so the algorithm is O(n).

Follow-up: Return the actual left and right boundaries of a maximum rectangle, or support point updates to bar heights.

## [DSA] Heap and priority queue: Find Median from Data Stream (hard)
Problem: Design a structure that accepts numbers one at a time and can report the median of all values seen so far. For the stream `5, 2, 10`, the median after all three values is `5`.

How to recognise the pattern:
Look for a continuously changing median, online input, and efficient insertion plus median queries.

Brute force:
Insert each value into a sorted array and read the middle position(s). Insertion takes O(n), while median lookup is O(1); total insertion cost can be O(n²).

Optimal approach:
1. Maintain a max-heap for the lower half and a min-heap for the upper half.
2. Insert each new value into the appropriate heap.
3. Rebalance so heap sizes differ by at most one and every lower-half value is no greater than every upper-half value.
4. Read the median from the larger heap's root, or average both roots when sizes match.
Insertion: O(log n); median query: O(1); space: O(n).

Hint level 1: Can the data be split into a lower half and an upper half?

Hint level 2: Keep the largest lower-half value and smallest upper-half value accessible.

Hint level 3: Use a max-heap and min-heap, rebalance their sizes, and read the middle boundary value(s).

Edge cases:
- No values have been inserted yet.
- Even versus odd number of values.
- Negative and duplicate values.

Common mistakes:
- Reversing which heap is a max-heap and which is a min-heap.
- Allowing heap sizes or partition ordering to become invalid.

How to explain it in an interview:
I would split the stream into a lower half and an upper half using two heaps. The max-heap exposes the largest lower value and the min-heap exposes the smallest upper value. Rebalancing keeps the median at the roots, so insertion is O(log n) and querying is O(1).

Follow-up: Support deletion of arbitrary values while maintaining the running median.
