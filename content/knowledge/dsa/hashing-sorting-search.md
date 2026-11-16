---
category: DSA
roleTag: GENERAL
topic: hashing-sorting-search
---

## [DSA] Hashing: Contains Duplicate (easy)
Problem: Determine whether an array contains any value more than once. For `[1,2,3,1]`, the answer is true.

How to recognise the pattern:
Look for duplicate detection, membership checks, or repeated values without needing their sorted order.

Brute force:
Compare every pair of elements. This takes O(n²) time and O(1) extra space.

Optimal approach:
1. Create a hash set.
2. Scan each value; if it is already present, return true.
3. Otherwise insert it and continue.
4. If the scan finishes, return false.
Time: O(n) average; space: O(n).

Hint level 1: How can you remember values you have already seen?

Hint level 2: Use a data structure with fast membership checks.

Hint level 3: Insert each value into a set and stop at the first failed insertion.

Edge cases:
- Empty or one-element arrays.
- All values are distinct.
- Many copies of the same value.

Common mistakes:
- Sorting the input when modifying it is not allowed.
- Claiming worst-case constant-time hashing without qualification.

How to explain it in an interview:
I would scan the array once and keep a set of previously seen values. If a value is already in the set, a duplicate exists. The expected time is O(n), with O(n) extra space.

Follow-up: Find every duplicated value and report its frequency.

## [DSA] Sorting: Merge Intervals (medium)
Problem: Combine intervals that overlap so the result contains non-overlapping ranges with the same coverage. For `[[1,3],[2,6],[8,10]]`, the merged result is `[[1,6],[8,10]]`.

How to recognise the pattern:
Look for overlapping ranges, meeting schedules, time spans, or requests to combine intervals.

Brute force:
Compare each interval against every other interval repeatedly and merge overlaps until stable. A straightforward implementation can take O(n²) or worse depending on repeated merging; extra space depends on the representation.

Optimal approach:
1. Sort intervals by start value.
2. Add the first interval to the result.
3. For each next interval, compare its start with the last result interval's end.
4. If they overlap, extend the end; otherwise append a new interval.
Time: O(n log n); space: O(n) for the output (sorting space depends on the sort).

Hint level 1: What ordering makes it easy to decide whether the next interval overlaps the current one?

Hint level 2: Sort by start time so intervals that can overlap become adjacent.

Hint level 3: Maintain one merged interval and extend its end whenever the next start is at most the current end.

Edge cases:
- Empty input.
- Nested intervals.
- Touching endpoints, depending on whether the problem defines them as overlapping.

Common mistakes:
- Sorting by end instead of start without adapting the algorithm.
- Mishandling inclusive versus exclusive endpoints.

How to explain it in an interview:
I would sort intervals by their starting point, then build the result from left to right. Since starts are ordered, I only need to compare the next interval with the last merged interval. The total time is O(n log n), dominated by sorting.

Follow-up: Insert a new interval into an already sorted, non-overlapping list.

## [DSA] Binary search: Binary Search (easy)
Problem: Find the index of a target in a sorted array, returning a not-found result if it is absent. In `[1,3,5,7,9]`, searching for `7` returns index `3`.

How to recognise the pattern:
Look for sorted data and a search space that can be halved after each comparison.

Brute force:
Scan every element until the target is found. This takes O(n) time and O(1) space.

Optimal approach:
1. Set low and high to the search boundaries.
2. Compute the middle index safely.
3. If the middle value matches, return it.
4. If it is smaller, search the right half; otherwise search the left half.
5. Stop when the boundaries cross.
Time: O(log n); space: O(1) iteratively.

Hint level 1: Can one comparison eliminate half of the remaining candidates?

Hint level 2: Compare the target with the middle element of the sorted range.

Hint level 3: Maintain a valid inclusive or half-open search interval and update exactly one boundary each iteration.

Edge cases:
- Empty array.
- Target at either boundary.
- Duplicate values if any matching index is acceptable or a specific boundary is required.

Common mistakes:
- Off-by-one errors in boundary updates.
- Computing the midpoint as `(low + high) / 2` in languages where overflow is possible.

How to explain it in an interview:
I would maintain a search interval over the sorted array and compare the target with its midpoint. Each comparison discards half the remaining elements. The iterative algorithm uses O(log n) time and O(1) extra space.

Follow-up: Find the first or last occurrence when duplicates are present.

## [DSA] Hashing: Group Anagrams (medium)
Problem: Group words that contain the same characters with the same frequencies. For `eat, tea, tan, ate, nat, bat`, the groups are `[eat, tea, ate]`, `[tan, nat]`, and `[bat]`.

How to recognise the pattern:
Look for grouping by a canonical representation, where order differs but underlying character counts match.

Brute force:
For each word, compare it with existing groups by checking anagram equivalence. This can take O(n² × L log L) or similar time depending on the comparison method.

Optimal approach:
1. Create a map from a canonical key to a list of words.
2. For each word, build a key by sorting its characters or by recording its character-frequency tuple.
3. Append the word to the matching map entry.
4. Return the map's groups.
Time: O(n × L log L) with sorted keys, or O(n × L) for a fixed alphabet frequency key; space: O(n × L).

Hint level 1: What compact key would be identical for every anagram?

Hint level 2: Sort the letters or count each letter.

Hint level 3: Use the canonical key as a hash-map key and append words with the same key.

Edge cases:
- Empty words.
- Repeated letters.
- Case sensitivity and Unicode rules.

Common mistakes:
- Using only the set of letters rather than frequencies.
- Forgetting that different words can map to the same canonical key.

How to explain it in an interview:
I would map each word to a canonical representation of its character multiset. Words with the same key belong in the same group. Sorting each word is simple; a frequency signature can reduce per-word work for a fixed alphabet.

Follow-up: Group anagrams while preserving the original order of groups, or support Unicode normalization.

## [DSA] Sorting: Top K Frequent Elements (medium)
Problem: Return the k values that occur most often in an array. For `[1,1,1,2,2,3]` and `k = 2`, one valid result is `[1,2]`.

How to recognise the pattern:
Look for most frequent, top k, ranking by counts, or a need to avoid fully sorting all distinct values.

Brute force:
Count frequencies, then sort all distinct values by frequency. This takes O(n + u log u) time and O(u) space, where u is the number of unique values.

Optimal approach:
1. Count each value with a hash map.
2. Keep the k highest-frequency values using a min-heap of size k, or use frequency buckets.
3. Return the selected values.
Time: O(n + u log k) with a heap; space: O(u + k). Bucket-based selection can be O(n) time and O(n) space.

Hint level 1: Do you need to sort every distinct value if only k are requested?

Hint level 2: First count occurrences, then retain only the best k candidates.

Hint level 3: Use a min-heap ordered by frequency so the smallest of the current top k can be removed.

Edge cases:
- k equals one.
- k equals the number of unique values.
- Ties in frequency when the output order is unspecified.

Common mistakes:
- Building a heap containing all elements rather than distinct values.
- Assuming a tie-breaking rule that the prompt does not require.

How to explain it in an interview:
I would count frequencies first, then select the k largest counts. A size-k min-heap keeps only the current best candidates, giving O(n + u log k) time. If only membership matters, I would not impose an unnecessary order on the result.

Follow-up: Return the elements in descending frequency order with a deterministic tie-break.

## [DSA] Binary search on answer: Koko Eating Bananas (medium)
Problem: Find the smallest integer eating speed that lets someone finish all banana piles within h hours, eating from only one pile per hour. For piles `[3,6,7,11]` and `h = 8`, the minimum speed is `4`.

How to recognise the pattern:
Look for a minimum or maximum feasible value, a monotonic yes/no condition, and a numeric answer range.

Brute force:
Try each possible speed and calculate the required hours. This takes O(n × M) time where M is the maximum pile size, with O(1) extra space.

Optimal approach:
1. Set the lowest possible speed and the maximum pile size as the search bounds.
2. For a candidate speed, sum the hours needed using ceiling division for each pile.
3. If the total hours fit, try a slower speed; otherwise try a faster one.
4. Return the smallest feasible speed.
Time: O(n log M); space: O(1).

Hint level 1: Can you test whether a proposed speed is feasible?

Hint level 2: Feasibility changes monotonically: if a speed works, every faster speed also works.

Hint level 3: Binary-search the first speed whose total required hours is at most h.

Edge cases:
- One pile.
- h equals the number of piles.
- Large values where arithmetic overflow may occur.

Common mistakes:
- Using floor division instead of ceiling division.
- Searching for any feasible speed rather than the minimum feasible one.

How to explain it in an interview:
I would binary-search the speed rather than simulate every possible speed. The feasibility check sums the ceiling of pile size divided by candidate speed. Because feasibility is monotonic, the first feasible speed can be found in O(n log M).

Follow-up: Minimize the maximum workload assigned to workers under a fixed number of days.

## [DSA] Binary search: Search in Rotated Sorted Array (hard)
Problem: Search for a target in a sorted array that has been rotated at an unknown pivot, with distinct values. For `[4,5,6,7,0,1,2]`, searching for `0` returns index `4`.

How to recognise the pattern:
Look for sorted data rotated at a pivot, with a logarithmic-time requirement.

Brute force:
Scan all elements. This takes O(n) time and O(1) space.

Optimal approach:
1. Binary-search the current interval.
2. Determine which half is sorted by comparing its endpoints with the middle value.
3. Check whether the target lies within that sorted half's value range.
4. Keep the half that can contain the target and repeat.
Time: O(log n); space: O(1).

Hint level 1: Even after rotation, what remains true about at least one half around the midpoint?

Hint level 2: At each step, identify the half that is still sorted.

Hint level 3: Use the sorted half's boundary values to decide whether the target belongs there; otherwise search the other half.

Edge cases:
- Target absent.
- Rotation pivot at either end (effectively unrotated).
- Single-element array.

Common mistakes:
- Assuming the entire current interval is sorted.
- Incorrectly using strict versus inclusive range checks.

How to explain it in an interview:
I would use binary search and identify which half is sorted at every iteration. I then check whether the target falls within that half's bounds and discard the other half if it cannot contain the target. With distinct values, this remains O(log n) time and O(1) space.

Follow-up: Handle duplicate values, where identifying the sorted half can become ambiguous.

## [DSA] Binary search on answer: Median of Two Sorted Arrays (hard)
Problem: Find the median of two sorted arrays without fully merging them, aiming for logarithmic time in the smaller array's length. For `[1,3]` and `[2]`, the median is `2`.

How to recognise the pattern:
Look for two sorted arrays, a median or kth element, and a strict logarithmic-time requirement.

Brute force:
Merge the arrays and select the middle element or pair. This takes O(m+n) time and O(m+n) space if a new merged array is built.

Optimal approach:
1. Binary-search how many elements to take from the shorter array's left partition.
2. Derive the number taken from the other array so the combined left partition has the required size.
3. Check that the largest left value from either array is no greater than the smallest right value from either array.
4. Adjust the partition until valid; compute the median from the boundary values.
Time: O(log min(m,n)); space: O(1).

Hint level 1: Can the median be described by splitting both arrays into a left half and a right half?

Hint level 2: Choose partition sizes so the left side contains half the total elements.

Hint level 3: Binary-search the partition in the shorter array and use four boundary values to test whether the partition is valid.

Edge cases:
- One array is empty.
- Total length is even versus odd.
- Very small arrays where a partition boundary is outside an array.

Common mistakes:
- Binary-searching the longer array.
- Accessing a partition boundary without handling an empty side.

How to explain it in an interview:
I would partition both sorted arrays so the left partition contains half the total elements. A valid partition has every left-side value no greater than every right-side value. Searching the partition in the smaller array gives O(log min(m,n)) time and O(1) space.

Follow-up: Find the kth smallest element in two sorted arrays.
