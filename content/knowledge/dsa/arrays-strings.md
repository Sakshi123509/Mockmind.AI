---
category: DSA
roleTag: GENERAL
topic: arrays-strings
---

## [DSA] Arrays: Two Sum (easy)
Problem: Given an integer array and a target, find two different positions whose values add to the target. For `[2, 7, 11, 15]` and target `9`, return indices `0` and `1`.

How to recognise the pattern:
Look for a pair, a target sum, and a requirement to return indices; a single pass may be possible.

Brute force:
Check every pair of indices. This takes O(n²) time and O(1) extra space.

Optimal approach:
1. Scan values from left to right while storing each value's index in a hash map.
2. For the current value, calculate the complement `target - value`.
3. If the complement is already stored, return its index and the current index; otherwise store the current value.
Time: O(n) average; space: O(n).

Hint level 1: Can you avoid checking every pair?

Hint level 2: Think about the value that would complete the current number to reach the target.

Hint level 3: Before storing the current value, look up its complement in a hash map.

Edge cases:
- No valid pair exists, if the input contract allows it.
- Duplicate values may form the answer, such as `[3, 3]` with target `6`.
- Do not use the same array position twice.

Common mistakes:
- Storing the current value before checking can incorrectly reuse one index.
- Returning values instead of the requested indices.

How to explain it in an interview:
 I would use a hash map to remember values already visited and their indices. For each number, I check whether its complement has appeared earlier. This gives average O(n) time with O(n) extra space.

Follow-up: Return all unique pairs rather than just one pair.

## [DSA] Strings: Valid Anagram (easy)
Problem: Decide whether two strings contain exactly the same characters with the same frequencies. For example, `listen` and `silent` are anagrams.

How to recognise the pattern:
Look for rearrangement, same character counts, or a requirement to ignore character order.

Brute force:
Sort both strings and compare them. This takes O(n log n) time and O(n) space for typical sorting implementations.

Optimal approach:
1. If lengths differ, return false.
2. Count each character in the first string and subtract counts while scanning the second.
3. If any count becomes invalid, return false; otherwise return true.
Time: O(n) for a fixed character set; space: O(1) for a fixed alphabet or O(k) for k distinct characters.

Hint level 1: Does character order matter here?

Hint level 2: Instead of comparing positions, compare how often each character occurs.

Hint level 3: Build a frequency table and verify that both strings produce identical counts.

Edge cases:
- Empty strings.
- Repeated characters with different frequencies.
- Uppercase, punctuation, or Unicode if the input rules include them.

Common mistakes:
- Comparing only the set of characters and ignoring frequency.
- Assuming lowercase English letters when the prompt allows a wider character set.

How to explain it in an interview:
I would first compare lengths, then compare character frequencies. A frequency table avoids sorting and runs in linear time for a fixed alphabet. I would clarify whether case and spaces are significant.

Follow-up: Support Unicode characters or determine whether two strings are anagrams after removing spaces and punctuation.

## [DSA] Two pointers: Container With Most Water (medium)
Problem: Choose two vertical lines that, together with the horizontal axis, hold the largest possible amount of water. For heights `[1,8,6,2,5,4,8,3,7]`, the best pair is the lines at indices `1` and `8`, giving area `7 × 7 = 49`.

How to recognise the pattern:
Look for a pair of endpoints, area or distance between them, and a sorted-by-position structure where moving an endpoint can eliminate candidates.

Brute force:
Evaluate every pair and calculate width times the shorter height. This takes O(n²) time and O(1) space.

Optimal approach:
1. Start with pointers at both ends and compute the current area.
2. Keep the best area seen.
3. Move the pointer at the shorter line inward, because moving the taller line cannot improve the limiting height while width shrinks.
4. Continue until the pointers meet.
Time: O(n); space: O(1).

Hint level 1: Can you discard many pairs without evaluating them?

Hint level 2: Start with the widest possible container.

Hint level 3: The shorter side limits the water level, so move that side inward and update the maximum area.

Edge cases:
- Fewer than two lines.
- Equal-height endpoints.
- Maximum area near the middle rather than at an endpoint.

Common mistakes:
- Moving the taller pointer instead of the shorter one.
- Forgetting that width is the distance between indices.

How to explain it in an interview:
I would begin with the widest pair and calculate its area. The shorter line is the limiting side, so moving the taller side cannot create a better area at that width. Moving the shorter side lets us search all useful candidates in O(n) time.

Follow-up: Return the indices of the best pair, or solve a version where each line has a cost.

## [DSA] Sliding window: Longest Substring Without Repeating Characters (medium)
Problem: Find the length of the longest contiguous substring that contains no repeated characters. For `abcabcbb`, the answer is `3`, from `abc`.

How to recognise the pattern:
Look for a longest or shortest contiguous substring/subarray satisfying a condition; a window can expand and contract.

Brute force:
Enumerate all substrings and check each for duplicate characters. This can take O(n³) time with repeated checking, or O(n²) with incremental sets; space depends on the checker.

Optimal approach:
1. Maintain a window with no repeated characters and a set or last-seen index map.
2. Extend the right edge one character at a time.
3. When a duplicate enters, move the left edge until the window is valid (or jump it past the duplicate's previous index).
4. Update the maximum length.
Time: O(n); space: O(min(n, alphabet size)).

Hint level 1: What does contiguous mean, and can the valid region be maintained as you scan?

Hint level 2: Keep a window that is always free of duplicates.

Hint level 3: Track each character's last index; when repeated, move the left boundary to `max(left, lastSeen + 1)`.

Edge cases:
- Empty string.
- All characters identical.
- A repeated character whose previous occurrence is before the current window.

Common mistakes:
- Moving the left boundary backwards.
- Updating the answer before restoring the window invariant.

How to explain it in an interview:
I would use a sliding window whose contents are always unique. A last-seen map lets me move the left boundary directly past a repeated character. Each index is processed a constant number of times, so the solution is linear.

Follow-up: Return the actual substring, or solve the version with at most k distinct characters.

## [DSA] Prefix sums: Subarray Sum Equals K (medium)
Problem: Count contiguous subarrays whose elements sum to `k`. For `[1,1,1]` with `k = 2`, there are two such subarrays.

How to recognise the pattern:
Look for a count of contiguous ranges with a target sum, especially when negative values mean a sliding window is unreliable.

Brute force:
Enumerate all start and end positions while accumulating sums. This takes O(n²) time and O(1) extra space.

Optimal approach:
1. Keep a running prefix sum and a map from prefix-sum value to how often it has appeared.
2. Seed the map with sum `0` occurring once.
3. At each position, add the frequency of `currentSum - k` to the answer.
4. Record the current prefix sum.
Time: O(n) average; space: O(n).

Hint level 1: Can a subarray sum be expressed as the difference of two prefix sums?

Hint level 2: At each endpoint, ask how many earlier prefix sums would leave a difference of k.

Hint level 3: Use a frequency map for prefix sums, initialized with `{0: 1}`.

Edge cases:
- Negative and zero values.
- A target of zero.
- Multiple earlier prefixes with the same sum.

Common mistakes:
- Using a set instead of frequencies, which loses multiple subarrays.
- Forgetting the initial zero prefix.

How to explain it in an interview:
I would convert each subarray sum into a difference between two prefix sums. For every current prefix, I count earlier prefixes equal to `current - k`. A frequency map makes the expected running time O(n), even when values are negative.

Follow-up: Return the actual ranges, or count subarrays whose sum lies within a range.

## [DSA] Arrays: Product of Array Except Self (medium)
Problem: Build an output where each position contains the product of every input value except the value at that position. For `[1,2,3,4]`, the result is `[24,12,8,6]`, without using division.

How to recognise the pattern:
Look for products excluding the current index, a no-division restriction, or a request for linear time.

Brute force:
For each index, multiply every other element. This takes O(n²) time and O(1) extra space if output storage is excluded.

Optimal approach:
1. Store the product of all values to the left of each index in the output.
2. Traverse from right to left while maintaining the product to the right.
3. Multiply the stored left product by the running right product.
Time: O(n); auxiliary space: O(1) excluding the output array.

Hint level 1: Can each answer be split into a left-side product and a right-side product?

Hint level 2: Make one pass for products before each index and another for products after it.

Hint level 3: Use the output array for prefix products, then multiply by a running suffix product.

Edge cases:
- One or more zeros.
- Negative values.
- A single-element input if allowed by the constraints.

Common mistakes:
- Using division despite the restriction.
- Accidentally including the current element in its own product.

How to explain it in an interview:
I would calculate prefix products into the result array, then multiply each position by a suffix product in a reverse pass. This avoids division and uses O(n) time. The only extra working storage is a running suffix product.

Follow-up: Return products modulo a number, or handle very large products safely.

## [DSA] Two pointers: Trapping Rain Water (hard)
Problem: Given non-negative bar heights, calculate how much water remains between them after raining. For `[0,1,0,2,1,0,1,3,2,1,2,1]`, the trapped volume is `6`.

How to recognise the pattern:
Look for water bounded by taller bars on both sides, with the contribution at an index determined by the smaller boundary maximum.

Brute force:
At every index, scan left and right to find the tallest boundaries, then add the trapped amount. This takes O(n²) time and O(1) extra space.

Optimal approach:
1. Place pointers at both ends and track the maximum height seen from each side.
2. The side with the smaller known maximum determines the water level that can safely be finalized.
3. Update that side's maximum and add the difference between it and the current height when positive.
4. Move inward until the pointers meet.
Time: O(n); space: O(1).

Hint level 1: What determines the water level above one bar?

Hint level 2: At any position, the lower of the best left and right boundaries is the limiting height.

Hint level 3: Use two pointers and process the side with the smaller running maximum, accumulating its water contribution.

Edge cases:
- Empty or one-bar arrays.
- Monotonically increasing or decreasing heights.
- Bars that are taller than the current boundary and trap no water.

Common mistakes:
- Adding negative water when a bar exceeds the running maximum.
- Moving the side with the larger boundary before the smaller side is resolved.

How to explain it in an interview:
I would track the maximum wall seen from each end with two pointers. The smaller boundary is the limiting side, so its trapped water can be computed immediately. This gives O(n) time and O(1) auxiliary space.

Follow-up: Return the trapped-water profile at every index, or solve the problem with streaming input.

## [DSA] Sliding window: Minimum Size Subarray Sum (easy)
Problem: Find the shortest contiguous subarray whose sum is at least a positive target, and return its length. For target `7` and `[2,3,1,2,4,3]`, the answer is `2`, from `[4,3]`.

How to recognise the pattern:
Look for a shortest contiguous range with a threshold condition and strictly positive array values.

Brute force:
Check every start position and extend its end until the sum reaches the target. This takes O(n²) time and O(1) space.

Optimal approach:
1. Expand the right edge and add its value to the running sum.
2. While the sum is at least the target, update the minimum length and shrink from the left.
3. Return zero or the required sentinel if no qualifying window exists.
Time: O(n); space: O(1).

Hint level 1: Can a valid window be shortened without losing the condition?

Hint level 2: Because all values are positive, removing a leftmost value can only reduce the sum.

Hint level 3: Expand to reach the target, then shrink as much as possible while remaining valid.

Edge cases:
- No qualifying subarray.
- A single element already meets the target.
- Target larger than the total sum.

Common mistakes:
- Applying this exact shrinking rule when negative values are allowed.
- Returning an uninitialized minimum when no window qualifies.

How to explain it in an interview:
I would use a variable-size sliding window because all values are positive. I expand until the sum reaches the target, then shrink from the left to find the shortest valid range. Each pointer moves at most n times, giving O(n) time.

Follow-up: Return the start and end indices, or solve the version where negative values are permitted.
