---
category: DSA
roleTag: GENERAL
topic: dp-greedy-bits
---

## [DSA] Dynamic programming (1D): Climbing Stairs (easy)
Problem: Count the distinct ways to reach the top of n steps when each move advances one or two steps. For `n = 3`, the ways are `1+1+1`, `1+2`, and `2+1`, so the answer is `3`.

How to recognise the pattern:
Look for counting ways to reach a position where the last move can come from a small set of previous states.

Brute force:
Recursively try both one-step and two-step moves. This takes O(2^n) time in the naive version and O(n) recursion space.

Optimal approach:
1. Define dp[i] as the number of ways to reach step i.
2. The base values are dp[0] = 1 and dp[1] = 1.
3. Use dp[i] = dp[i-1] + dp[i-2].
4. Keep only the previous two values.
Time: O(n); space: O(1).

Hint level 1: What could the final move have been before reaching step n?

Hint level 2: Either one step from n-1 or two steps from n-2.

Hint level 3: Add the counts for those two predecessor states and roll the values forward.

Edge cases:
- n equals zero, depending on the definition of an empty climb.
- n equals one.
- Large n may overflow a fixed-width integer.

Common mistakes:
- Using the wrong base case for dp[0].
- Counting sequences as combinations and treating `1+2` as the same as `2+1`.

How to explain it in an interview:
I would define the state as the number of ways to reach each step. The last move must come from one or two steps earlier, so the recurrence adds those two counts. Since only two previous states are needed, I can solve it in O(n) time and O(1) space.

Follow-up: Allow steps of size 1, 2, or 3, or introduce forbidden steps.

## [DSA] Greedy: Best Time to Buy and Sell Stock (easy)
Problem: Choose one day to buy a stock and a later day to sell it for the largest positive profit. For prices `[7,1,5,3,6,4]`, the maximum profit is `5`, buying at `1` and selling at `6`.

How to recognise the pattern:
Look for one buy followed by one sell, maximizing a difference, with the buy required to happen first.

Brute force:
Check every buy day against every later sell day. This takes O(n²) time and O(1) space.

Optimal approach:
1. Track the minimum price seen so far.
2. At each day, calculate the profit from selling at today's price.
3. Update the best profit and then update the minimum price.
Time: O(n); space: O(1).

Hint level 1: What information from earlier days is enough to evaluate selling today?

Hint level 2: The lowest price seen before today.

Hint level 3: Keep a running minimum and compare each price against it.

Edge cases:
- Empty or one-day price list.
- Prices decrease every day.
- Multiple days share the same minimum or maximum.

Common mistakes:
- Allowing a sell before the chosen buy day.
- Returning a negative profit when no profitable trade exists and the prompt expects zero.

How to explain it in an interview:
I would scan prices once while keeping the minimum price seen so far. Each day's possible profit is its price minus that minimum, and I update the best profit. This guarantees the buy occurs before the sell and uses O(n) time with O(1) space.

Follow-up: Allow multiple transactions, a transaction fee, or a cooldown day.

## [DSA] Bit manipulation: Single Number (easy)
Problem: Every value in an integer array appears twice except one value that appears once; find the unique value. For `[4,1,2,1,2]`, the answer is `4`.

How to recognise the pattern:
Look for pairs that cancel out, a unique unpaired integer, and a constant-extra-space requirement.

Brute force:
Count occurrences with a hash map. This takes O(n) time and O(n) space.

Optimal approach:
1. Initialize a result to zero.
2. XOR every array value into the result.
3. Equal values cancel because x XOR x is zero, and zero XOR the unique value leaves that value.
Time: O(n); space: O(1).

Hint level 1: What operation makes two identical bit patterns cancel?

Hint level 2: Consider XOR rather than addition.

Hint level 3: XOR every value; pairs cancel and the remaining value is the answer.

Edge cases:
- The array contains only one element.
- Negative integers, depending on language integer representation.
- Input violates the exactly-one-singleton assumption.

Common mistakes:
- Using OR or AND, which do not cancel equal pairs.
- Assuming XOR can recover a unique value if the multiplicity conditions differ.

How to explain it in an interview:
I would use XOR because it is associative and each value XORed with itself becomes zero. All duplicated values cancel, leaving the single value. The algorithm takes O(n) time and constant extra space.

Follow-up: Find two unique values when every other value appears exactly twice.

## [DSA] Intervals: Insert Interval (medium)
Problem: Insert a new interval into a list that is already sorted and non-overlapping, merging any overlaps. For `[[1,3],[6,9]]` and new interval `[2,5]`, the result is `[[1,5],[6,9]]`.

How to recognise the pattern:
Look for inserting one range into sorted, non-overlapping intervals while preserving order.

Brute force:
Append the new interval, sort all intervals, and merge overlaps. This takes O(n log n) time and O(n) output space.

Optimal approach:
1. Append intervals that end before the new interval begins.
2. Merge every interval that overlaps the new interval by expanding its start and end.
3. Append the merged interval.
4. Append all remaining intervals.
Time: O(n); space: O(n) for the output.

Hint level 1: Can you preserve the existing order without sorting again?

Hint level 2: Process intervals in three groups: before, overlapping, and after.

Hint level 3: Copy intervals before the new range, expand the new range through overlaps, then copy the rest.

Edge cases:
- New interval belongs at the beginning.
- New interval belongs at the end.
- New interval overlaps several existing intervals.

Common mistakes:
- Treating touching endpoints incorrectly for the problem's overlap convention.
- Appending the new interval before all overlaps have been merged.

How to explain it in an interview:
I would take advantage of the input already being sorted. I first copy intervals that are completely before the new one, then merge all overlaps into it, and finally append the remaining intervals. This is linear time because no re-sorting is needed.

Follow-up: Insert a batch of intervals, or support deletion of an interval range.

## [DSA] Dynamic programming (1D): House Robber (medium)
Problem: Choose non-adjacent houses to maximize the amount of money collected. For `[2,7,9,3,1]`, the best total is `12`, by taking `2`, `9`, and `1`.

How to recognise the pattern:
Look for maximizing a sum while adjacent choices are forbidden, with each position depending on a small number of previous decisions.

Brute force:
Enumerate every subset of houses and reject subsets containing adjacent indices. This takes O(2^n) time.

Optimal approach:
1. At each house, compare skipping it with taking its value plus the best result two positions back.
2. Define dp[i] = max(dp[i-1], value[i] + dp[i-2]).
3. Roll the two previous results as you scan.
Time: O(n); space: O(1).

Hint level 1: What are the two choices when you reach a house?

Hint level 2: Either skip this house or rob it and skip the previous one.

Hint level 3: Use the maximum of the previous best and current value plus the best from two positions earlier.

Edge cases:
- Empty list.
- One house.
- Zero or negative values if the input rules allow them.

Common mistakes:
- Adding the current house to dp[i-1], which may include the adjacent house.
- Mishandling the first two states.

How to explain it in an interview:
I would define the best result up to each index. At a house, I either skip it and keep the previous best, or take it and add its value to the best from two houses earlier. This gives O(n) time and O(1) extra space.

Follow-up: Return the chosen house indices, or solve the circular-house version.

## [DSA] Greedy: Jump Game (medium)
Problem: Determine whether the last array position can be reached when each value gives the maximum jump length from that position. For `[2,3,1,1,4]`, the end is reachable.

How to recognise the pattern:
Look for reachability in an array where each position provides a maximum forward jump.

Brute force:
Use recursion to try every allowed next jump. The worst-case number of paths can be exponential.

Optimal approach:
1. Track the farthest index reachable so far.
2. Scan indices from left to right while the current index is reachable.
3. Extend the farthest reach using `index + jump[index]`.
4. If the farthest reach reaches the last index, return true; otherwise false.
Time: O(n); space: O(1).

Hint level 1: What single piece of information summarizes all progress made so far?

Hint level 2: The farthest index reachable from any position already visited.

Hint level 3: Keep extending the reachable boundary and stop if the scan passes it.

Edge cases:
- One-element array.
- First value is zero.
- A zero blocks progress before the final index.

Common mistakes:
- Continuing to scan positions that cannot be reached.
- Treating a jump value as an exact distance rather than a maximum.

How to explain it in an interview:
I would maintain the farthest position reachable while scanning from left to right. If I reach an index beyond that boundary, the end cannot be reached; otherwise I extend the boundary. This greedy invariant gives O(n) time and O(1) space.

Follow-up: Return the minimum number of jumps needed to reach the end.

## [DSA] Dynamic programming (2D): Unique Paths (medium)
Problem: Count paths from the top-left to the bottom-right of a grid when movement is only right or down. In a 3-by-2 grid, there are `3` possible paths.

How to recognise the pattern:
Look for counting grid paths where each cell can be reached from a small set of predecessor cells.

Brute force:
Recursively explore every right and down path. The number of paths can grow combinatorially, with recursion depth O(R+C).

Optimal approach:
1. Define dp[r][c] as the number of ways to reach cell (r,c).
2. Initialize the first row and first column to one.
3. For every other cell, add the ways from above and from the left.
4. Return the bottom-right value.
Time: O(R·C); space: O(R·C), reducible to O(C) with a rolling row.

Hint level 1: Which cells can be the final move into a given grid cell?

Hint level 2: Only the cell above or the cell to the left.

Hint level 3: Build the number of ways row by row, summing those two predecessor counts.

Edge cases:
- One row or one column.
- A 1-by-1 grid.
- Large grids where the count may overflow.

Common mistakes:
- Initializing the origin to zero.
- Including diagonal moves when they are not allowed.

How to explain it in an interview:
I would define a DP state for the number of ways to reach each cell. Since the last move must come from above or left, I add those two states. The grid is processed once, giving O(R·C) time.

Follow-up: Add blocked cells or allow diagonal movement.

## [DSA] Dynamic programming (knapsack): Coin Change (medium)
Problem: Find the fewest coins needed to make a target amount when each denomination can be used any number of times. For coins `[1,2,5]` and amount `11`, the minimum is `3` using `5+5+1`.

How to recognise the pattern:
Look for minimum number of items to reach an exact sum, with unlimited reuse of each denomination.

Brute force:
Try all combinations of coins recursively. This can take exponential time.

Optimal approach:
1. Define dp[a] as the fewest coins needed to make amount a.
2. Set dp[0] to zero and other states to an unreachable sentinel.
3. For each amount, try every coin that does not exceed it and update from dp[a-coin] + 1 when that prior state is reachable.
4. Return the target state or the required impossible result.
Time: O(amount × number of coins); space: O(amount).

Hint level 1: Can the answer for amount a be built by choosing one final coin?

Hint level 2: Try each denomination as the last coin added.

Hint level 3: Use a one-dimensional DP array and relax each amount using every coin.

Edge cases:
- Amount is zero.
- No combination can form the amount.
- Duplicate denominations.

Common mistakes:
- Returning zero for an impossible positive amount.
- Using a loop order or state definition that accidentally limits coin reuse.

How to explain it in an interview:
I would define the state as the minimum coins needed for each amount. For each amount, I try every coin as the final coin and take the best reachable previous state plus one. The complexity is O(amount times the number of denominations).

Follow-up: Count the number of ways to make the amount, or limit how many times each coin can be used.

## [DSA] Greedy: Jump Game II (hard)
Problem: Find the minimum number of jumps needed to reach the last index, assuming the end is reachable. For `[2,3,1,1,4]`, the minimum is `2`, by jumping from index `0` to `1`, then to `4`.

How to recognise the pattern:
Look for minimum jumps in an array of maximum jump lengths, where reachability is guaranteed or must be handled.

Brute force:
Use BFS over indices, treating each reachable next index as a neighbor. A direct implementation can take O(n²) time.

Optimal approach:
1. Track the end of the current jump range and the farthest index reachable from any index in that range.
2. Scan indices in the current range, updating the farthest reach.
3. When the scan reaches the current range's end, commit one jump and set the next range end to the farthest reach.
4. Stop once the last index is covered.
Time: O(n); space: O(1).

Hint level 1: Can you treat all indices reachable with the same number of jumps as one layer?

Hint level 2: Think of BFS levels without explicitly storing a queue.

Hint level 3: The current range is one jump layer; its farthest reach defines the next layer.

Edge cases:
- One-element array requires zero jumps.
- A position cannot extend the reachable boundary.
- Last index is reached before the current layer ends.

Common mistakes:
- Incrementing the jump count at every index rather than at a layer boundary.
- Failing to detect that the farthest reach does not advance when reachability is not guaranteed.

How to explain it in an interview:
I would view indices reachable with the same number of jumps as a BFS layer. While scanning the current layer, I find the farthest index available for the next layer. I increment the jump count only when I finish the current range, giving O(n) time and O(1) space.

Follow-up: Return the actual sequence of indices used in one minimum-jump path.

## [DSA] Dynamic programming (knapsack): Partition Equal Subset Sum (hard)
Problem: Determine whether an array can be split into two subsets with equal total sum. For `[1,5,11,5]`, the answer is true because `[1,5,5]` and `[11]` both sum to `11`.

How to recognise the pattern:
Look for dividing positive integers into equal sums, which can be transformed into a subset-sum target of half the total.

Brute force:
Enumerate all subsets and check whether any has half the total sum. This takes O(2^n) time.

Optimal approach:
1. Calculate the total sum; if it is odd, return false.
2. Set the target to half the total.
3. Use 1D boolean DP where dp[s] means a subset can form sum s; initialize dp[0] = true.
4. For each number, update sums downward from target to that number so the number is used at most once.
5. Return dp[target].
Time: O(n·target); space: O(target).

Hint level 1: What must each subset sum to if the total is split equally?

Hint level 2: Half of the total sum.

Hint level 3: Reduce the problem to 0/1 subset sum and update the DP array backwards for each number.

Edge cases:
- Odd total sum.
- A number larger than the target.
- Zeros or repeated values.

Common mistakes:
- Updating sums upward, which can reuse the same number multiple times.
- Forgetting the odd-total early rejection.

How to explain it in an interview:
I would first check whether the total is even, then ask whether any subset sums to half of it. This is a 0/1 subset-sum problem, so I use boolean DP and update sums backwards to prevent reusing an element. The complexity is O(n times target) time and O(target) space.

Follow-up: Return one actual partition, or solve the problem when each number can be assigned a positive or negative sign to reach a target.
