import type { Algorithm, CategoryId, Complexity, Difficulty, VisualizerKind } from '../types';

type CatalogSeed = [
  id: string,
  title: string,
  category: CategoryId,
  difficulty: Difficulty,
  timeAvg: string,
  space: string,
  kind: VisualizerKind,
  hook: string,
  realWorldUse: string,
  tags?: string[],
];

function createComingSoon([
  id,
  title,
  category,
  difficulty,
  timeAvg,
  space,
  kind,
  hook,
  realWorldUse,
  tags = [],
]: CatalogSeed): Algorithm {
  const complexity: Complexity = {
    best: timeAvg,
    average: timeAvg,
    worst: timeAvg,
    space,
    note: 'Full step-by-step interactive walkthrough coming soon.',
  };

  return {
    id,
    slug: id,
    title,
    category,
    difficulty,
    status: 'coming-soon',
    hook,
    summary: `${hook} Full multi-language code, interactive controls, and quiz are queued in the upcoming curriculum wave.`,
    realWorldUse,
    analogy: `Think of ${title} as a structured mental model for ${category.replaceAll('-', ' ')} problems.`,
    howItWorks: `${hook} This lesson is registered in our curriculum roadmap and will unlock full multi-language playback soon.`,
    steps: [
      'Inspect the problem constraints and inputs.',
      `Trace how ${title} updates state step by step.`,
      `Verify time complexity (${timeAvg}) and memory usage (${space}).`,
      'Practice with boundary inputs.',
    ],
    complexity,
    useCases: [realWorldUse, `Core ${category.replaceAll('-', ' ')} pattern`],
    walkthrough: [
      { title: 'Key invariant', detail: hook },
      { title: 'Resource profile', detail: `Time ${timeAvg}, auxiliary space ${space}.` },
    ],
    pseudocode: `// ${title} — interactive lesson coming soon`,
    visualizer: { kind },
    implementations: {},
    tags: tags.length ? tags : [category, difficulty.toLowerCase(), 'coming-soon'],
  };
}

const SEEDS: CatalogSeed[] = [
  // SORTING
  ['heap-sort', 'Heap Sort', 'sorting', 'Intermediate', 'O(n log n)', 'O(1)', 'bars', 'Build a max-heap in-place and pull the largest item to the back.', 'Embedded systems needing strict O(1) memory and O(n log n) worst case.'],
  ['counting-sort', 'Counting Sort', 'sorting', 'Beginner', 'O(n + k)', 'O(k)', 'bars', 'Tally frequency counts per integer key instead of comparing neighbours.', 'Sorting bounded scores, ages, or histogram buckets.'],
  ['shell-sort', 'Shell Sort', 'sorting', 'Intermediate', 'O(n^(3/2))', 'O(1)', 'bars', 'Sort far-apart gaps first so Insertion Sort finishes fast.', 'Memory-tight firmware environments.'],
  ['radix-sort', 'Radix Sort', 'sorting', 'Intermediate', 'O(d(n + k))', 'O(n + k)', 'bars', 'Sort numbers digit-by-digit from least to most significant.', 'High-speed sorting of fixed-width IDs and strings.'],
  ['bucket-sort', 'Bucket Sort', 'sorting', 'Intermediate', 'O(n + k)', 'O(n)', 'bars', 'Scatter uniform values into buckets, sort each bucket, and concatenate.', 'Sorting uniformly distributed floating-point scores.'],
  ['cocktail-shaker-sort', 'Cocktail Shaker Sort', 'sorting', 'Beginner', 'O(n²)', 'O(1)', 'bars', 'Bidirectional Bubble Sort sweeping left-to-right and right-to-left.', 'Visualising bidirectional turtle-element cleanup.'],
  ['bogo-sort', 'Bogo Sort', 'sorting', 'Beginner', 'O((n+1)!)', 'O(1)', 'bars', 'Shuffle endlessly until sorted—a classic lesson in why randomness fails.', 'Showing why exponential complexity blows up immediately.'],
  ['dutch-national-flag', 'Dutch National Flag', 'sorting', 'Intermediate', 'O(n)', 'O(1)', 'bars', 'Partition 0s, 1s, and 2s in a single three-way pass.', 'Three-way Quick Sort partitioning for duplicate keys.'],

  // ARRAY TECHNIQUES
  ['kadanes-algorithm', "Kadane's Algorithm", 'array-techniques', 'Intermediate', 'O(n)', 'O(1)', 'search', 'Keep the running subarray sum only while it stays positive.', 'Stock profit streaks and signal peak windows.'],
  ['prefix-sum', 'Prefix Sum', 'array-techniques', 'Beginner', 'O(n) / O(1)', 'O(n)', 'search', 'Precompute cumulative totals to answer any range sum in O(1).', '2D image integral boxes and analytics range totals.'],
  ['rotate-array', 'Rotate Array', 'array-techniques', 'Beginner', 'O(n)', 'O(1)', 'search', 'Reverse the whole array and reverse both k-split halves in place.', 'Circular buffers and UI carousel wrapping.'],
  ['remove-duplicates', 'Remove Duplicates (Two Pointers)', 'array-techniques', 'Beginner', 'O(n)', 'O(1)', 'search', 'Overwrite sorted duplicates with a slow write cursor.', 'In-place deduplication of sorted database IDs.'],
  ['merge-two-sorted-arrays', 'Merge Two Sorted Arrays', 'array-techniques', 'Beginner', 'O(n + m)', 'O(1)', 'search', 'Compare the fronts of two sorted sequences without re-sorting.', 'Merging paginated search feeds and Merge Sort combine step.'],
  ['move-zeroes', 'Move Zeroes', 'array-techniques', 'Beginner', 'O(n)', 'O(1)', 'search', 'Compact non-zero elements forward while preserving relative order.', 'Memory compaction and sparse vector packing.'],
  ['majority-element', 'Majority Element (Boyer-Moore)', 'array-techniques', 'Intermediate', 'O(n)', 'O(1)', 'search', 'Pair off distinct votes until only the >50% majority survives.', 'Streaming consensus and telemetry mode detection.'],
  ['two-sum', 'Two Sum (Brute Force vs Hash Map)', 'array-techniques', 'Beginner', 'O(n)', 'O(n)', 'hash-table', 'Store visited complements in a hash map to trade space for O(n) lookup.', 'Invoice matching and lookup optimization.'],

  // SEARCHING
  ['jump-search', 'Jump Search', 'searching', 'Beginner', 'O(√n)', 'O(1)', 'search', 'Leap ahead by √n blocks before scanning linearly backward.', 'Read-only forward tape or block storage.'],
  ['interpolation-search', 'Interpolation Search', 'searching', 'Intermediate', 'O(log log n)', 'O(1)', 'search', 'Estimate the probe index from value distribution like a phonebook.', 'Uniformly distributed sorted numeric indexes.'],
  ['binary-search-on-answer', 'Binary Search on Answer', 'searching', 'Intermediate', 'O(n log M)', 'O(1)', 'search', 'Search monotonic feasibility thresholds instead of an explicit array.', 'Capacity planning and minimum latency allocation.'],

  // RECURSION & BACKTRACKING
  ['tower-of-hanoi', 'Tower of Hanoi', 'recursion', 'Intermediate', 'O(2^n)', 'O(n)', 'recursion', 'Move n−1 disks aside, shift the largest disk, then stack n−1 back.', 'Classic recursive subproblem decomposition.'],
  ['reverse-a-string', 'Reverse a String', 'recursion', 'Beginner', 'O(n)', 'O(n)', 'recursion', 'Peel the first character and append it after reversing the rest.', 'Introducing call-stack unwinding cleanly.'],
  ['palindrome-check', 'Palindrome Check', 'recursion', 'Beginner', 'O(n)', 'O(n)', 'recursion', 'Match outer characters and recurse inward on the substring.', 'Symmetry checks and input normalization.'],
  ['permutations', 'Permutations', 'recursion', 'Intermediate', 'O(n!)', 'O(n)', 'recursion', 'Branch over unused items at each slot and backtrack cleanly.', 'Generating orderings and test-case combinatorics.'],
  ['subsets', 'Subsets (Power Set)', 'recursion', 'Intermediate', 'O(2^n)', 'O(n)', 'recursion', 'Decide include vs skip for each element along a binary tree.', 'Feature-flag combinations and set cover search.'],
  ['generate-parentheses', 'Generate Parentheses', 'recursion', 'Intermediate', 'O(4^n / √n)', 'O(n)', 'recursion', 'Add ( while open < n and ) while close < open.', 'Grammar generation and valid expression synthesis.'],
  ['combination-sum', 'Combination Sum', 'recursion', 'Intermediate', 'O(2^t)', 'O(t)', 'recursion', 'Pick candidates repeatedly while remaining target stays non-negative.', 'Coin denomination breakdowns and budget splits.'],
  ['word-search-grid', 'Word Search in a Grid', 'recursion', 'Intermediate', 'O(R·C·4^L)', 'O(L)', 'grid', 'DFS from matching starting letters while marking the current path.', 'Board game word solvers.'],
  ['rat-in-a-maze', 'Rat in a Maze', 'recursion', 'Intermediate', 'O(4^(N²))', 'O(N²)', 'grid', 'Try valid moves and unmark dead-end cells while backtracking.', 'Constraint-guided path discovery.'],
  ['n-queens', 'N-Queens', 'recursion', 'Advanced', 'O(N!)', 'O(N)', 'grid', 'Place one queen per row while tracking attacked columns and diagonals.', 'Constraint satisfaction and SAT solver intuition.'],
  ['sudoku-solver', 'Sudoku Solver', 'recursion', 'Advanced', 'O(9^k)', 'O(1)', 'grid', 'Try digits 1–9 in empty cells and backtrack immediately on conflict.', 'CSP constraint propagation puzzles.'],
  ['graph-coloring', 'Graph Coloring', 'recursion', 'Advanced', 'O(m^V)', 'O(V)', 'graph', 'Assign colours so adjacent vertices never collide.', 'Register allocation in compilers and exam timetabling.'],
  ['knights-tour', "Knight's Tour", 'recursion', 'Advanced', 'O(8^(N²))', 'O(N²)', 'grid', 'Visit every chessboard square once using valid L-shaped jumps.', 'Backtracking with Warnsdorff degree heuristics.'],
  ['maze-solver', 'Maze Solver', 'recursion', 'Intermediate', 'O(R × C)', 'O(R × C)', 'grid', 'Explore corridors recursively and highlight dead ends.', 'Autonomous grid navigation.'],

  // DATA STRUCTURES
  ['circular-queue', 'Circular Queue', 'data-structures', 'Beginner', 'O(1)', 'O(k)', 'stack', 'Wrap head and tail pointers modulo capacity to reuse empty slots.', 'Audio ring buffers and network packet queues.'],
  ['deque', 'Deque', 'data-structures', 'Beginner', 'O(1)', 'O(n)', 'stack', 'Push and pop at both ends in constant time.', 'Sliding window maximums and work-stealing schedulers.'],
  ['linked-list', 'Linked List (Insert / Delete / Reverse)', 'data-structures', 'Beginner', 'O(1)–O(n)', 'O(1)', 'linked-list', 'Rewire next pointers carefully without losing the remaining chain.', 'Dynamic memory chains and adjacency lists.'],
  ['doubly-linked-list-lru', 'Doubly Linked List & LRU Cache', 'data-structures', 'Intermediate', 'O(1)', 'O(k)', 'linked-list', 'Combine a hash map with a doubly linked list for O(1) eviction.', 'Browser page caches and database buffer pools.'],
  ['hash-table', 'Hash Table (Collisions)', 'data-structures', 'Intermediate', 'O(1) avg', 'O(n)', 'hash-table', 'Map keys via hash % size and resolve collisions via chaining or probing.', 'Dictionaries, caches, and database indexes.'],
  ['min-heap', 'Min Heap / Priority Queue', 'data-structures', 'Intermediate', 'O(log n)', 'O(n)', 'graph', 'Keep the smallest key at index 0 using sift-up and sift-down.', 'Task schedulers, Dijkstra, and top-k streams.'],
  ['heapify', 'Heapify', 'data-structures', 'Intermediate', 'O(n)', 'O(1)', 'bars', 'Build a valid heap bottom-up in surprising O(n) linear time.', 'Fast priority queue initialization.'],
  ['trie', 'Trie (Prefix Tree)', 'data-structures', 'Intermediate', 'O(L)', 'O(Σ·L)', 'graph', 'Share character prefixes along tree edges for instant autocomplete.', 'Search-bar autocomplete and IP routing tables.'],
  ['union-find', 'Union-Find (Path Compression)', 'data-structures', 'Intermediate', 'O(α(n))', 'O(n)', 'graph', 'Flatten parent pointers during find() to merge sets in near O(1).', "Kruskal's MST and social network components."],
  ['segment-tree', 'Segment Tree', 'data-structures', 'Advanced', 'O(log n)', 'O(n)', 'graph', 'Store subarray aggregates in binary tree nodes for fast updates & queries.', 'Range min/sum queries over mutable streams.'],
  ['bloom-filter', 'Bloom Filter', 'data-structures', 'Advanced', 'O(k)', 'O(m)', 'bit-rows', 'Use k hashes and a bit array for fast probabilistic membership checks.', 'Avoiding expensive disk lookups on missing keys.'],

  // LINKED LIST PROBLEMS
  ['find-middle-node', 'Find Middle Node', 'linked-lists', 'Beginner', 'O(n)', 'O(1)', 'linked-list', 'Move fast 2× and slow 1× so slow lands right at the middle.', 'Splitting linked lists for Merge Sort.'],
  ['merge-two-sorted-lists', 'Merge Two Sorted Lists', 'linked-lists', 'Beginner', 'O(n + m)', 'O(1)', 'linked-list', 'Splice smaller head nodes onto a dummy sentinel pointer.', 'Combining sorted streams without extra arrays.'],
  ['remove-nth-from-end', 'Remove Nth Node from End', 'linked-lists', 'Intermediate', 'O(n)', 'O(1)', 'linked-list', 'Give the lead pointer an n-step head start before walking together.', 'Single-pass tail offset deletions.'],

  // TREES
  ['binary-search-tree', 'Binary Search Tree', 'trees', 'Beginner', 'O(log n) avg', 'O(h)', 'graph', 'Keep smaller keys left and larger keys right of every node.', 'Ordered symbol tables and range lookups.'],
  ['tree-dfs-traversals', 'Inorder / Preorder / Postorder', 'trees', 'Beginner', 'O(n)', 'O(h)', 'graph', 'Change whether root is visited before, between, or after subtrees.', 'AST evaluation and sorted BST reads.'],
  ['level-order-traversal', 'Level-Order Traversal', 'trees', 'Beginner', 'O(n)', 'O(w)', 'graph', 'Walk a binary tree breadth-first row by row using a queue.', 'Serializing trees and finding shortest depth.'],
  ['tree-height', 'Tree Height', 'trees', 'Beginner', 'O(n)', 'O(h)', 'graph', 'Return 1 + max(height(left), height(right)) recursively.', 'Checking tree balance.'],
  ['lowest-common-ancestor', 'Lowest Common Ancestor', 'trees', 'Intermediate', 'O(n)', 'O(h)', 'graph', 'Find the deepest node whose subtrees contain both targets.', 'DOM node ancestry and Git merge bases.'],
  ['invert-binary-tree', 'Invert Binary Tree', 'trees', 'Beginner', 'O(n)', 'O(h)', 'graph', 'Swap left and right child pointers recursively at every node.', 'Mirroring hierarchical layouts.'],
  ['avl-rotations', 'AVL Rotations', 'trees', 'Advanced', 'O(log n)', 'O(h)', 'graph', 'Rebalance skewed trees using LL, RR, LR, and RL rotations.', 'Self-balancing sorted indexes.'],
  ['tree-diameter', 'Tree Diameter', 'trees', 'Intermediate', 'O(n)', 'O(h)', 'graph', 'Track max(leftHeight + rightHeight) while computing heights bottom-up.', 'Network latency diameter estimation.'],

  // GRAPHS
  ['depth-first-search', 'Depth-First Search (DFS)', 'graphs', 'Beginner', 'O(V + E)', 'O(V)', 'graph', 'Explore as far as possible along each branch before backtracking.', 'Cycle checks and topological sorting.'],
  ['dijkstra', "Dijkstra's Shortest Path", 'graphs', 'Intermediate', 'O((V+E) log V)', 'O(V)', 'graph', 'Pop the closest unvisited node from a min-heap and relax edges.', 'GPS road routing and network packet shortest paths.'],
  ['a-star', 'A* Pathfinding', 'graphs', 'Intermediate', 'O(E log V)', 'O(V)', 'grid', 'Prioritize f(n) = g(n) + h(n) to steer Dijkstra toward the goal.', 'Game AI navigation meshes.'],
  ['bellman-ford', 'Bellman-Ford', 'graphs', 'Intermediate', 'O(V × E)', 'O(V)', 'graph', 'Relax all edges V−1 times to handle negative edge weights.', 'Currency arbitrage and routing protocols (RIP).'],
  ['floyd-warshall', 'Floyd-Warshall', 'graphs', 'Intermediate', 'O(V³)', 'O(V²)', 'dp-table', 'Test every vertex k as an intermediate bridge for all pairs (i, j).', 'All-pairs shortest distances on dense graphs.'],
  ['kruskal-mst', "Kruskal's MST", 'graphs', 'Intermediate', 'O(E log E)', 'O(V)', 'graph', 'Sort edges by weight and add them greedily without creating cycles.', 'Minimum-cost cable and fiber layouts.'],
  ['prim-mst', "Prim's MST", 'graphs', 'Intermediate', 'O(E log V)', 'O(V)', 'graph', 'Grow one connected spanning tree by always picking the cheapest border edge.', 'Dense network cluster wiring.'],
  ['topological-sort', 'Topological Sort', 'graphs', 'Intermediate', 'O(V + E)', 'O(V)', 'graph', 'Order DAG vertices so every prerequisite appears before its dependents.', 'Build pipelines, package managers, and course schedules.'],
  ['cycle-detection-colors', 'Cycle Detection (White/Gray/Black)', 'graphs', 'Intermediate', 'O(V + E)', 'O(V)', 'graph', 'Detect directed cycles whenever DFS hits an active Gray ancestor.', 'Deadlock and circular dependency checks.'],
  ['flood-fill', 'Flood Fill', 'graphs', 'Beginner', 'O(R × C)', 'O(R × C)', 'grid', 'Recolour all connected matching pixels outward from a seed cell.', 'Paint bucket tools and region segmentation.'],
  ['number-of-islands', 'Number of Islands', 'graphs', 'Intermediate', 'O(R × C)', 'O(R × C)', 'grid', 'Count separate land regions by sinking connected tiles via DFS/BFS.', 'Connected component labeling in maps.'],
  ['rotting-oranges', 'Rotting Oranges (Multi-Source BFS)', 'graphs', 'Intermediate', 'O(R × C)', 'O(R × C)', 'grid', 'Seed the queue with all starting sources simultaneously to track minutes.', 'Simulating simultaneous network broadcasts.'],
  ['bipartite-check', 'Bipartite Check', 'graphs', 'Intermediate', 'O(V + E)', 'O(V)', 'graph', 'Two-colour vertices via BFS and reject any same-colour edge.', 'Matching buyers to sellers and scheduling conflicts.'],
  ['strongly-connected-components', 'Strongly Connected Components', 'graphs', 'Advanced', 'O(V + E)', 'O(V)', 'graph', 'Run Kosaraju or Tarjan two-pass DFS to group mutually reachable nodes.', 'Analyzing web link clusters and dependency loops.'],
  ['pathfinding-race', 'Pathfinding Race (BFS vs Dijkstra vs A*)', 'graphs', 'Intermediate', 'Compare', 'O(V)', 'race', 'Compare explored cell counts side-by-side on the same grid.', 'Seeing heuristic A* speedup over uninformed search.'],

  // STRINGS
  ['anagram-check', 'Anagram Check', 'strings', 'Beginner', 'O(n)', 'O(1)', 'hash-table', 'Count character frequencies of s and subtract t to confirm all zeroes.', 'Word games and canonical string matching.'],
  ['longest-unique-substring', 'Longest Substring Without Repeating Chars', 'strings', 'Intermediate', 'O(n)', 'O(k)', 'search', 'Shrink the left window pointer past any repeated character.', 'Token scanning and stream deduplication.'],
  ['kmp', 'KMP Pattern Matching', 'strings', 'Advanced', 'O(n + m)', 'O(m)', 'search', 'Use an LPS prefix table so mismatches never rewind the text index.', 'Fast substring search in editors and grep.'],
  ['rabin-karp', 'Rabin-Karp', 'strings', 'Intermediate', 'O(n + m)', 'O(1)', 'hash-table', 'Compare rolling polynomial hashes before checking character by character.', 'Plagiarism and multi-pattern detection.'],
  ['edit-distance', 'Edit Distance (Levenshtein)', 'strings', 'Advanced', 'O(n × m)', 'O(n × m)', 'dp-table', 'Compute minimum inserts, deletes, and substitutions in a 2D DP grid.', 'Spellcheckers and DNA sequence alignment.'],
  ['run-length-encoding', 'Run-Length Encoding', 'strings', 'Beginner', 'O(n)', 'O(n)', 'search', 'Compress consecutive repeating characters into count + character.', 'Simple lossless bitmap and fax compression.'],
  ['caesar-cipher', 'Caesar Cipher', 'strings', 'Beginner', 'O(n)', 'O(n)', 'bit-rows', 'Shift each alphabet letter modulo 26.', 'Introducing modular arithmetic and substitution ciphers.'],
  ['longest-palindromic-substring', 'Longest Palindromic Substring', 'strings', 'Intermediate', 'O(n²)', 'O(1)', 'search', 'Expand outward from every character and between-character center.', 'Symmetry mining in biological strings.'],

  // DYNAMIC PROGRAMMING
  ['fibonacci-dp', 'Fibonacci DP', 'dynamic-programming', 'Beginner', 'O(n)', 'O(n)', 'dp-table', 'Fill fib[0..n] left-to-right to turn exponential recursion into linear time.', 'Introductory bottom-up tabulation.'],
  ['climbing-stairs', 'Climbing Stairs', 'dynamic-programming', 'Beginner', 'O(n)', 'O(1)', 'dp-table', 'Ways to step n equals ways(n−1) + ways(n−2).', 'Counting valid step combinations.'],
  ['house-robber', 'House Robber', 'dynamic-programming', 'Intermediate', 'O(n)', 'O(1)', 'dp-table', 'Pick max(skip current, take current + best two steps back).', 'Non-adjacent resource selection.'],
  ['coin-change', 'Coin Change', 'dynamic-programming', 'Intermediate', 'O(amount × k)', 'O(amount)', 'dp-table', 'Build minimum coins for every amount 1..target.', 'Making exact change with arbitrary denominations.'],
  ['knapsack-01', '0/1 Knapsack', 'dynamic-programming', 'Intermediate', 'O(N × W)', 'O(W)', 'dp-table', 'Decide include vs exclude per item across weight capacities.', 'Budgeted project portfolio selection.'],
  ['longest-common-subsequence', 'Longest Common Subsequence', 'dynamic-programming', 'Intermediate', 'O(n × m)', 'O(n × m)', 'dp-table', 'Match characters diagonally or take max(top, left) in a 2D table.', 'Git line diffs and biological sequence similarity.'],
  ['longest-increasing-subsequence', 'Longest Increasing Subsequence', 'dynamic-programming', 'Intermediate', 'O(n log n)', 'O(n)', 'dp-table', 'Extend tails via patience-sorting binary search.', 'Version dependency chains.'],
  ['matrix-chain-multiplication', 'Matrix Chain Multiplication', 'dynamic-programming', 'Advanced', 'O(n³)', 'O(n²)', 'dp-table', 'Split matrix parenthesizations at every k to minimize scalar products.', 'Query planners and tensor graph optimization.'],
  ['unique-paths', 'Unique Paths', 'dynamic-programming', 'Beginner', 'O(R × C)', 'O(C)', 'grid', 'Sum paths from top + paths from left for every grid cell.', 'Grid combinatorics and robot path counting.'],
  ['word-break', 'Word Break', 'dynamic-programming', 'Intermediate', 'O(n²)', 'O(n)', 'dp-table', 'Mark prefixes segmentable if an earlier prefix + dictionary word ends here.', 'Natural language word segmentation.'],
  ['subset-sum', 'Subset Sum', 'dynamic-programming', 'Intermediate', 'O(n × T)', 'O(T)', 'dp-table', 'Track reachable target sums using boolean DP transitions.', 'Partition and exact invoice matching.'],
  ['rod-cutting', 'Rod Cutting', 'dynamic-programming', 'Intermediate', 'O(n²)', 'O(n)', 'dp-table', 'Cut length i + optimal remainder n − i to maximize revenue.', 'Unbounded knapsack maximization.'],

  // GREEDY
  ['activity-selection', 'Activity Selection', 'greedy', 'Beginner', 'O(n log n)', 'O(1)', 'timeline', 'Sort intervals by earliest finish time and greedily take compatible ones.', 'Conference room booking.'],
  ['fractional-knapsack', 'Fractional Knapsack', 'greedy', 'Beginner', 'O(n log n)', 'O(1)', 'bars', 'Sort items by value-to-weight ratio and take fractions cleanly.', 'Divisible cargo loading.'],
  ['huffman-coding', 'Huffman Coding', 'greedy', 'Intermediate', 'O(n log n)', 'O(n)', 'graph', 'Repeatedly merge the two lowest-frequency symbols in a min-heap.', 'ZIP / JPEG / MP3 entropy compression.'],
  ['job-scheduling', 'Job Scheduling with Deadlines', 'greedy', 'Intermediate', 'O(n²)', 'O(n)', 'timeline', 'Place highest-profit jobs into the latest free slot before deadline.', 'Batch compute deadline scheduling.'],
  ['jump-game-gas-station', 'Jump Game / Gas Station', 'greedy', 'Intermediate', 'O(n)', 'O(1)', 'search', 'Track farthest reachable index (or net tank balance) in one scan.', 'Reachability and circular route checks.'],
  ['meeting-rooms', 'Meeting Rooms (Interval Sweep)', 'greedy', 'Intermediate', 'O(n log n)', 'O(n)', 'timeline', 'Sort start and end times separately to track peak simultaneous rooms.', 'Calendar concurrency and server capacity sizing.'],

  // MATH
  ['fast-exponentiation', 'Fast Exponentiation', 'math', 'Intermediate', 'O(log n)', 'O(1)', 'numbers', 'Square the base and halve the exponent by reading bits.', 'Modular RSA cryptography.'],
  ['prime-check-sqrt', 'Prime Check up to √n', 'math', 'Beginner', 'O(√n)', 'O(1)', 'numbers', 'Test divisors only from 2 to √n.', 'Quick primality verification.'],
  ['decimal-to-binary', 'Decimal to Binary', 'math', 'Beginner', 'O(log n)', 'O(log n)', 'bit-rows', 'Divide repeatedly by 2 and read remainders bottom-up.', 'Understanding binary number systems.'],
  ['pascals-triangle', "Pascal's Triangle", 'math', 'Beginner', 'O(n²)', 'O(n²)', 'dp-table', 'Build each number as the sum of the two values directly above it.', 'Binomial coefficients nCr.'],
  ['collatz', 'Collatz Conjecture', 'math', 'Beginner', 'Open', 'O(1)', 'numbers', 'Halve even numbers and compute 3n + 1 on odds until reaching 1.', 'Visualising chaotic integer trajectories.'],
  ['reverse-integer-palindrome', 'Reverse Integer / Palindrome Number', 'math', 'Beginner', 'O(log₁₀ n)', 'O(1)', 'numbers', 'Pop last digit via % 10 and push onto reversed × 10.', 'Digit parsing without string allocation.'],
  ['fisher-yates-shuffle', 'Fisher-Yates Shuffle', 'math', 'Beginner', 'O(n)', 'O(1)', 'bars', 'Swap index i with a random index 0..i for exact uniform permutations.', 'Fair card shuffling and playlist randomization.'],
  ['monte-carlo-pi', 'Monte Carlo Pi', 'math', 'Beginner', 'O(samples)', 'O(1)', 'grid', 'Throw random darts at a square and use quarter-circle hit ratio to estimate π.', 'Randomized simulation intuition.'],

  // BIT MANIPULATION
  ['binary-viewer', 'Binary Viewer', 'bit-manipulation', 'Beginner', 'O(w)', 'O(1)', 'bit-rows', 'Inspect every bit weight (1, 2, 4, 8…) inside an integer.', 'Debugging bitmasks and flags.'],
  ['bitwise-ops', 'AND / OR / XOR / Shifts', 'bit-manipulation', 'Beginner', 'O(1)', 'O(1)', 'bit-rows', 'Mask, toggle, and multiply/divide by powers of two in one cycle.', 'Permissions bitfields and low-level drivers.'],
  ['count-set-bits', 'Count Set Bits (Kernighan)', 'bit-manipulation', 'Intermediate', 'O(bits)', 'O(1)', 'bit-rows', 'Clear the lowest set bit each iteration with n &= (n − 1).', 'Hamming weights and parity checks.'],
  ['single-number-xor', 'Single Number (XOR)', 'bit-manipulation', 'Beginner', 'O(n)', 'O(1)', 'bit-rows', 'XOR cancels pairs (a ^ a = 0), leaving the lone unpaired value.', 'Finding unpaired records in O(1) space.'],
  ['power-of-two', 'Power of Two Check', 'bit-manipulation', 'Beginner', 'O(1)', 'O(1)', 'bit-rows', 'Check n > 0 && (n & (n − 1)) === 0 to verify a single set bit.', 'Memory alignment and hash-table sizing.'],

  // BEGINNER FUNDAMENTALS
  ['variables-and-memory', 'Variables and Memory', 'beginner-fundamentals', 'Beginner', 'O(1)', 'O(1)', 'memory-boxes', 'See variables as labeled boxes holding values inside memory.', 'Every program starts with variables.'],
  ['loops-visualizer', 'Loops', 'beginner-fundamentals', 'Beginner', 'O(n)', 'O(1)', 'search', 'Watch a loop counter increment, check a condition, and stop cleanly.', 'Repeating work without duplicating code.'],
  ['if-else-flow', 'If / Else Flow', 'beginner-fundamentals', 'Beginner', 'O(1)', 'O(1)', 'memory-boxes', 'Follow boolean conditions as execution picks one branch.', 'Decision logic in applications.'],
  ['arrays-and-indexing', 'Arrays and Indexing', 'beginner-fundamentals', 'Beginner', 'O(1)', 'O(n)', 'search', 'Contiguous slots give instant O(1) access by base + index offset.', 'Storing lists of scores, pixels, or tokens.'],
  ['functions-frames', 'Functions', 'beginner-fundamentals', 'Beginner', 'O(1)', 'O(d)', 'recursion', 'Watch arguments enter a fresh frame and a return value come back.', 'Modularizing reusable code.'],
  ['pointers-and-references', 'Pointers and References', 'beginner-fundamentals', 'Intermediate', 'O(1)', 'O(1)', 'memory-boxes', 'Understand addresses vs values with clear stack-to-heap arrows.', 'Systems programming and reference semantics.'],

  // CORE CONCEPTS
  ['shallow-vs-deep-copy', 'Shallow vs Deep Copy', 'core-concepts', 'Beginner', 'O(1)–O(n)', 'O(n)', 'memory-boxes', 'See why shallow copies share nested objects while deep clones duplicate them.', 'Preventing nested state bugs.'],
  ['closures', 'Closures', 'core-concepts', 'Intermediate', 'O(1)', 'O(k)', 'memory-boxes', 'An inner function retains access to outer variables after the outer call exits.', 'Callbacks, factories, and React hooks.'],
  ['scope-and-hoisting', 'Scope and Hoisting', 'core-concepts', 'Beginner', 'O(1)', 'O(1)', 'memory-boxes', 'See block vs function scope lookup and TDZ binding rules.', 'Avoiding undefined/shadowing bugs.'],
  ['event-loop', 'Event Loop', 'core-concepts', 'Intermediate', 'Event-driven', 'O(q)', 'timeline', 'Watch call stack, microtask queue, and macrotask queue coordinate.', 'Understanding async JavaScript & Node.'],
  ['async-await-vs-callbacks', 'Async/Await vs Callbacks', 'core-concepts', 'Beginner', 'Non-blocking', 'O(1)', 'timeline', 'Trace how async/await pauses a function cleanly on Promises.', 'Clean HTTP & DB orchestration.'],
  ['garbage-collection', 'Garbage Collection (Mark & Sweep)', 'core-concepts', 'Intermediate', 'Periodic', 'O(H)', 'graph', 'Trace reachability from root pointers and sweep unreachable heap nodes.', 'Automatic memory reclamation.'],
  ['mutable-vs-immutable', 'Mutable vs Immutable', 'core-concepts', 'Beginner', 'O(1)–O(n)', 'O(n)', 'memory-boxes', 'Compare in-place mutation vs creating new snapshots safely.', 'Predictable React and Redux state.'],
  ['integer-overflow', 'Integer Overflow', 'core-concepts', 'Intermediate', 'O(1)', 'O(1)', 'bit-rows', 'Watch fixed-width binary counters wrap when carrying past the MSB.', 'Fixing (low + high) / 2 overflow bugs.'],
  ['floating-point', 'Floating Point (0.1 + 0.2)', 'core-concepts', 'Intermediate', 'O(1)', 'O(1)', 'bit-rows', 'Inspect IEEE-754 mantissa rounding behind 0.1 + 0.2 !== 0.3.', 'Financial rounding using integer cents.'],
  ['space-vs-time', 'Space vs Time Complexity', 'core-concepts', 'Beginner', 'Tradeoff', 'Tradeoff', 'race', 'Compare memoization and lookup tables that trade RAM for speed.', 'Caching architecture decisions.'],
  ['pointer-arithmetic', 'Pointer Arithmetic', 'core-concepts', 'Intermediate', 'O(1)', 'O(1)', 'memory-boxes', 'Adding 1 to an int* jumps by sizeof(int) bytes automatically.', 'Low-level C/C++ buffer traversal.'],
  ['oop-inheritance', 'OOP Inheritance', 'core-concepts', 'Beginner', 'O(d)', 'O(1)', 'graph', 'Trace method lookup up parent class chains.', 'Shared base behaviors.'],
  ['polymorphism', 'Polymorphism', 'core-concepts', 'Intermediate', 'O(1)', 'O(1)', 'memory-boxes', 'See one interface dispatch dynamically to concrete implementations.', 'Extensible plugin architectures.'],
  ['stack-vs-heap', 'Stack vs Heap Memory', 'core-concepts', 'Beginner', 'O(1)', 'O(n)', 'memory-boxes', 'Compare automatic LIFO stack frames against dynamic heap allocations.', 'Understanding lifetimes and leaks.'],

  // SYSTEMS
  ['rate-limiter', 'Rate Limiter (Token Bucket)', 'systems', 'Intermediate', 'O(1)', 'O(1)', 'timeline', 'Refill tokens smoothly at fixed rate and allow controlled bursts.', 'Protecting APIs from abuse and spikes.'],
  ['consistent-hashing', 'Consistent Hashing', 'systems', 'Advanced', 'O(log N)', 'O(N)', 'hash-table', 'Place servers and keys on a hash ring so scaling moves minimal keys.', 'Distributed caches (Redis/Memcached rings).'],
  ['load-balancer', 'Load Balancer (Round Robin)', 'systems', 'Beginner', 'O(1)', 'O(N)', 'timeline', 'Rotate incoming requests evenly across healthy backend workers.', 'Distributing web traffic cleanly.'],
  ['cache-strategies', 'Cache Strategies (LRU / FIFO / LFU)', 'systems', 'Intermediate', 'O(1)', 'O(k)', 'hash-table', 'Compare which cached entry gets evicted when capacity fills.', 'CDN and in-memory caching.'],
  ['cpu-scheduling', 'CPU Scheduling (FCFS / SJF / Round Robin)', 'systems', 'Intermediate', 'Schedule', 'O(n)', 'timeline', 'Watch time-slicing quanta trade turnaround time against fairness.', 'Operating system process schedulers.'],
  ['deadlock', 'Deadlock', 'systems', 'Intermediate', 'Hold & Wait', 'O(n)', 'graph', 'Spot the resource-allocation cycle when two threads lock out of order.', 'Database lock ordering.'],
  ['producer-consumer', 'Producer-Consumer', 'systems', 'Intermediate', 'Bounded', 'O(k)', 'stack', 'Coordinate bounded queue producers and consumers without dropping work.', 'Worker queues and audio pipelines.'],
  ['page-replacement', 'Page Replacement (FIFO / LRU)', 'systems', 'Intermediate', 'O(1)–O(n)', 'O(frames)', 'search', 'Count page faults as virtual memory frames swap in and out.', 'OS virtual memory paging.'],

  // FUN & SHAREABLE
  ['game-of-life', "Conway's Game of Life", 'fun-shareable', 'Beginner', 'O(R × C)', 'O(R × C)', 'grid', 'Apply 4 neighbour-count rules to watch gliders and oscillators emerge.', 'Cellular automata and emergence.'],
  ['maze-generation', "Maze Generation (DFS / Prim's)", 'fun-shareable', 'Intermediate', 'O(R × C)', 'O(R × C)', 'grid', 'Carve corridors through a solid wall grid to build a perfect maze.', 'Procedural game level generation.'],
  ['snake-ai-bfs', 'Snake AI with BFS', 'fun-shareable', 'Intermediate', 'O(R × C)', 'O(R × C)', 'grid', 'Run grid BFS toward the apple on every move while avoiding body walls.', 'Real-time autonomous game pathing.'],
  ['tic-tac-toe-minimax', 'Tic-Tac-Toe Minimax', 'fun-shareable', 'Intermediate', 'O(b^d)', 'O(d)', 'recursion', 'Score future board states recursively assuming optimal opponent play.', 'Turn-based game tree search.'],
  ['sierpinski-fractal', 'Sierpinski / Fractal Recursion', 'fun-shareable', 'Beginner', 'O(3^d)', 'O(d)', 'recursion', 'Subdivide triangles recursively to draw infinite self-similar geometry.', 'Visualising geometric recursion depth.'],
];

export const comingSoonCatalog: Algorithm[] = SEEDS.map(createComingSoon);
