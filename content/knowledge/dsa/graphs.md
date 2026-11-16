---
category: DSA
roleTag: GENERAL
topic: graphs
---

## [DSA] BFS: Number of Islands (medium)
Problem: Count connected groups of land cells in a grid, where land connects horizontally or vertically. In a grid containing two separated land regions, the answer is `2`.

How to recognise the pattern:
Look for connected components in a grid, regions, islands, or flood-fill behavior.

Brute force:
For every land cell, compare it with other cells to determine connectivity. This is inefficient and can approach O((R·C)²) time.

Optimal approach:
1. Scan every cell.
2. When an unvisited land cell is found, increment the island count and start BFS or DFS from it.
3. Mark each reached land cell visited and explore its four neighbors.
4. Continue the scan.
Time: O(R·C); space: O(R·C) worst case for visited storage and the traversal frontier.

Hint level 1: What should happen when you find a land cell that has not yet been assigned to a component?

Hint level 2: Start one graph traversal and mark the entire connected region.

Hint level 3: Each new traversal from unvisited land discovers exactly one island.

Edge cases:
- Empty grid or zero columns.
- All water or all land.
- Diagonal contact does not connect islands under four-direction rules.

Common mistakes:
- Counting each cell rather than each connected component.
- Forgetting to mark cells when enqueuing, causing repeated visits.

How to explain it in an interview:
I would treat each land cell as a graph node connected to its four neighboring land cells. Every time I find unvisited land, I start BFS or DFS and mark the whole component. Each cell is processed at most once, so the time is O(R·C).

Follow-up: Count islands when diagonal neighbors also connect, or return the size of the largest island.

## [DSA] DFS: Clone Graph (medium)
Problem: Create a deep copy of a connected graph, preserving every node value and every edge. If two original nodes point to each other, their copies must point to each other as well.

How to recognise the pattern:
Look for cloning a graph with cycles, repeated references, or a requirement to preserve graph structure.

Brute force:
Create a new node for every traversal encounter without remembering earlier copies. Cycles can cause infinite recursion and repeated nodes can be duplicated.

Optimal approach:
1. Maintain a map from each original node to its copied node.
2. When visiting a node, return its mapped copy if it already exists.
3. Otherwise create and store its copy before exploring neighbors.
4. Recursively clone each neighbor and attach the copied neighbor.
Time: O(V+E); space: O(V) for the map and traversal stack.

Hint level 1: How will you avoid cloning the same node more than once?

Hint level 2: Use a map from original nodes to their copies.

Hint level 3: Register the new copy before traversing neighbors so cycles can refer back to it.

Edge cases:
- Empty graph or null starting node.
- Self-loop.
- Multiple edges or cycles, depending on graph representation.

Common mistakes:
- Marking a node visited only after exploring neighbors.
- Reusing original neighbor references in the clone.

How to explain it in an interview:
I would traverse the graph and maintain a map from each original node to its clone. I create and record a clone before exploring its neighbors, which handles cycles safely. Every node and edge is processed once, giving O(V+E) time.

Follow-up: Clone a disconnected graph when the input provides a list of all nodes rather than one start node.

## [DSA] Topological sort: Course Schedule (medium)
Problem: Determine whether all courses can be completed given prerequisite pairs. If course `1` requires course `0`, the dependency is `0 → 1`; a directed cycle makes completion impossible.

How to recognise the pattern:
Look for prerequisites, dependencies, ordering tasks, or detecting cycles in a directed graph.

Brute force:
Try every possible course order and verify all prerequisites. This can require factorial time in the number of courses.

Optimal approach:
1. Build a directed graph and an indegree count for each course.
2. Add all zero-indegree courses to a queue.
3. Repeatedly remove one, count it as completed, and reduce the indegree of its outgoing neighbors.
4. Add neighbors when their indegree becomes zero; all courses are possible only if every course was processed.
Time: O(V+E); space: O(V+E).

Hint level 1: What does it mean if no remaining course has zero unmet prerequisites?

Hint level 2: There may be a cycle among the remaining courses.

Hint level 3: Use Kahn's algorithm: repeatedly remove zero-indegree nodes and compare the processed count with V.

Edge cases:
- No prerequisites.
- A self-dependency.
- Multiple prerequisites for one course.

Common mistakes:
- Reversing the prerequisite edge direction.
- Returning true merely because some courses were processed.

How to explain it in an interview:
I would model prerequisites as a directed graph and count incoming dependencies. Kahn's algorithm processes courses with zero indegree and releases their dependents. If fewer than all courses are processed, a cycle prevents completion.

Follow-up: Return one valid course ordering, or identify a cycle explicitly.

## [DSA] Shortest path: Network Delay Time (medium)
Problem: Given directed weighted travel times from one starting node, find the earliest time by which every node has received the signal. If some node is unreachable, return the required failure value.

How to recognise the pattern:
Look for shortest travel time from one source to all nodes with non-negative edge weights.

Brute force:
Run a separate path search from the source to every destination. A simple repeated approach can be much slower than one single-source shortest-path run.

Optimal approach:
1. Build an adjacency list of weighted directed edges.
2. Initialize the source distance to zero and all others to infinity.
3. Use Dijkstra's algorithm with a min-priority queue, ignoring stale queue entries.
4. The answer is the maximum finite shortest distance; if any node remains unreachable, return failure.
Time: O((V+E) log V) with a binary heap; space: O(V+E).

Hint level 1: Are all edge weights non-negative, and do you need distances from one source?

Hint level 2: Use a shortest-path algorithm that always expands the currently closest known node.

Hint level 3: Dijkstra's algorithm with a min-heap relaxes outgoing edges and finalizes shortest distances.

Edge cases:
- Source has no outgoing edges.
- A node is unreachable.
- Multiple paths have equal cost.

Common mistakes:
- Using Dijkstra when negative edge weights are allowed.
- Returning the distance to one node instead of the maximum across all nodes.

How to explain it in an interview:
I would use Dijkstra because all travel times are non-negative and the query is from one source. A min-heap selects the closest unsettled node, and edge relaxation improves neighboring distances. The final delay is the largest shortest distance if every node is reachable.

Follow-up: Handle negative edge weights with an appropriate algorithm, or return the actual shortest path.

## [DSA] Union-find: Redundant Connection (medium)
Problem: An undirected graph starts as a tree, then one extra edge is added. Find the edge that creates a cycle; for example, in `[[1,2],[1,3],[2,3]]`, the redundant edge is `[2,3]`.

How to recognise the pattern:
Look for an undirected connectivity problem where edges are added one by one and a cycle appears when two already-connected vertices are joined.

Brute force:
After adding each edge, run a graph traversal to see whether its endpoints are already connected. Repeating this can take O(E(V+E)) time.

Optimal approach:
1. Initialize each vertex as its own disjoint set.
2. For every edge, find the representative of each endpoint.
3. If the representatives match, the edge connects vertices already in the same component and is redundant.
4. Otherwise union the two components.
Time: O(E·α(V)) amortized with path compression and union by rank/size; space: O(V).

Hint level 1: How can you test whether two vertices are already connected without traversing the whole graph each time?

Hint level 2: Maintain connected components as disjoint sets.

Hint level 3: If an edge's endpoints have the same representative, adding it creates a cycle.

Edge cases:
- Edge joins a vertex to itself.
- Multiple candidate cycles if input constraints allow them.
- Labels may not be contiguous integers.

Common mistakes:
- Forgetting path compression or union by size/rank when discussing efficiency.
- Reporting the first edge without following the problem's ordering rule.

How to explain it in an interview:
I would process edges with a disjoint-set union structure. If both endpoints already have the same representative, they are connected and this edge creates a cycle. With path compression and union by size, operations are nearly constant amortized time.

Follow-up: Find the minimum number of edges to remove to make the graph a forest.

## [DSA] DFS: Flood Fill (easy)
Problem: Recolor the connected region containing a starting cell, where cells are connected by matching the starting cell's original color. If the starting cell has color `1`, only its connected region of `1`s changes to the new color.

How to recognise the pattern:
Look for recoloring a connected image region or exploring adjacent cells that share a property.

Brute force:
From each cell, repeatedly scan the entire grid to find connected cells of the same color. This can take O((R·C)²) time.

Optimal approach:
1. Save the starting cell's original color.
2. If it already equals the new color, return immediately.
3. Run DFS or BFS from the starting cell, changing each matching cell to the new color before exploring its neighbors.
4. Return the modified grid.
Time: O(R·C) worst case; space: O(R·C) for visited/frontier in the worst case.

Hint level 1: What condition makes a neighboring cell part of the same region?

Hint level 2: It must be in bounds and have the original starting color.

Hint level 3: Traverse matching neighbors and recolor them as soon as they are discovered to avoid revisiting.

Edge cases:
- Starting cell already has the new color.
- Starting cell is on a grid boundary.
- The grid contains only one cell.

Common mistakes:
- Failing to handle the original color equaling the new color, which can cause repeated traversal.
- Exploring diagonal neighbors when only four directions are allowed.

How to explain it in an interview:
I would use DFS or BFS from the starting cell and visit only in-bounds neighbors with the original color. I recolor cells when they are discovered so they are not processed repeatedly. The worst-case time is O(R·C).

Follow-up: Support eight-direction connectivity or return the size of the recolored region.

## [DSA] Shortest path: Cheapest Flights Within K Stops (hard)
Problem: Find the cheapest route between two cities using at most k intermediate stops. For example, a route with two flights has one stop, so the stop limit must be interpreted carefully.

How to recognise the pattern:
Look for a shortest or cheapest path with a limit on the number of edges, flights, or stops.

Brute force:
Enumerate all possible routes up to the stop limit and choose the cheapest. The number of routes can grow exponentially.

Optimal approach:
1. Use a distance array initialized to infinity except at the source.
2. Perform at most k+1 relaxation rounds, because k stops allow at most k+1 flights.
3. In each round, relax edges using a copy of the previous round's distances so one round adds at most one flight.
4. Return the destination distance or the required unreachable result.
Time: O((k+1)E); space: O(V).

Hint level 1: How many edges are allowed when a route has at most k intermediate stops?

Hint level 2: At most k+1 flights or edges.

Hint level 3: Use a bounded number of Bellman-Ford-style relaxation rounds, with a separate previous-distance snapshot each round.

Edge cases:
- k equals zero.
- Direct flight exists but no multi-flight route is allowed.
- Destination is unreachable within the stop limit.

Common mistakes:
- Performing in-place relaxations that accidentally use more than one edge in a round.
- Confusing stops with flights.

How to explain it in an interview:
I would translate the stop limit into at most k plus one edges. I would run that many rounds of edge relaxation, using a snapshot so each round extends paths by only one flight. This takes O(kE) time and respects the constraint exactly.

Follow-up: Return the cheapest route when there are negative edge costs but no negative cycles, or include a maximum fare budget.

## [DSA] Topological sort: Alien Dictionary (hard)
Problem: Given words already sorted according to an unknown alphabet, infer a valid order of its characters. For example, comparing `wrt` and `wrf` tells us that `t` comes before `f`.

How to recognise the pattern:
Look for deriving precedence constraints from adjacent sorted strings, then ordering symbols in a directed acyclic graph.

Brute force:
Try permutations of all characters and test whether they preserve the given word order. This can take factorial time.

Optimal approach:
1. Collect every distinct character as a graph vertex.
2. Compare adjacent words and use their first differing characters to add a precedence edge.
3. If a longer word appears before its exact prefix, report invalid ordering.
4. Topologically sort the graph; if not all characters are emitted, a cycle makes the order invalid.
Time: O(total characters + V + E); space: O(V+E).

Hint level 1: What can the first position where two adjacent words differ tell you?

Hint level 2: It establishes which of those two characters must come first.

Hint level 3: Build precedence edges from adjacent word pairs, then run topological sorting and detect cycles.

Edge cases:
- Only one word or all words share prefixes.
- A longer word precedes its exact prefix, which is invalid.
- Multiple valid alphabet orders may exist.

Common mistakes:
- Comparing every pair of words instead of adjacent sorted words.
- Adding constraints after the first differing character in a pair.

How to explain it in an interview:
I would derive ordering constraints from adjacent words because the list is already sorted. The first differing characters give a directed edge, while an invalid prefix order must be rejected. A topological sort produces a valid alphabet order or detects a cycle.

Follow-up: Return the lexicographically smallest valid character order, if one exists.
