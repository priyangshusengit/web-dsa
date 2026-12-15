import type { Algorithm } from '../types';

export const priorityBatchPart1: Algorithm[] = [
  {
    id: 'merge-sort',
    title: 'Merge Sort',
    category: 'sorting',
    difficulty: 'Intermediate',
    status: 'ready',
    hook: 'Split the array in half until single items remain, then zip sorted halves together.',
    summary:
      'Divide-and-conquer sort that splits an array recursively and merges sorted halves in guaranteed O(n log n) time.',
    realWorldUse: 'External disk sorting and stable built-in sorts (like Python Timsort foundations).',
    analogy:
      'Sort a deck of cards by splitting it between two friends until each person holds one card, then merging sorted piles face-up.',
    howItWorks:
      'Merge Sort divides the input into two halves until slices have size 1 (trivially sorted). Then each pair of sorted slices is merged by repeatedly picking the smaller front element.',
    steps: [
      'If the array has 0 or 1 elements, return it.',
      'Split the array at the midpoint into left and right halves.',
      'Recursively sort both halves.',
      'Merge the two sorted halves by comparing their front elements.',
    ],
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(n)',
      note: 'Predictable O(n log n) in every case, trading extra O(n) buffer space for guaranteed speed.',
    },
    useCases: ['Large datasets needing worst-case guarantees', 'Stable sorting of linked lists or records'],
    walkthrough: [
      { title: 'Divide', detail: 'Halving log₂(n) times produces tree depth O(log n).' },
      { title: 'Conquer & Merge', detail: 'Merging across each level touches all n elements once.' },
    ],
    pseudocode: `function mergeSort(arr):
  if len(arr) <= 1: return arr
  mid = len(arr) / 2
  left = mergeSort(arr[0..mid])
  right = mergeSort(arr[mid..])
  return merge(left, right)`,
    visualizer: { kind: 'bars', data: [8, 3, 5, 1, 9, 2, 7] },
    tags: ['divide-and-conquer', 'stable', 'O(n log n)'],
    commonMistakes: [
      'Forgetting to copy remaining tail elements after one half empties.',
      'Allocating unnecessary slices when an index range would do.',
    ],
    quiz: [
      {
        question: 'What is the worst-case time complexity of Merge Sort?',
        options: ['O(n²)', 'O(n log n)', 'O(n)'],
        correctIndex: 1,
        explanation: 'Every level divides in half (log n levels) and merges n items per level.',
      },
      {
        question: 'How much extra space does standard array Merge Sort require?',
        options: ['O(1)', 'O(log n)', 'O(n)'],
        correctIndex: 2,
        explanation: 'Merging sorted arrays cleanly uses an auxiliary array of size n.',
      },
      {
        question: 'Is Merge Sort stable?',
        options: ['Yes, equal items preserve relative order', 'No, swaps jump elements randomly', 'Only on sorted input'],
        correctIndex: 0,
        explanation: 'Using <= when picking from the left half keeps equal items in original order.',
      },
    ],
    implementations: {
      python: {
        code: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    res, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            res.append(left[i]); i += 1
        else:
            res.append(right[j]); j += 1
    return res + left[i:] + right[j:]

print(merge_sort([8, 3, 5, 1, 9, 2, 7]))`,
        notes: [
          { line: 2, text: 'Base case: arrays of 0 or 1 element are already sorted.' },
          { line: 9, text: 'Picking left when equal preserves stability.' },
        ],
      },
      javascript: {
        code: `function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  return out.concat(left.slice(i), right.slice(j));
}

console.log(mergeSort([8, 3, 5, 1, 9, 2, 7]));`,
      },
      typescript: {
        code: `function mergeSort(arr: number[]): number[] {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  const out: number[] = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  return [...out, ...left.slice(i), ...right.slice(j)];
}

console.log(mergeSort([8, 3, 5, 1, 9, 2, 7]));`,
      },
      java: {
        code: `import java.util.Arrays;

public class MergeSort {
  static void mergeSort(int[] a, int l, int r) {
  if (l >= r) return;
  int m = l + (r - l) / 2;
  mergeSort(a, l, m);
  mergeSort(a, m + 1, r);
  int[] tmp = new int[r - l + 1];
  int i = l, j = m + 1, k = 0;
  while (i <= m && j <= r) tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
  while (i <= m) tmp[k++] = a[i++];
  while (j <= r) tmp[k++] = a[j++];
  System.arraycopy(tmp, 0, a, l, tmp.length);
  }

  public static void main(String[] args) {
    int[] values = {8, 3, 5, 1, 9, 2, 7};
    mergeSort(values, 0, values.length - 1);
    System.out.println(Arrays.toString(values));
  }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

void mergeSort(vector<int>& a, int l, int r) {
  if (l >= r) return;
  int m = l + (r - l) / 2;
  mergeSort(a, l, m);
  mergeSort(a, m + 1, r);
  vector<int> tmp;
  int i = l, j = m + 1;
  while (i <= m && j <= r) tmp.push_back(a[i] <= a[j] ? a[i++] : a[j++]);
  while (i <= m) tmp.push_back(a[i++]);
  while (j <= r) tmp.push_back(a[j++]);
  copy(tmp.begin(), tmp.end(), a.begin() + l);
}

int main() {
  vector<int> values = {8, 3, 5, 1, 9, 2, 7};
  mergeSort(values, 0, (int)values.size() - 1);
  for (int value : values) cout << value << " ";
  cout << endl;
  return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func mergeSort(a []int) []int {
  if len(a) <= 1 { return a }
  m := len(a) / 2
  l, r := mergeSort(a[:m]), mergeSort(a[m:])
  out := make([]int, 0, len(a))
  i, j := 0, 0
  for i < len(l) && j < len(r) {
    if l[i] <= r[j] { out = append(out, l[i]); i++ } else { out = append(out, r[j]); j++ }
  }
  return append(append(out, l[i:]...), r[j:]...)
}

func main() {
  fmt.Println(mergeSort([]int{8, 3, 5, 1, 9, 2, 7}))
}`,
      },
      c: {
        code: `#include <stdio.h>

void merge(int a[], int l, int m, int r) {
  int n1 = m - l + 1, n2 = r - m;
  int L[n1], R[n2];
  for (int i = 0; i < n1; i++) L[i] = a[l + i];
  for (int j = 0; j < n2; j++) R[j] = a[m + 1 + j];
  int i = 0, j = 0, k = l;
  while (i < n1 && j < n2) a[k++] = (L[i] <= R[j]) ? L[i++] : R[j++];
  while (i < n1) a[k++] = L[i++];
  while (j < n2) a[k++] = R[j++];
}

void mergeSort(int a[], int l, int r) {
  if (l >= r) return;
  int m = l + (r - l) / 2;
  mergeSort(a, l, m);
  mergeSort(a, m + 1, r);
  merge(a, l, m, r);
}

int main(void) {
  int a[] = {8, 3, 5, 1, 9, 2, 7};
  int n = 7;
  mergeSort(a, 0, n - 1);
  for (int i = 0; i < n; i++) printf("%d ", a[i]);
  printf("\\n");
  return 0;
}`,
      },
    },
  },
  {
    id: 'quick-sort',
    title: 'Quick Sort',
    category: 'sorting',
    difficulty: 'Intermediate',
    status: 'ready',
    hook: 'Pick a pivot, partition smaller values left and larger right, and recurse in-place.',
    summary:
      'In-place divide-and-conquer sort with fast cache locality and O(n log n) average runtime.',
    realWorldUse: 'Default in-memory sorting in C stdlib qsort and systems runtimes.',
    analogy:
      'Line up students shorter than you on your left and taller on your right—you are now in your exact final spot.',
    howItWorks:
      'Quick Sort chooses a pivot element, swaps items so values <= pivot stay on the left, drops the pivot between partitions, and repeats on left and right ranges.',
    steps: [
      'Choose a pivot element (often the last or random element).',
      'Partition elements so smaller values move left of the pivot.',
      'Place the pivot in its locked final index.',
      'Recursively sort the left and right subarrays.',
    ],
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n²)',
      space: 'O(log n)',
      note: 'Poor pivot choices on already-sorted data cause O(n²); randomized pivots prevent it.',
    },
    useCases: ['In-place memory-constrained sorting', 'General-purpose array sorting'],
    walkthrough: [
      { title: 'Partition', detail: 'One linear scan places the pivot in its permanent sorted slot.' },
      { title: 'Recurse', detail: 'Left and right subarrays shrink rapidly toward size 1.' },
    ],
    pseudocode: `function quickSort(a, lo, hi):
  if lo >= hi: return
  p = partition(a, lo, hi)
  quickSort(a, lo, p - 1)
  quickSort(a, p + 1, hi)`,
    visualizer: { kind: 'bars', data: [7, 2, 9, 1, 5, 8, 4] },
    tags: ['divide-and-conquer', 'in-place', 'pivot'],
    commonMistakes: [
      'Recursing on lo..p instead of lo..p-1 and looping infinitely.',
      'Always picking the first element on sorted data.',
    ],
    quiz: [
      {
        question: 'When does Quick Sort hit its O(n²) worst case?',
        options: ['Random arrays', 'Repeatedly picking the smallest or largest element as pivot', 'Arrays with 2 elements'],
        correctIndex: 1,
        explanation: 'Unbalanced partitions reduce array size by only 1 per level instead of half.',
      },
      {
        question: 'Why is Quick Sort often faster in practice than Merge Sort?',
        options: ['Zero comparisons', 'In-place partitioning with great CPU cache locality', 'Guaranteed O(n)'],
        correctIndex: 1,
        explanation: 'Sequential in-place swaps fit warmly in CPU caches without extra allocations.',
      },
      {
        question: 'After partition finishes, where is the pivot element?',
        options: ['At index 0', 'At its final sorted index', 'Deleted'],
        correctIndex: 1,
        explanation: 'Everything smaller sits left and everything larger sits right, locking the pivot.',
      },
    ],
    implementations: {
      python: {
        code: `def quick_sort(a, lo=0, hi=None):
    if hi is None: hi = len(a) - 1
    if lo >= hi: return
    pivot, i = a[hi], lo
    for j in range(lo, hi):
        if a[j] <= pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    quick_sort(a, lo, i - 1)
    quick_sort(a, i + 1, hi)

values = [7, 2, 9, 1, 5, 8, 4]
quick_sort(values)
print(values)`,
      },
      javascript: {
        code: `function quickSort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return a;
  const pivot = a[hi];
  let i = lo;
  for (let j = lo; j < hi; j++) {
    if (a[j] <= pivot) { [a[i], a[j]] = [a[j], a[i]]; i++; }
  }
  [a[i], a[hi]] = [a[hi], a[i]];
  quickSort(a, lo, i - 1);
  quickSort(a, i + 1, hi);
  return a;
}

console.log(quickSort([7, 2, 9, 1, 5, 8, 4]));`,
      },
      typescript: {
        code: `function quickSort(a: number[], lo = 0, hi = a.length - 1): number[] {
  if (lo >= hi) return a;
  const pivot = a[hi];
  let i = lo;
  for (let j = lo; j < hi; j++) {
    if (a[j] <= pivot) { [a[i], a[j]] = [a[j], a[i]]; i++; }
  }
  [a[i], a[hi]] = [a[hi], a[i]];
  quickSort(a, lo, i - 1);
  quickSort(a, i + 1, hi);
  return a;
}

console.log(quickSort([7, 2, 9, 1, 5, 8, 4]));`,
      },
      java: {
        code: `import java.util.Arrays;

public class QuickSort {
  static void quickSort(int[] a, int lo, int hi) {
  if (lo >= hi) return;
  int pivot = a[hi], i = lo;
  for (int j = lo; j < hi; j++) {
    if (a[j] <= pivot) { int t = a[i]; a[i] = a[j]; a[j] = t; i++; }
  }
  int t = a[i]; a[i] = a[hi]; a[hi] = t;
  quickSort(a, lo, i - 1);
  quickSort(a, i + 1, hi);
  }

  public static void main(String[] args) {
    int[] values = {7, 2, 9, 1, 5, 8, 4};
    quickSort(values, 0, values.length - 1);
    System.out.println(Arrays.toString(values));
  }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

void quickSort(vector<int>& a, int lo, int hi) {
  if (lo >= hi) return;
  int pivot = a[hi], i = lo;
  for (int j = lo; j < hi; j++) {
    if (a[j] <= pivot) swap(a[i++], a[j]);
  }
  swap(a[i], a[hi]);
  quickSort(a, lo, i - 1);
  quickSort(a, i + 1, hi);
}

int main() {
  vector<int> values = {7, 2, 9, 1, 5, 8, 4};
  quickSort(values, 0, (int)values.size() - 1);
  for (int value : values) cout << value << " ";
  cout << endl;
  return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func quickSort(a []int, lo, hi int) {
  if lo >= hi { return }
  pivot, i := a[hi], lo
  for j := lo; j < hi; j++ {
    if a[j] <= pivot { a[i], a[j] = a[j], a[i]; i++ }
  }
  a[i], a[hi] = a[hi], a[i]
  quickSort(a, lo, i - 1)
  quickSort(a, i + 1, hi)
}

func main() {
  values := []int{7, 2, 9, 1, 5, 8, 4}
  quickSort(values, 0, len(values)-1)
  fmt.Println(values)
}`,
      },
      c: {
        code: `#include <stdio.h>

void quick_sort(int a[], int lo, int hi) {
  if (lo >= hi) return;
  int pivot = a[hi], i = lo;
  for (int j = lo; j < hi; j++) {
    if (a[j] <= pivot) { int t = a[i]; a[i] = a[j]; a[j] = t; i++; }
  }
  int t = a[i]; a[i] = a[hi]; a[hi] = t;
  quick_sort(a, lo, i - 1);
  quick_sort(a, i + 1, hi);
}

int main(void) {
  int a[] = {7, 2, 9, 1, 5, 8, 4};
  int n = 7;
  quick_sort(a, 0, n - 1);
  for (int i = 0; i < n; i++) printf("%d ", a[i]);
  printf("\\n");
  return 0;
}`,
      },
    },
  },
  {
    id: 'bfs-grid',
    title: 'BFS on a Grid',
    category: 'graphs',
    difficulty: 'Intermediate',
    status: 'ready',
    hook: 'Expand wave by wave across grid cells to guarantee the shortest unweighted path.',
    summary:
      'Breadth-First Search on a 2D grid visits all neighbours at distance k before moving to distance k+1.',
    realWorldUse: 'GPS shortest turns on tile maps, flood fill, and multi-source spreading.',
    analogy: 'Dropping a pebble in water: ripples touch every nearby tile at radius 1, then radius 2.',
    howItWorks:
      'Place the start coordinate into a queue and mark it visited. Pop one coordinate, check its 4 valid non-wall neighbours, enqueue unvisited ones, and record parents to reconstruct the path.',
    steps: [
      'Push start cell (0, 0) to the queue and mark visited.',
      'Dequeue the front cell.',
      'Push unvisited 4-directional neighbours that are not walls.',
      'Stop as soon as the goal cell is reached.',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(R × C)',
      worst: 'O(R × C)',
      space: 'O(R × C)',
      note: 'Visits each grid cell at most once.',
    },
    useCases: ['Shortest path in mazes', 'Pixel flood fill'],
    walkthrough: [
      { title: 'Mark on enqueue', detail: 'Mark visited before pushing to avoid duplicate queue entries.' },
      { title: 'Parent map', detail: 'Storing each cell parent lets you trace back the shortest route.' },
    ],
    pseudocode: `queue = [(0, 0)]; visited.add((0, 0))
while queue:
  r, c = queue.popleft()
  if (r, c) == goal: return tracePath()
  for (nr, nc) in neighbors4(r, c):
    if valid and not visited:
      visited.add((nr, nc)); queue.append((nr, nc))`,
    visualizer: { kind: 'grid', rows: 5, cols: 6, mode: 'bfs' },
    compareLabel: 'Compare BFS vs DFS on Grid',
    tags: ['grid', 'shortest-path', 'queue'],
    commonMistakes: ['Marking visited on dequeue instead of enqueue, exploding queue size.'],
    quiz: [
      {
        question: 'Why does Grid BFS guarantee the shortest unweighted path?',
        options: ['Uses a stack', 'Explores cells in strict distance-from-start order', 'Avoids walls randomly'],
        correctIndex: 1,
        explanation: 'FIFO queue ordering explores all distance d cells before any distance d+1 cell.',
      },
      {
        question: 'When should a cell be marked visited in BFS?',
        options: ['Right when enqueuing it', 'After the loop finishes', 'Never'],
        correctIndex: 0,
        explanation: 'Marking on enqueue prevents neighbours from pushing the same cell repeatedly.',
      },
      {
        question: 'What is the worst-case time on an R×C grid?',
        options: ['O(R + C)', 'O(R × C)', 'O(2^(R+C))'],
        correctIndex: 1,
        explanation: 'Every cell and its 4 edges are checked at most once.',
      },
    ],
    implementations: {
      python: {
        code: `from collections import deque
def bfs_grid(grid, start, goal):
    R, C = len(grid), len(grid[0])
    q = deque([(start[0], start[1], 0)])
    seen = {start}
    while q:
        r, c, d = q.popleft()
        if (r, c) == goal: return d
        for dr, dc in ((0,1),(1,0),(0,-1),(-1,0)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 0 and (nr, nc) not in seen:
                seen.add((nr, nc)); q.append((nr, nc, d + 1))
    return -1

grid = [
    [0, 0, 1, 0],
    [1, 0, 1, 0],
    [0, 0, 0, 0],
]
print(bfs_grid(grid, (0, 0), (2, 3)))`,
      },
      javascript: {
        code: `function bfsGrid(grid, start, goal) {
  const R = grid.length, C = grid[0].length;
  const q = [[start[0], start[1], 0]];
  const seen = new Set([start.join(',')]);
  while (q.length) {
    const [r, c, d] = q.shift();
    if (r === goal[0] && c === goal[1]) return d;
    for (const [dr, dc] of [[0,1],[1,0],[0,-1],[-1,0]]) {
      const nr = r + dr, nc = c + dc, k = nr + ',' + nc;
      if (nr >= 0 && nc >= 0 && nr < R && nc < C && grid[nr][nc] === 0 && !seen.has(k)) {
        seen.add(k); q.push([nr, nc, d + 1]);
      }
    }
  }
  return -1;
}

const grid = [[0, 0, 1, 0], [1, 0, 1, 0], [0, 0, 0, 0]];
console.log(bfsGrid(grid, [0, 0], [2, 3]));`,
      },
      typescript: {
        code: `function bfsGrid(grid: number[][], start: [number, number], goal: [number, number]): number {
  const R = grid.length, C = grid[0].length;
  const q: [number, number, number][] = [[start[0], start[1], 0]];
  const seen = new Set<string>([start.join(',')]);
  while (q.length) {
    const [r, c, d] = q.shift()!;
    if (r === goal[0] && c === goal[1]) return d;
    for (const [dr, dc] of [[0,1],[1,0],[0,-1],[-1,0]]) {
      const nr = r + dr, nc = c + dc, k = \`\${nr},\${nc}\`;
      if (nr >= 0 && nc >= 0 && nr < R && nc < C && grid[nr][nc] === 0 && !seen.has(k)) {
        seen.add(k); q.push([nr, nc, d + 1]);
      }
    }
  }
  return -1;
}

const grid = [[0, 0, 1, 0], [1, 0, 1, 0], [0, 0, 0, 0]];
console.log(bfsGrid(grid, [0, 0], [2, 3]));`,
      },
      java: {
        code: `import java.util.ArrayDeque;
import java.util.Queue;

public class BfsGrid {
  static int bfsGrid(int[][] grid, int sr, int sc, int gr, int gc) {
    int R = grid.length, C = grid[0].length;
    boolean[][] seen = new boolean[R][C];
    Queue<int[]> q = new ArrayDeque<>();
    q.add(new int[]{sr, sc, 0}); seen[sr][sc] = true;
    int[][] dirs = {{0,1},{1,0},{0,-1},{-1,0}};
    while (!q.isEmpty()) {
      int[] cur = q.poll();
      if (cur[0] == gr && cur[1] == gc) return cur[2];
      for (int[] d : dirs) {
        int nr = cur[0] + d[0], nc = cur[1] + d[1];
        if (nr >= 0 && nc >= 0 && nr < R && nc < C && grid[nr][nc] == 0 && !seen[nr][nc]) {
          seen[nr][nc] = true; q.add(new int[]{nr, nc, cur[2] + 1});
        }
      }
    }
    return -1;
  }

  public static void main(String[] args) {
    int[][] grid = {
      {0, 0, 1, 0},
      {1, 0, 1, 0},
      {0, 0, 0, 0}
    };
    System.out.println(bfsGrid(grid, 0, 0, 2, 3));
  }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <queue>
#include <tuple>
#include <utility>
#include <vector>
using namespace std;

int bfsGrid(vector<vector<int>>& grid, pair<int,int> s, pair<int,int> g) {
  int R = grid.size(), C = grid[0].size();
  vector<vector<bool>> seen(R, vector<bool>(C));
  queue<tuple<int,int,int>> q; q.push({s.first, s.second, 0}); seen[s.first][s.second] = true;
  int dr[4] = {0,1,0,-1}, dc[4] = {1,0,-1,0};
  while (!q.empty()) {
    auto [r, c, d] = q.front(); q.pop();
    if (r == g.first && c == g.second) return d;
    for (int i = 0; i < 4; i++) {
      int nr = r + dr[i], nc = c + dc[i];
      if (nr >= 0 && nc >= 0 && nr < R && nc < C && grid[nr][nc] == 0 && !seen[nr][nc]) {
        seen[nr][nc] = true; q.push({nr, nc, d + 1});
      }
    }
  }
  return -1;
}

int main() {
  vector<vector<int>> grid = {
    {0, 0, 1, 0},
    {1, 0, 1, 0},
    {0, 0, 0, 0}
  };
  cout << bfsGrid(grid, {0, 0}, {2, 3}) << endl;
  return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func bfsGrid(grid [][]int, sr, sc, gr, gc int) int {
  R, C := len(grid), len(grid[0])
  seen := make([][]bool, R)
  for i := range seen { seen[i] = make([]bool, C) }
  q := [][3]int{{sr, sc, 0}}; seen[sr][sc] = true
  dirs := [4][2]int{{0,1},{1,0},{0,-1},{-1,0}}
  for len(q) > 0 {
    cur := q[0]; q = q[1:]
    if cur[0] == gr && cur[1] == gc { return cur[2] }
    for _, d := range dirs {
      nr, nc := cur[0]+d[0], cur[1]+d[1]
      if nr >= 0 && nc >= 0 && nr < R && nc < C && grid[nr][nc] == 0 && !seen[nr][nc] {
        seen[nr][nc] = true; q = append(q, [3]int{nr, nc, cur[2]+1})
      }
    }
  }
  return -1
}

func main() {
  grid := [][]int{
    {0, 0, 1, 0},
    {1, 0, 1, 0},
    {0, 0, 0, 0},
  }
  fmt.Println(bfsGrid(grid, 0, 0, 2, 3))
}`,
      },
    },
  },
  {
    id: 'dfs-grid',
    title: 'DFS on a Grid',
    category: 'graphs',
    difficulty: 'Intermediate',
    status: 'ready',
    hook: 'Dive down one branch until you hit a wall or visited tile, then backtrack.',
    summary:
      'Depth-First Search explores connected grid components or full branches deeply using recursion or a stack.',
    realWorldUse: 'Connected component counting (Number of Islands) and maze generation.',
    analogy: 'Exploring a hedge maze by always taking the first unvisited turn until a dead end forces you back.',
    howItWorks:
      'Visit a cell, mark it visited, and recursively explore each valid neighbour before returning to try sibling directions.',
    steps: [
      'Check bounds, walls, and visited status.',
      'Mark the current cell as visited.',
      'Recursively visit all 4 neighbouring cells.',
      'Backtrack when all neighbours are explored.',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(R × C)',
      worst: 'O(R × C)',
      space: 'O(R × C)',
      note: 'Call stack depth can reach R × C in a snake-like grid.',
    },
    useCases: ['Counting islands', 'Cycle / reachability checks'],
    walkthrough: [
      { title: 'Base case guard', detail: 'Bounds + wall + visited checks sit at the top of dfs().' },
      { title: 'Implicit stack', detail: 'Recursion tracks backtracking automatically.' },
    ],
    pseudocode: `function dfs(r, c):
  if outOfBounds or wall or visited: return
  visited.add((r, c))
  for (nr, nc) in neighbors4(r, c): dfs(nr, nc)`,
    visualizer: { kind: 'grid', rows: 5, cols: 6, mode: 'dfs' },
    compareLabel: 'Compare BFS vs DFS on Grid',
    tags: ['grid', 'backtracking', 'recursion'],
    commonMistakes: ['Assuming DFS finds the shortest path—it finds A valid path, not necessarily the shortest.'],
    quiz: [
      {
        question: 'Does Grid DFS guarantee the shortest path to a goal?',
        options: ['Yes, always', 'No, it follows one branch deeply first', 'Only on 2×2 grids'],
        correctIndex: 1,
        explanation: 'DFS can take a winding detour before exploring shorter paths; use BFS for shortest path.',
      },
      {
        question: 'Which data structure drives iterative DFS?',
        options: ['Queue', 'Stack', 'Heap'],
        correctIndex: 1,
        explanation: 'LIFO stacks (or recursion call stacks) explore the most recently seen branch first.',
      },
      {
        question: 'What causes infinite recursion in Grid DFS?',
        options: ['Walls', 'Forgetting to mark cells visited before recursing', 'Diagonal checks'],
        correctIndex: 1,
        explanation: 'Two adjacent cells will bounce back and forth forever unless marked visited.',
      },
    ],
    implementations: {
      python: {
        code: `def dfs_grid(grid, r, c, seen):
    R, C = len(grid), len(grid[0])
    if not (0 <= r < R and 0 <= c < C) or grid[r][c] != 0 or (r, c) in seen:
        return
    seen.add((r, c))
    for dr, dc in ((0,1),(1,0),(0,-1),(-1,0)):
        dfs_grid(grid, r + dr, c + dc, seen)

grid = [
    [0, 0, 1, 0],
    [1, 0, 1, 0],
    [0, 0, 0, 0],
]
seen = set()
dfs_grid(grid, 0, 0, seen)
print(len(seen))`,
      },
      javascript: {
        code: `function dfsGrid(grid, r, c, seen = new Set()) {
  if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length) return;
  const k = r + ',' + c;
  if (grid[r][c] !== 0 || seen.has(k)) return;
  seen.add(k);
  for (const [dr, dc] of [[0,1],[1,0],[0,-1],[-1,0]]) dfsGrid(grid, r + dr, c + dc, seen);
}

const grid = [[0, 0, 1, 0], [1, 0, 1, 0], [0, 0, 0, 0]];
const seen = new Set();
dfsGrid(grid, 0, 0, seen);
console.log(seen.size);`,
      },
      typescript: {
        code: `function dfsGrid(grid: number[][], r: number, c: number, seen = new Set<string>()): void {
  if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length) return;
  const k = \`\${r},\${c}\`;
  if (grid[r][c] !== 0 || seen.has(k)) return;
  seen.add(k);
  for (const [dr, dc] of [[0,1],[1,0],[0,-1],[-1,0]]) dfsGrid(grid, r + dr, c + dc, seen);
}

const grid = [[0, 0, 1, 0], [1, 0, 1, 0], [0, 0, 0, 0]];
const seen = new Set<string>();
dfsGrid(grid, 0, 0, seen);
console.log(seen.size);`,
      },
      java: {
        code: `public class DfsGrid {
  static void dfsGrid(int[][] grid, int r, int c, boolean[][] seen) {
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length) return;
    if (grid[r][c] != 0 || seen[r][c]) return;
    seen[r][c] = true;
    dfsGrid(grid, r, c + 1, seen); dfsGrid(grid, r + 1, c, seen);
    dfsGrid(grid, r, c - 1, seen); dfsGrid(grid, r - 1, c, seen);
  }

  public static void main(String[] args) {
    int[][] grid = {
      {0, 0, 1, 0},
      {1, 0, 1, 0},
      {0, 0, 0, 0}
    };
    boolean[][] seen = new boolean[3][4];
    dfsGrid(grid, 0, 0, seen);
    int count = 0;
    for (boolean[] row : seen) for (boolean cell : row) if (cell) count++;
    System.out.println(count);
  }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <vector>
using namespace std;

void dfsGrid(vector<vector<int>>& g, int r, int c, vector<vector<bool>>& seen) {
  if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size()) return;
  if (g[r][c] != 0 || seen[r][c]) return;
  seen[r][c] = true;
  dfsGrid(g, r, c + 1, seen); dfsGrid(g, r + 1, c, seen);
  dfsGrid(g, r, c - 1, seen); dfsGrid(g, r - 1, c, seen);
}

int main() {
  vector<vector<int>> grid = {
    {0, 0, 1, 0},
    {1, 0, 1, 0},
    {0, 0, 0, 0}
  };
  vector<vector<bool>> seen(3, vector<bool>(4, false));
  dfsGrid(grid, 0, 0, seen);
  int count = 0;
  for (auto& row : seen) for (bool cell : row) if (cell) count++;
  cout << count << endl;
  return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func dfsGrid(grid [][]int, r, c int, seen [][]bool) {
  if r < 0 || c < 0 || r >= len(grid) || c >= len(grid[0]) { return }
  if grid[r][c] != 0 || seen[r][c] { return }
  seen[r][c] = true
  dfsGrid(grid, r, c+1, seen); dfsGrid(grid, r+1, c, seen)
  dfsGrid(grid, r, c-1, seen); dfsGrid(grid, r-1, c, seen)
}

func main() {
  grid := [][]int{
    {0, 0, 1, 0},
    {1, 0, 1, 0},
    {0, 0, 0, 0},
  }
  seen := make([][]bool, 3)
  for i := range seen { seen[i] = make([]bool, 4) }
  dfsGrid(grid, 0, 0, seen)
  count := 0
  for _, row := range seen {
    for _, cell := range row {
      if cell { count++ }
    }
  }
  fmt.Println(count)
}`,
      },
    },
  },
  {
    id: 'two-pointers',
    title: 'Two Pointers',
    category: 'array-techniques',
    difficulty: 'Beginner',
    status: 'ready',
    hook: 'Walk inward from both ends of a sorted array to find a pair in O(n) time.',
    summary:
      'Replace nested O(n²) pair loops with two converging indices moving strictly in one direction.',
    realWorldUse: 'Two Sum in sorted data, container water problems, and deduplicating sorted slices.',
    analogy: 'Two friends reading a sorted price list from cheapest and priciest until their budgets match.',
    howItWorks:
      'Place left at 0 and right at n-1. Compare their sum to target: if too small move left inward; if too large move right inward.',
    steps: [
      'Sort the array (or ensure it is already sorted).',
      'Initialize left = 0 and right = length - 1.',
      'Check sum = arr[left] + arr[right].',
      'Advance left if sum < target; retreat right if sum > target.',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      note: 'Each step eliminates a row or column in the search matrix.',
    },
    useCases: ['Pair sums in sorted arrays', 'Palindrome checking'],
    walkthrough: [
      { title: 'Sorted invariant', detail: 'Moving left up only increases the sum; moving right down only decreases it.' },
      { title: 'Single pass', detail: 'left + right converge in at most n moves.' },
    ],
    pseudocode: `left = 0; right = len(a) - 1
while left < right:
  s = a[left] + a[right]
  if s == target: return (left, right)
  if s < target: left += 1
  else: right -= 1`,
    visualizer: { kind: 'search', data: [1, 3, 4, 6, 8, 11], target: 10 },
    tags: ['pointers', 'O(n)', 'arrays'],
    commonMistakes: ['Using two pointers on an unsorted array when sum ordering is required.'],
    quiz: [
      {
        question: 'Why does Two Pointers need O(1) extra space for sorted pair sums?',
        options: ['It allocates a matrix', 'Only two integer indices are stored', 'It duplicates the array'],
        correctIndex: 1,
        explanation: 'Only left and right index integers are tracked.',
      },
      {
        question: 'If arr[left] + arr[right] < target in a sorted ascending array, which pointer moves?',
        options: ['right moves left', 'left moves right', 'both reset to 0'],
        correctIndex: 1,
        explanation: 'Increasing left raises the smaller value and brings the sum closer to target.',
      },
      {
        question: 'What is the worst-case time once the array is sorted?',
        options: ['O(n²)', 'O(n)', 'O(log n)'],
        correctIndex: 1,
        explanation: 'Each iteration moves left or right one step inward until they meet.',
      },
    ],
    implementations: {
      python: {
        code: `def two_pointers(arr, target):
    l, r = 0, len(arr) - 1
    while l < r:
        s = arr[l] + arr[r]
        if s == target: return (l, r)
        if s < target: l += 1
        else: r -= 1
    return None

print(two_pointers([1, 3, 4, 6, 8, 11], 10))`,
      },
      javascript: {
        code: `function twoPointers(arr, target) {
  let l = 0, r = arr.length - 1;
  while (l < r) {
    const s = arr[l] + arr[r];
    if (s === target) return [l, r];
    if (s < target) l++; else r--;
  }
  return null;
}

console.log(twoPointers([1, 3, 4, 6, 8, 11], 10));`,
      },
      typescript: {
        code: `function twoPointers(arr: number[], target: number): [number, number] | null {
  let l = 0, r = arr.length - 1;
  while (l < r) {
    const s = arr[l] + arr[r];
    if (s === target) return [l, r];
    if (s < target) l++; else r--;
  }
  return null;
}

console.log(twoPointers([1, 3, 4, 6, 8, 11], 10));`,
      },
      java: {
        code: `import java.util.Arrays;

public class TwoPointers {
  static int[] twoPointers(int[] a, int target) {
    int l = 0, r = a.length - 1;
    while (l < r) {
      int s = a[l] + a[r];
      if (s == target) return new int[]{l, r};
      if (s < target) l++; else r--;
    }
    return new int[]{-1, -1};
  }

  public static void main(String[] args) {
    int[] values = {1, 3, 4, 6, 8, 11};
    System.out.println(Arrays.toString(twoPointers(values, 10)));
  }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <utility>
#include <vector>
using namespace std;

pair<int,int> twoPointers(vector<int>& a, int target) {
  int l = 0, r = (int)a.size() - 1;
  while (l < r) {
    int s = a[l] + a[r];
    if (s == target) return {l, r};
    if (s < target) l++; else r--;
  }
  return {-1, -1};
}

int main() {
  vector<int> values = {1, 3, 4, 6, 8, 11};
  pair<int,int> result = twoPointers(values, 10);
  cout << "(" << result.first << ", " << result.second << ")" << endl;
  return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func twoPointers(a []int, target int) (int, int) {
  l, r := 0, len(a)-1
  for l < r {
    s := a[l] + a[r]
    if s == target { return l, r }
    if s < target { l++ } else { r-- }
  }
  return -1, -1
}

func main() {
  fmt.Println(twoPointers([]int{1, 3, 4, 6, 8, 11}, 10))
}`,
      },
    },
  },
  {
    id: 'sliding-window',
    title: 'Sliding Window',
    category: 'array-techniques',
    difficulty: 'Beginner',
    status: 'ready',
    hook: 'Keep a running window sum by subtracting the leaving item and adding the entering item.',
    summary:
      'Maintain aggregate state over a contiguous subarray in O(n) instead of recomputing from scratch.',
    realWorldUse: 'API rate limit windows, moving averages, and longest substring tracking.',
    analogy: 'Looking at 3 cars on a train through a window: as it rolls, one car exits left and one enters right.',
    howItWorks:
      'Compute the sum of the first k items. For each step right, subtract the element falling out of the window on the left and add the new element entering on the right.',
    steps: [
      'Sum the initial k elements [0..k-1].',
      'Slide the window right by one slot.',
      'Subtract outgoing a[i - k] and add incoming a[i].',
      'Update the best window seen so far.',
    ],
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      note: 'Eliminates redundant O(k) inner summation loops.',
    },
    useCases: ['Rolling telemetry averages', 'Subarray max sum of size k'],
    walkthrough: [
      { title: 'Constant update', detail: 'Every slide updates the window in O(1) arithmetic.' },
      { title: 'Best tracking', detail: 'Track max(best, currentSum) after each slide.' },
    ],
    pseudocode: `sum = sum(a[0..k-1]); best = sum
for i from k to len(a) - 1:
  sum += a[i] - a[i - k]
  best = max(best, sum)`,
    visualizer: { kind: 'search', data: [2, 5, 1, 8, 2, 9, 1], target: 3 },
    tags: ['window', 'O(n)', 'arrays'],
    commonMistakes: ['Re-summing k elements inside the loop, turning O(n) back into O(n×k).'],
    quiz: [
      {
        question: 'How many elements change when a fixed window of size k slides one step right?',
        options: ['All k elements', '2 elements (one out, one in)', 'k / 2 elements'],
        correctIndex: 1,
        explanation: 'Only the leftmost item exits and one new rightmost item enters.',
      },
      {
        question: 'What is the time complexity of finding the max sum of any k consecutive items with Sliding Window?',
        options: ['O(n × k)', 'O(n)', 'O(k²)'],
        correctIndex: 1,
        explanation: 'Each element enters and leaves the window at most once.',
      },
      {
        question: 'Which condition is required for a fixed sliding window of size k?',
        options: ['Array length >= k', 'Array must be sorted', 'Values must be prime'],
        correctIndex: 0,
        explanation: 'There must be at least k items to form the initial window.',
      },
    ],
    implementations: {
      python: {
        code: `def max_window_sum(a, k):
    window = sum(a[:k])
    best = window
    for i in range(k, len(a)):
        window += a[i] - a[i - k]
        best = max(best, window)
    return best

print(max_window_sum([2, 5, 1, 8, 2, 9, 1], 3))`,
      },
      javascript: {
        code: `function maxWindowSum(a, k) {
  let windowSum = 0;
  for (let i = 0; i < k; i++) windowSum += a[i];
  let best = windowSum;
  for (let i = k; i < a.length; i++) {
    windowSum += a[i] - a[i - k];
    best = Math.max(best, windowSum);
  }
  return best;
}

console.log(maxWindowSum([2, 5, 1, 8, 2, 9, 1], 3));`,
      },
      typescript: {
        code: `function maxWindowSum(a: number[], k: number): number {
  let windowSum = 0;
  for (let i = 0; i < k; i++) windowSum += a[i];
  let best = windowSum;
  for (let i = k; i < a.length; i++) {
    windowSum += a[i] - a[i - k];
    best = Math.max(best, windowSum);
  }
  return best;
}

console.log(maxWindowSum([2, 5, 1, 8, 2, 9, 1], 3));`,
      },
      java: {
        code: `public class SlidingWindow {
  static int maxWindowSum(int[] a, int k) {
    int win = 0;
    for (int i = 0; i < k; i++) win += a[i];
    int best = win;
    for (int i = k; i < a.length; i++) {
      win += a[i] - a[i - k];
      best = Math.max(best, win);
    }
    return best;
  }

  public static void main(String[] args) {
    int[] values = {2, 5, 1, 8, 2, 9, 1};
    System.out.println(maxWindowSum(values, 3));
  }
}`,
      },
      cpp: {
        code: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int maxWindowSum(vector<int>& a, int k) {
  int win = 0;
  for (int i = 0; i < k; i++) win += a[i];
  int best = win;
  for (int i = k; i < (int)a.size(); i++) {
    win += a[i] - a[i - k];
    best = max(best, win);
  }
  return best;
}

int main() {
  vector<int> values = {2, 5, 1, 8, 2, 9, 1};
  cout << maxWindowSum(values, 3) << endl;
  return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func maxWindowSum(a []int, k int) int {
  win := 0
  for i := 0; i < k; i++ { win += a[i] }
  best := win
  for i := k; i < len(a); i++ {
    win += a[i] - a[i-k]
    if win > best { best = win }
  }
  return best
}

func main() {
  fmt.Println(maxWindowSum([]int{2, 5, 1, 8, 2, 9, 1}, 3))
}`,
      },
    },
  },
];
