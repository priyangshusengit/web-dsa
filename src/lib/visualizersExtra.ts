import type { SortStep } from './visualizers';

/* ---------------------------------------------------------------------------
   Additional sorting step generators (Merge Sort & Quick Sort)
   --------------------------------------------------------------------------- */

export function mergeSortSteps(input: number[]): SortStep[] {
  const arr = [...input];
  const steps: SortStep[] = [
    {
      array: [...arr],
      sorted: [],
      description: `Start Merge Sort with [${arr.join(', ')}]. We divide into halves and merge sorted slices.`,
    },
  ];

  function mergeSort(l: number, r: number) {
    if (l >= r) return;
    const mid = Math.floor((l + r) / 2);
    mergeSort(l, mid);
    mergeSort(mid + 1, r);

    const left = arr.slice(l, mid + 1);
    const right = arr.slice(mid + 1, r + 1);
    let i = 0;
    let j = 0;
    let k = l;

    while (i < left.length && j < right.length) {
      steps.push({
        array: [...arr],
        compare: [l + i, mid + 1 + j],
        sorted: [],
        description: `Merge [${left.join(', ')}] and [${right.join(', ')}]: compare ${left[i]} and ${right[j]}.`,
      });
      if (left[i] <= right[j]) {
        arr[k] = left[i++];
      } else {
        arr[k] = right[j++];
      }
      steps.push({
        array: [...arr],
        active: k,
        sorted: [],
        description: `Write ${arr[k]} into position ${k}.`,
      });
      k++;
    }
    while (i < left.length) {
      arr[k] = left[i++];
      steps.push({
        array: [...arr],
        active: k,
        sorted: [],
        description: `Copy remaining ${arr[k]} from left half into position ${k}.`,
      });
      k++;
    }
    while (j < right.length) {
      arr[k] = right[j++];
      steps.push({
        array: [...arr],
        active: k,
        sorted: [],
        description: `Copy remaining ${arr[k]} from right half into position ${k}.`,
      });
      k++;
    }
  }

  mergeSort(0, arr.length - 1);
  steps.push({
    array: [...arr],
    sorted: arr.map((_, idx) => idx),
    description: `Merge Sort complete: [${arr.join(', ')}]. Every element is locked in.`,
  });
  return steps;
}

export function quickSortSteps(input: number[]): SortStep[] {
  const arr = [...input];
  const locked = new Set<number>();
  const steps: SortStep[] = [
    {
      array: [...arr],
      sorted: [],
      description: `Start Quick Sort with [${arr.join(', ')}]. Pick a pivot and partition smaller values left.`,
    },
  ];

  function partition(low: number, high: number): number {
    const pivot = arr[high];
    let i = low - 1;
    steps.push({
      array: [...arr],
      active: high,
      sorted: [...locked],
      description: `Choose pivot ${pivot} at index ${high}.`,
    });

    for (let j = low; j < high; j++) {
      steps.push({
        array: [...arr],
        compare: [j, high],
        active: high,
        sorted: [...locked],
        description: `Compare ${arr[j]} against pivot ${pivot}.`,
      });
      if (arr[j] <= pivot) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          steps.push({
            array: [...arr],
            swap: [i, j],
            active: high,
            sorted: [...locked],
            description: `${arr[i]} ≤ ${pivot}: swap index ${i} and index ${j}.`,
          });
        }
      }
    }

    const pivotPos = i + 1;
    if (pivotPos !== high) {
      [arr[pivotPos], arr[high]] = [arr[high], arr[pivotPos]];
    }
    locked.add(pivotPos);
    steps.push({
      array: [...arr],
      swap: pivotPos !== high ? [pivotPos, high] : undefined,
      sorted: [...locked],
      description: `Pivot ${pivot} lands at its final position ${pivotPos}.`,
    });
    return pivotPos;
  }

  function qs(low: number, high: number) {
    if (low > high) return;
    if (low === high) {
      locked.add(low);
      return;
    }
    const p = partition(low, high);
    qs(low, p - 1);
    qs(p + 1, high);
  }

  qs(0, arr.length - 1);
  steps.push({
    array: [...arr],
    sorted: arr.map((_, idx) => idx),
    description: `Quick Sort complete: [${arr.join(', ')}].`,
  });
  return steps;
}

/* ---------------------------------------------------------------------------
   Grid BFS / DFS
   --------------------------------------------------------------------------- */

export interface GridStep {
  rows: number;
  cols: number;
  start: [number, number];
  goal: [number, number];
  walls: string[];
  visited: string[];
  frontier: string[];
  current?: string;
  path: string[];
  description: string;
}

const DEFAULT_WALLS = new Set(['0,2', '1,2', '2,2', '3,1', '3,4', '4,4']);

export function gridSearchSteps(
  mode: 'bfs' | 'dfs' = 'bfs',
  rows = 5,
  cols = 6,
): GridStep[] {
  const start: [number, number] = [0, 0];
  const goal: [number, number] = [rows - 1, cols - 1];
  const key = (r: number, c: number) => `${r},${c}`;
  const startKey = key(start[0], start[1]);
  const goalKey = key(goal[0], goal[1]);

  const visited = new Set<string>([startKey]);
  const parent = new Map<string, string>();
  const frontier: string[] = [startKey];
  const walls = [...DEFAULT_WALLS];

  const steps: GridStep[] = [
    {
      rows,
      cols,
      start,
      goal,
      walls,
      visited: [startKey],
      frontier: [...frontier],
      path: [],
      description: `Start ${mode.toUpperCase()} at (0, 0) aiming for (${goal[0]}, ${goal[1]}).`,
    },
  ];

  const dirs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];

  let found = false;
  while (frontier.length > 0 && steps.length < 48) {
    const currKey = mode === 'bfs' ? (frontier.shift() as string) : (frontier.pop() as string);
    const [r, c] = currKey.split(',').map(Number);

    if (currKey === goalKey) {
      found = true;
      const path: string[] = [];
      let trace: string | undefined = goalKey;
      while (trace) {
        path.unshift(trace);
        trace = parent.get(trace);
      }
      steps.push({
        rows,
        cols,
        start,
        goal,
        walls,
        visited: [...visited],
        frontier: [...frontier],
        current: currKey,
        path,
        description: `Reached goal (${goal[0]}, ${goal[1]}) in ${path.length - 1} moves!`,
      });
      break;
    }

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      const nk = key(nr, nc);
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
      if (DEFAULT_WALLS.has(nk) || visited.has(nk)) continue;
      visited.add(nk);
      parent.set(nk, currKey);
      frontier.push(nk);
    }

    steps.push({
      rows,
      cols,
      start,
      goal,
      walls,
      visited: [...visited],
      frontier: [...frontier],
      current: currKey,
      path: [],
      description:
        mode === 'bfs'
          ? `Explore (${r}, ${c}) from queue front — ${frontier.length} cells in frontier.`
          : `Pop (${r}, ${c}) from stack — explore deeper along available branch.`,
    });
  }

  if (!found && steps.length === 1) {
    steps.push({
      rows,
      cols,
      start,
      goal,
      walls,
      visited: [...visited],
      frontier: [],
      path: [],
      description: 'Search finished without reaching the goal.',
    });
  }
  return steps;
}

/* ---------------------------------------------------------------------------
   Two Pointers & Sliding Window
   --------------------------------------------------------------------------- */

export interface PointerWindowStep {
  array: number[];
  left: number;
  right: number;
  target?: number;
  windowSize?: number;
  currentValue: number;
  bestValue?: number;
  found?: boolean;
  mode: 'two-pointers' | 'sliding-window';
  description: string;
}

export function twoPointersSteps(input: number[], target = 11): PointerWindowStep[] {
  const arr = [...input].sort((a, b) => a - b);
  let left = 0;
  let right = arr.length - 1;
  const steps: PointerWindowStep[] = [
    {
      array: arr,
      left,
      right,
      target,
      currentValue: arr[left] + arr[right],
      mode: 'two-pointers',
      description: `Sorted array [${arr.join(', ')}]. Place left at 0 and right at ${right}; target sum = ${target}.`,
    },
  ];

  while (left < right) {
    const sum = arr[left] + arr[right];
    if (sum === target) {
      steps.push({
        array: arr,
        left,
        right,
        target,
        currentValue: sum,
        found: true,
        mode: 'two-pointers',
        description: `${arr[left]} + ${arr[right]} = ${target}. Pair found!`,
      });
      return steps;
    }
    if (sum < target) {
      steps.push({
        array: arr,
        left,
        right,
        target,
        currentValue: sum,
        mode: 'two-pointers',
        description: `${arr[left]} + ${arr[right]} = ${sum} < ${target}. Move left pointer right to increase sum.`,
      });
      left++;
    } else {
      steps.push({
        array: arr,
        left,
        right,
        target,
        currentValue: sum,
        mode: 'two-pointers',
        description: `${arr[left]} + ${arr[right]} = ${sum} > ${target}. Move right pointer left to decrease sum.`,
      });
      right--;
    }
  }

  steps.push({
    array: arr,
    left,
    right,
    target,
    currentValue: arr[left] ?? 0,
    found: false,
    mode: 'two-pointers',
    description: `Pointers met without finding ${target}.`,
  });
  return steps;
}

export function slidingWindowSteps(input: number[], k = 3): PointerWindowStep[] {
  const arr = input.length >= k ? [...input] : [2, 5, 1, 8, 2, 9, 1];
  const size = Math.max(1, Math.min(k, arr.length));
  let sum = arr.slice(0, size).reduce((a, b) => a + b, 0);
  let best = sum;

  const steps: PointerWindowStep[] = [
    {
      array: arr,
      left: 0,
      right: size - 1,
      windowSize: size,
      currentValue: sum,
      bestValue: best,
      mode: 'sliding-window',
      description: `Initial window [0..${size - 1}] sums to ${sum}. Best so far: ${best}.`,
    },
  ];

  for (let i = size; i < arr.length; i++) {
    const outVal = arr[i - size];
    const inVal = arr[i];
    sum = sum - outVal + inVal;
    if (sum > best) best = sum;
    steps.push({
      array: arr,
      left: i - size + 1,
      right: i,
      windowSize: size,
      currentValue: sum,
      bestValue: best,
      mode: 'sliding-window',
      description: `Slide right: drop ${outVal}, add ${inVal} → window sum = ${sum}. Best = ${best}.`,
    });
  }
  return steps;
}

/* ---------------------------------------------------------------------------
   Linked List & Floyd's Cycle Detection
   --------------------------------------------------------------------------- */

export interface LinkedListStep {
  nodes: number[];
  cycleToIndex: number | null;
  slow: number;
  fast: number;
  met?: boolean;
  description: string;
}

export function floydCycleSteps(nodes = [3, 2, 0, -4, 7, 9], cycleToIndex = 2): LinkedListStep[] {
  const steps: LinkedListStep[] = [
    {
      nodes,
      cycleToIndex,
      slow: 0,
      fast: 0,
      description: `Both slow (1×) and fast (2×) pointers start at head node ${nodes[0]}. Node ${nodes[nodes.length - 1]} links back to index ${cycleToIndex}.`,
    },
  ];

  const nextIdx = (idx: number) => {
    if (idx + 1 < nodes.length) return idx + 1;
    return cycleToIndex;
  };

  let slow = 0;
  let fast = 0;

  for (let iter = 1; iter <= 14; iter++) {
    slow = nextIdx(slow);
    const f1 = nextIdx(fast);
    fast = nextIdx(f1);
    const met = slow === fast;
    steps.push({
      nodes,
      cycleToIndex,
      slow,
      fast,
      met,
      description: met
        ? `Step ${iter}: slow and fast collide at node ${nodes[slow]} (index ${slow})! Cycle confirmed.`
        : `Step ${iter}: slow moves 1 step to ${nodes[slow]}; fast jumps 2 steps to ${nodes[fast]}.`,
    });
    if (met) break;
  }
  return steps;
}

/* ---------------------------------------------------------------------------
   Stack / Queue operations
   --------------------------------------------------------------------------- */

export interface LinearQueueStep {
  kind: 'stack' | 'queue';
  items: number[];
  actionLabel: string;
  highlightedIndex?: number;
  description: string;
}

export function linearBufferSteps(
  kind: 'stack' | 'queue',
  values = [12, 27, 45, 63],
): LinearQueueStep[] {
  const buffer: number[] = [];
  const steps: LinearQueueStep[] = [
    {
      kind,
      items: [],
      actionLabel: 'empty',
      description:
        kind === 'stack'
          ? 'Start with an empty stack (Last-In, First-Out).'
          : 'Start with an empty queue (First-In, First-Out).',
    },
  ];

  for (const v of values.slice(0, 4)) {
    buffer.push(v);
    steps.push({
      kind,
      items: [...buffer],
      actionLabel: kind === 'stack' ? `push(${v})` : `enqueue(${v})`,
      highlightedIndex: buffer.length - 1,
      description:
        kind === 'stack'
          ? `Push ${v} onto the top of the stack.`
          : `Enqueue ${v} at the back of the queue.`,
    });
  }

  for (let i = 0; i < 2 && buffer.length > 0; i++) {
    const removed = kind === 'stack' ? buffer.pop() : buffer.shift();
    steps.push({
      kind,
      items: [...buffer],
      actionLabel: kind === 'stack' ? `pop() → ${removed}` : `dequeue() → ${removed}`,
      description:
        kind === 'stack'
          ? `Pop returns ${removed} from the top (most recently added).`
          : `Dequeue returns ${removed} from the front (earliest added).`,
    });
  }

  return steps;
}

/* ---------------------------------------------------------------------------
   DP Table (Fibonacci / Climbing Stairs / Coin Change)
   --------------------------------------------------------------------------- */

export interface DpCellStep {
  labels: string[];
  values: (number | null)[];
  activeIndex: number;
  dependencies: number[];
  description: string;
}

export function dpTableSteps(n = 6): DpCellStep[] {
  const size = Math.max(4, Math.min(9, n + 1));
  const labels = Array.from({ length: size }, (_, i) => `dp[${i}]`);
  const vals: (number | null)[] = Array(size).fill(null);
  vals[0] = 0;
  vals[1] = 1;

  const steps: DpCellStep[] = [
    {
      labels,
      values: [...vals],
      activeIndex: 1,
      dependencies: [],
      description: 'Base cases: dp[0] = 0 and dp[1] = 1.',
    },
  ];

  for (let i = 2; i < size; i++) {
    vals[i] = (vals[i - 1] ?? 0) + (vals[i - 2] ?? 0);
    steps.push({
      labels,
      values: [...vals],
      activeIndex: i,
      dependencies: [i - 1, i - 2],
      description: `dp[${i}] = dp[${i - 1}] (${vals[i - 1]}) + dp[${i - 2}] (${vals[i - 2]}) = ${vals[i]}.`,
    });
  }
  return steps;
}

/* ---------------------------------------------------------------------------
   Sieve of Eratosthenes
   --------------------------------------------------------------------------- */

export interface SieveStep {
  limit: number;
  currentPrime: number | null;
  crossedOut: number[];
  primes: number[];
  marking?: number;
  description: string;
}

export function sieveSteps(limit = 30): SieveStep[] {
  const n = Math.max(12, Math.min(40, limit));
  const isComposite = new Set<number>([0, 1]);
  const primes: number[] = [];

  const steps: SieveStep[] = [
    {
      limit: n,
      currentPrime: null,
      crossedOut: [],
      primes: [],
      description: `List numbers from 2 to ${n}. Start with all unmarked.`,
    },
  ];

  for (let p = 2; p * p <= n; p++) {
    if (isComposite.has(p)) continue;
    primes.push(p);
    steps.push({
      limit: n,
      currentPrime: p,
      crossedOut: [...isComposite].filter((x) => x >= 2),
      primes: [...primes],
      description: `${p} is unmarked, so it is prime. Cross off multiples starting at ${p * p}.`,
    });
    for (let m = p * p; m <= n; m += p) {
      if (!isComposite.has(m)) {
        isComposite.add(m);
        steps.push({
          limit: n,
          currentPrime: p,
          marking: m,
          crossedOut: [...isComposite].filter((x) => x >= 2),
          primes: [...primes],
          description: `Cross off ${m} (multiple of ${p}).`,
        });
      }
    }
  }

  const allPrimes: number[] = [];
  for (let i = 2; i <= n; i++) {
    if (!isComposite.has(i)) allPrimes.push(i);
  }
  steps.push({
    limit: n,
    currentPrime: null,
    crossedOut: [...isComposite].filter((x) => x >= 2),
    primes: allPrimes,
    description: `Done! Found ${allPrimes.length} primes up to ${n}: ${allPrimes.join(', ')}.`,
  });
  return steps;
}

/* ---------------------------------------------------------------------------
   Memory Boxes (Pass by Value vs Reference)
   --------------------------------------------------------------------------- */

export interface MemoryBoxStep {
  stackFrames: Array<{ frame: string; vars: Array<{ name: string; value: string; refId?: string }> }>;
  heapObjects: Array<{ id: string; label: string; changed?: boolean }>;
  description: string;
}

export function passByValueRefSteps(): MemoryBoxStep[] {
  return [
    {
      stackFrames: [{ frame: 'main()', vars: [{ name: 'x', value: '10' }, { name: 'arr', value: '→ #H1', refId: 'H1' }] }],
      heapObjects: [{ id: 'H1', label: '[1, 2, 3]' }],
      description: 'Primitives like x=10 live directly in the stack frame. Arrays store a pointer to heap object #H1.',
    },
    {
      stackFrames: [
        { frame: 'main()', vars: [{ name: 'x', value: '10' }, { name: 'arr', value: '→ #H1', refId: 'H1' }] },
        { frame: 'mutate(num, list)', vars: [{ name: 'num', value: '10 (copy)' }, { name: 'list', value: '→ #H1', refId: 'H1' }] },
      ],
      heapObjects: [{ id: 'H1', label: '[1, 2, 3]' }],
      description: 'Calling mutate(x, arr): num gets its own copy of 10, while list receives a copy of the address #H1.',
    },
    {
      stackFrames: [
        { frame: 'main()', vars: [{ name: 'x', value: '10' }, { name: 'arr', value: '→ #H1', refId: 'H1' }] },
        { frame: 'mutate(num, list)', vars: [{ name: 'num', value: '99 (local)' }, { name: 'list', value: '→ #H1', refId: 'H1' }] },
      ],
      heapObjects: [{ id: 'H1', label: '[1, 2, 3, 99]', changed: true }],
      description: 'Reassigning num = 99 only updates mutate’s local box. Pushing 99 onto list mutates shared heap object #H1!',
    },
    {
      stackFrames: [{ frame: 'main()', vars: [{ name: 'x', value: '10' }, { name: 'arr', value: '→ #H1', refId: 'H1' }] }],
      heapObjects: [{ id: 'H1', label: '[1, 2, 3, 99]', changed: true }],
      description: 'After mutate returns: x is still 10, while arr now sees [1, 2, 3, 99].',
    },
  ];
}

/* ---------------------------------------------------------------------------
   Hash Table, Bit Rows, Timeline Gantt, and Race Comparisons
   --------------------------------------------------------------------------- */

export interface HashBucketStep {
  bucketCount: number;
  buckets: Array<{ key: string; val: number }[]>;
  activeBucket?: number;
  activeKey?: string;
  description: string;
}

export function hashBucketSteps(): HashBucketStep[] {
  const entries: Array<[string, number]> = [
    ['cat', 12],
    ['dog', 45],
    ['ant', 7],
    ['bat', 29],
  ];
  const bucketCount = 4;
  const buckets: Array<{ key: string; val: number }[]> = Array.from({ length: bucketCount }, () => []);
  const steps: HashBucketStep[] = [
    {
      bucketCount,
      buckets: buckets.map((b) => [...b]),
      description: `Empty hash table with ${bucketCount} buckets. Keys map to bucket = sum(charCodes) % ${bucketCount}.`,
    },
  ];

  for (const [k, v] of entries) {
    const hash = k.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
    const idx = hash % bucketCount;
    const collision = buckets[idx].length > 0;
    buckets[idx].push({ key: k, val: v });
    steps.push({
      bucketCount,
      buckets: buckets.map((b) => [...b]),
      activeBucket: idx,
      activeKey: k,
      description: collision
        ? `Insert "${k}": hash % ${bucketCount} = ${idx}. Collision! Append to chain in bucket ${idx}.`
        : `Insert "${k}": hash % ${bucketCount} = ${idx}. Placed cleanly into bucket ${idx}.`,
    });
  }
  return steps;
}

export interface BitRowStep {
  a: number;
  b: number;
  op: string;
  result: number;
  activeBit?: number;
  description: string;
}

export function bitRowSteps(a = 12, b = 10): BitRowStep[] {
  return [
    {
      a,
      b,
      op: 'INPUT',
      result: a,
      description: `Binary representation of a=${a} (${a.toString(2).padStart(6, '0')}) and b=${b} (${b.toString(2).padStart(6, '0')}).`,
    },
    {
      a,
      b,
      op: 'AND (&)',
      result: a & b,
      description: `a & b keeps bits set in BOTH numbers → ${(a & b).toString(2).padStart(6, '0')} (${a & b}).`,
    },
    {
      a,
      b,
      op: 'OR (|)',
      result: a | b,
      description: `a | b keeps bits set in EITHER number → ${(a | b).toString(2).padStart(6, '0')} (${a | b}).`,
    },
    {
      a,
      b,
      op: 'XOR (^)',
      result: a ^ b,
      description: `a ^ b sets bits that DIFFER between a and b → ${(a ^ b).toString(2).padStart(6, '0')} (${a ^ b}).`,
    },
  ];
}

export interface TimelineGanttStep {
  tick: number;
  tasks: Array<{ name: string; start: number; duration: number; color: string }>;
  description: string;
  /** Optional plain-text execution trace used by the lab experiment lessons. */
  lines?: string[];
  /** Index of the line that should be highlighted in the trace. */
  visibleLine?: number;
}

export function timelineGanttSteps(): TimelineGanttStep[] {
  return [
    {
      tick: 0,
      tasks: [],
      description: 'CPU Ready Queue at t=0: P1 (4ms), P2 (3ms), P3 (2ms) with Round Robin quantum = 2ms.',
    },
    {
      tick: 2,
      tasks: [{ name: 'P1', start: 0, duration: 2, color: '#D4FF2B' }],
      description: 't=0→2: P1 runs its first 2ms slice (2ms remaining).',
    },
    {
      tick: 4,
      tasks: [
        { name: 'P1', start: 0, duration: 2, color: '#D4FF2B' },
        { name: 'P2', start: 2, duration: 2, color: '#38BDF8' },
      ],
      description: 't=2→4: P2 runs its 2ms slice (1ms remaining).',
    },
    {
      tick: 6,
      tasks: [
        { name: 'P1', start: 0, duration: 2, color: '#D4FF2B' },
        { name: 'P2', start: 2, duration: 2, color: '#38BDF8' },
        { name: 'P3', start: 4, duration: 2, color: '#34D399' },
      ],
      description: 't=4→6: P3 runs 2ms and finishes completely.',
    },
    {
      tick: 9,
      tasks: [
        { name: 'P1', start: 0, duration: 2, color: '#D4FF2B' },
        { name: 'P2', start: 2, duration: 2, color: '#38BDF8' },
        { name: 'P3', start: 4, duration: 2, color: '#34D399' },
        { name: 'P1', start: 6, duration: 2, color: '#D4FF2B' },
        { name: 'P2', start: 8, duration: 1, color: '#38BDF8' },
      ],
      description: 't=6→9: P1 finishes (2ms) and P2 finishes (1ms). All processes complete.',
    },
  ];
}

export interface RaceTrack {
  label: string;
  complexity: string;
  ops: number;
  progress: number;
  done: boolean;
}

export interface RaceStep {
  title: string;
  n: number;
  tracks: RaceTrack[];
  description: string;
}

export function bigORaceSteps(n = 32): RaceStep[] {
  const inputN = Math.max(8, Math.min(64, n));
  const totals = [
    { label: 'Constant', complexity: 'O(1)', total: 1 },
    { label: 'Logarithmic', complexity: 'O(log n)', total: Math.ceil(Math.log2(inputN)) },
    { label: 'Linear', complexity: 'O(n)', total: inputN },
    { label: 'Quadratic', complexity: 'O(n²)', total: inputN * inputN },
  ];
  const checkpoints = [0.05, 0.2, 0.45, 0.75, 1];
  return checkpoints.map((ratio, idx) => {
    const budget = Math.max(1, Math.round(totals[3].total * ratio));
    const tracks: RaceTrack[] = totals.map((t) => {
      const ops = Math.min(t.total, budget);
      return {
        label: t.label,
        complexity: t.complexity,
        ops,
        progress: Math.round((ops / t.total) * 100),
        done: ops >= t.total,
      };
    });
    return {
      title: `Big-O growth at n = ${inputN}`,
      n: inputN,
      tracks,
      description:
        idx === checkpoints.length - 1
          ? `At n=${inputN}, O(1) took 1 step, O(log n) took ${totals[1].total}, O(n) took ${totals[2].total}, while O(n²) needed ${totals[3].total} operations!`
          : `Step budget ${budget} ops: O(1) & O(log n) finish almost immediately while O(n²) keeps climbing.`,
    };
  });
}

export function sortingRaceSteps(input: number[]): RaceStep[] {
  const n = Math.max(4, input.length);
  const bubbleOps = n * n;
  const selectionOps = Math.round((n * (n - 1)) / 2);
  const insertionOps = Math.round((n * (n + 1)) / 3);
  const mergeOps = Math.round(n * Math.log2(n) * 1.4);
  const quickOps = Math.round(n * Math.log2(n) * 1.2);

  const algos = [
    { label: 'Quick Sort', complexity: 'O(n log n)', total: quickOps },
    { label: 'Merge Sort', complexity: 'O(n log n)', total: mergeOps },
    { label: 'Insertion Sort', complexity: 'O(n²)', total: insertionOps },
    { label: 'Selection Sort', complexity: 'O(n²)', total: selectionOps },
    { label: 'Bubble Sort', complexity: 'O(n²)', total: bubbleOps },
  ];

  const stages = [0.15, 0.35, 0.55, 0.8, 1];
  return stages.map((ratio, idx) => {
    const budget = Math.max(1, Math.round(bubbleOps * ratio));
    const tracks = algos.map((a) => {
      const ops = Math.min(a.total, budget);
      return {
        label: a.label,
        complexity: a.complexity,
        ops,
        progress: Math.round((ops / a.total) * 100),
        done: ops >= a.total,
      };
    });
    return {
      title: `Sorting race on ${n} items`,
      n,
      tracks,
      description:
        idx === stages.length - 1
          ? `Race complete on n=${n}: Quick Sort (${quickOps} ops) and Merge Sort (${mergeOps} ops) beat quadratic sorts (${bubbleOps} ops).`
          : `After ${budget} comparison operations: O(n log n) algorithms pull ahead.`,
    };
  });
}
