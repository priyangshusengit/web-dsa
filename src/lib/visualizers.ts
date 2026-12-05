/* Pure step generators for the interactive visualisers. */

export interface SortStep {
  array: number[];
  compare?: [number, number];
  swap?: [number, number];
  sorted: number[];
  active?: number;
  description: string;
}

export interface SearchStep {
  array: number[];
  target: number;
  low?: number;
  high?: number;
  mid?: number;
  checked?: number;
  found?: number;
  eliminated: number[];
  description: string;
}

export interface RecursionFrame {
  id: number;
  label: string;
  phase: 'active' | 'waiting' | 'returned';
  result?: number;
}

export interface RecursionStep {
  stack: RecursionFrame[];
  result?: number;
  description: string;
}

export interface StackStep {
  text: string;
  index: number;
  stack: string[];
  action: 'push' | 'pop' | 'check' | 'done' | 'error';
  valid?: boolean;
  description: string;
}

export interface GcdStep {
  a: number;
  b: number;
  quotient?: number;
  remainder?: number;
  done?: boolean;
  description: string;
}

export interface GraphStep {
  visited: string[];
  queue: string[];
  current?: string;
  order: string[];
  discovered: string[];
  highlightedEdges: [string, string][];
  description: string;
}

const range = (from: number, to: number): number[] => {
  if (to < from) return [];
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
};

const uniqueSorted = (values: number[]): number[] =>
  Array.from(new Set(values)).sort((a, b) => a - b);

export function bubbleSortSteps(input: number[]): SortStep[] {
  const array = [...input];
  const n = array.length;
  const steps: SortStep[] = [
    {
      array: [...array],
      sorted: [],
      description: `Start with [${array.join(', ')}]. We will compare neighbours and bubble the largest values to the right.`,
    },
  ];

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    const sorted = range(n - i, n - 1);

    for (let j = 0; j < n - 1 - i; j++) {
      const left = array[j];
      const right = array[j + 1];
      steps.push({
        array: [...array],
        compare: [j, j + 1],
        sorted,
        description:
          left > right
            ? `Compare ${left} and ${right}: ${left} is larger, so they need to swap.`
            : `Compare ${left} and ${right}: they are already in order.`,
      });

      if (left > right) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        swapped = true;
        steps.push({
          array: [...array],
          swap: [j, j + 1],
          sorted,
          description: `Swap → [${array.join(', ')}]. The larger value moves one step right.`,
        });
      }
    }

    const nextSorted = range(n - 1 - i, n - 1);
    steps.push({
      array: [...array],
      sorted: nextSorted,
      description: swapped
        ? `Pass ${i + 1} complete. ${array[n - 1 - i]} is now locked in position ${n - 1 - i}.`
        : `Pass ${i + 1} made no swaps — the array is already sorted.`,
    });
    if (!swapped) break;
  }

  steps.push({
    array: [...array],
    sorted: range(0, n - 1),
    description: `Sorted! [${array.join(', ')}]`,
  });
  return steps;
}

export function selectionSortSteps(input: number[]): SortStep[] {
  const array = [...input];
  const n = array.length;
  const steps: SortStep[] = [
    {
      array: [...array],
      sorted: [],
      description: `Start with [${array.join(', ')}]. Find the smallest value and move it to the front.`,
    },
  ];

  for (let i = 0; i < n - 1; i++) {
    let minIndex = i;
    const sorted = range(0, i - 1);
    steps.push({
      array: [...array],
      active: minIndex,
      sorted,
      description: `Pass ${i + 1}: assume ${array[minIndex]} at index ${minIndex} is the smallest remaining value.`,
    });

    for (let j = i + 1; j < n; j++) {
      const previousMin = minIndex;
      const isSmaller = array[j] < array[minIndex];
      if (isSmaller) minIndex = j;
      steps.push({
        array: [...array],
        compare: [previousMin, j],
        active: minIndex,
        sorted,
        description: isSmaller
          ? `${array[j]} is smaller than ${array[previousMin]}, so index ${j} becomes the new minimum.`
          : `${array[j]} is not smaller than ${array[minIndex]} — keep the current minimum.`,
      });
    }

    if (minIndex !== i) {
      const firstValue = array[i];
      const smallestValue = array[minIndex];
      [array[i], array[minIndex]] = [array[minIndex], array[i]];
      steps.push({
        array: [...array],
        swap: [i, minIndex],
        sorted: range(0, i),
        description: `Swap ${smallestValue} and ${firstValue}. The smallest value is now at index ${i}.`,
      });
    } else {
      steps.push({
        array: [...array],
        sorted: range(0, i),
        description: `${array[i]} was already the smallest value and is already in place.`,
      });
    }
  }

  steps.push({
    array: [...array],
    sorted: range(0, n - 1),
    description: `Sorted! [${array.join(', ')}]`,
  });
  return steps;
}

export function insertionSortSteps(input: number[]): SortStep[] {
  const array = [...input];
  const n = array.length;
  const steps: SortStep[] = [
    {
      array: [...array],
      sorted: n > 0 ? [0] : [],
      description: `Start with [${array.join(', ')}]. A single item is already sorted, so the sorted prefix begins at index 0.`,
    },
  ];

  for (let i = 1; i < n; i++) {
    const key = array[i];
    const sortedBefore = range(0, i - 1);
    steps.push({
      array: [...array],
      active: i,
      sorted: sortedBefore,
      description: `Pick up ${key} at index ${i}. The sorted prefix is [${array.slice(0, i).join(', ')}].`,
    });

    let j = i - 1;
    while (j >= 0 && array[j] > key) {
      const value = array[j];
      array[j + 1] = array[j];
      steps.push({
        array: [...array],
        compare: [j, j + 1],
        active: j + 1,
        sorted: sortedBefore,
        description: `${value} is larger than ${key}, so shift ${value} one slot to the right.`,
      });
      j--;
    }

    array[j + 1] = key;
    steps.push({
      array: [...array],
      sorted: range(0, i),
      active: j + 1,
      description: `Insert ${key} at index ${j + 1}. The sorted prefix is now [${array.slice(0, i + 1).join(', ')}].`,
    });
  }

  steps.push({
    array: [...array],
    sorted: range(0, n - 1),
    description: `Sorted! [${array.join(', ')}]`,
  });
  return steps;
}

export function linearSearchSteps(input: number[], target: number): SearchStep[] {
  const array = [...input];
  const steps: SearchStep[] = [
    {
      array,
      target,
      eliminated: [],
      description: `Looking for ${target}. Linear search checks every value from left to right.`,
    },
  ];

  let found: number | undefined;
  for (let i = 0; i < array.length; i++) {
    if (array[i] === target) {
      found = i;
      steps.push({
        array,
        target,
        checked: i,
        found: i,
        eliminated: range(0, i - 1),
        description: `Index ${i} contains ${target}. Found it!`,
      });
      break;
    }
    steps.push({
      array,
      target,
      checked: i,
      eliminated: range(0, i - 1),
      description: `Index ${i} contains ${array[i]}, not ${target}. Keep moving.`,
    });
  }

  if (found === undefined) {
    steps.push({
      array,
      target,
      eliminated: range(0, array.length - 1),
      description: `Reached the end without finding ${target}. Return -1.`,
    });
  }
  return steps;
}

export function binarySearchSteps(input: number[], target: number): SearchStep[] {
  const array = [...input];
  const steps: SearchStep[] = [
    {
      array,
      target,
      low: 0,
      high: array.length - 1,
      eliminated: [],
      description: `Looking for ${target} in a sorted array. Start with the whole window [0, ${array.length - 1}].`,
    },
  ];

  let low = 0;
  let high = array.length - 1;
  let eliminated: number[] = [];
  let found = false;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    steps.push({
      array,
      target,
      low,
      high,
      mid,
      checked: mid,
      eliminated,
      description: `Middle of [${low}, ${high}] is index ${mid}, value ${array[mid]}.`,
    });

    if (array[mid] === target) {
      found = true;
      steps.push({
        array,
        target,
        low,
        high,
        mid,
        found: mid,
        eliminated,
        description: `${array[mid]} equals ${target}. Found it at index ${mid}!`,
      });
      break;
    }

    if (array[mid] < target) {
      eliminated = uniqueSorted([...eliminated, ...range(low, mid)]);
      steps.push({
        array,
        target,
        low,
        high,
        mid,
        eliminated,
        description: `${array[mid]} < ${target}, so everything up to index ${mid} is too small. Move the left edge right.`,
      });
      low = mid + 1;
    } else {
      eliminated = uniqueSorted([...eliminated, ...range(mid, high)]);
      steps.push({
        array,
        target,
        low,
        high,
        mid,
        eliminated,
        description: `${array[mid]} > ${target}, so everything from index ${mid} is too large. Move the right edge left.`,
      });
      high = mid - 1;
    }
  }

  if (!found) {
    steps.push({
      array,
      target,
      low,
      high,
      eliminated: range(0, array.length - 1),
      description: `The window is empty, so ${target} is not in the array. Return -1.`,
    });
  }
  return steps;
}

function frameSnapshot(
  stored: { id: number; label: string }[],
  topResult: number | undefined,
  topReturned: boolean,
): RecursionFrame[] {
  return stored.map((frame, index) => {
    const isTop = index === stored.length - 1;
    return {
      ...frame,
      phase: isTop ? (topReturned ? 'returned' : 'active') : 'waiting',
      result: isTop ? topResult : undefined,
    };
  });
}

export function factorialSteps(n: number): RecursionStep[] {
  const steps: RecursionStep[] = [];
  const stored: { id: number; label: string }[] = [];
  let nextId = 0;

  const walk = (value: number): number => {
    stored.push({ id: nextId++, label: `factorial(${value})` });
    steps.push({
      stack: frameSnapshot(stored, undefined, false),
      description: `Call factorial(${value}). A new stack frame is pushed.`,
    });

    if (value <= 1) {
      steps.push({
        stack: frameSnapshot(stored, 1, true),
        description: `Base case: factorial(${value}) returns 1. The stack is ready to unwind.`,
      });
      stored.pop();
      return 1;
    }

    steps.push({
      stack: frameSnapshot(stored, undefined, false),
      description: `factorial(${value}) cannot finish yet — it needs factorial(${value - 1}).`,
    });
    const child = walk(value - 1);
    const result = value * child;
    steps.push({
      stack: frameSnapshot(stored, result, true),
      description: `factorial(${value}) = ${value} × ${child} = ${result}. Return ${result} to the caller.`,
    });
    stored.pop();
    return result;
  };

  const result = walk(n);
  steps.push({
    stack: [],
    result,
    description: `Stack empty — the answer is ${result}.`,
  });
  return steps;
}

export function fibonacciSteps(n: number): RecursionStep[] {
  const steps: RecursionStep[] = [];
  const stored: { id: number; label: string }[] = [];
  let nextId = 0;

  const walk = (value: number): number => {
    stored.push({ id: nextId++, label: `fib(${value})` });
    steps.push({
      stack: frameSnapshot(stored, undefined, false),
      description: `Call fibonacci(${value}).`,
    });

    if (value <= 1) {
      steps.push({
        stack: frameSnapshot(stored, value, true),
        description: `Base case: fibonacci(${value}) = ${value}.`,
      });
      stored.pop();
      return value;
    }

    steps.push({
      stack: frameSnapshot(stored, undefined, false),
      description: `fibonacci(${value}) first needs fibonacci(${value - 1}).`,
    });
    const left = walk(value - 1);
    steps.push({
      stack: frameSnapshot(stored, undefined, false),
      description: `fibonacci(${value - 1}) returned ${left}. Now fibonacci(${value}) needs fibonacci(${value - 2}).`,
    });
    const right = walk(value - 2);
    const result = left + right;
    steps.push({
      stack: frameSnapshot(stored, result, true),
      description: `fibonacci(${value}) = ${left} + ${right} = ${result}.`,
    });
    stored.pop();
    return result;
  };

  const result = walk(n);
  steps.push({
    stack: [],
    result,
    description: `Stack empty — fibonacci(${n}) = ${result}.`,
  });
  return steps;
}

export function parenthesesSteps(text: string): StackStep[] {
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const openers = new Set(['(', '[', '{']);
  const stack: string[] = [];
  const steps: StackStep[] = [
    {
      text,
      index: -1,
      stack: [],
      action: 'check',
      description: 'Start with an empty stack. Opening brackets will be pushed; closing brackets must match the top.',
    },
  ];

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (openers.has(char)) {
      stack.push(char);
      steps.push({
        text,
        index: i,
        stack: [...stack],
        action: 'push',
        description: `'${char}' is an opening bracket — push it. It must be closed later.`,
      });
      continue;
    }

    const expected = pairs[char];
    if (!expected) continue;

    if (stack.length === 0 || stack[stack.length - 1] !== expected) {
      steps.push({
        text,
        index: i,
        stack: [...stack],
        action: 'error',
        valid: false,
        description: `'${char}' needs a '${expected}' on top, but the stack has ${stack.length ? `'${stack[stack.length - 1]}'` : 'nothing'}. Invalid.`,
      });
      return steps;
    }

    steps.push({
      text,
      index: i,
      stack: [...stack],
      action: 'check',
      description: `'${char}' matches '${expected}' on top of the stack. Pop it.`,
    });
    stack.pop();
    steps.push({
      text,
      index: i,
      stack: [...stack],
      action: 'pop',
      description: `Popped '${expected}'. The stack is now [${stack.join(', ')}].`,
    });
  }

  const valid = stack.length === 0;
  steps.push({
    text,
    index: text.length,
    stack: [...stack],
    action: valid ? 'done' : 'error',
    valid,
    description: valid
      ? 'Every opening bracket was closed. The string is valid.'
      : `The stack still contains [${stack.join(', ')}], so some brackets were never closed.`,
  });
  return steps;
}

export function gcdSteps(a: number, b: number): GcdStep[] {
  let left = a;
  let right = b;
  const steps: GcdStep[] = [
    {
      a: left,
      b: right,
      description: `Start with gcd(${left}, ${right}).`,
    },
  ];

  while (right !== 0) {
    const quotient = Math.floor(left / right);
    const remainder = left % right;
    steps.push({
      a: left,
      b: right,
      quotient,
      remainder,
      description: `${left} = ${right} × ${quotient} + ${remainder}. The new pair is (${right}, ${remainder}).`,
    });
    left = right;
    right = remainder;
    steps.push({
      a: left,
      b: right,
      done: right === 0,
      description:
        right === 0
          ? `The remainder is 0, so the greatest common divisor is ${left}.`
          : `Now find gcd(${left}, ${right}).`,
    });
  }
  return steps;
}

export const BFS_GRAPH = {
  nodes: ['A', 'B', 'C', 'D', 'E', 'F'],
  edges: [
    ['A', 'B'],
    ['A', 'C'],
    ['B', 'D'],
    ['B', 'E'],
    ['C', 'F'],
    ['E', 'F'],
  ] as [string, string][],
  positions: {
    A: { x: 52, y: 120 },
    B: { x: 150, y: 48 },
    C: { x: 150, y: 192 },
    D: { x: 282, y: 28 },
    E: { x: 282, y: 116 },
    F: { x: 300, y: 196 },
  } as Record<string, { x: number; y: number }>,
};

export const BFS_ADJACENCY: Record<string, string[]> = {
  A: ['B', 'C'],
  B: ['A', 'D', 'E'],
  C: ['A', 'F'],
  D: ['B'],
  E: ['B', 'F'],
  F: ['C', 'E'],
};

export function bfsSteps(start = 'A'): GraphStep[] {
  const visited = new Set<string>([start]);
  const queue: string[] = [start];
  const order: string[] = [];
  const highlightedEdges: [string, string][] = [];
  const steps: GraphStep[] = [
    {
      visited: [start],
      queue: [...queue],
      order: [],
      discovered: [],
      highlightedEdges: [],
      description: `Start at ${start}. Mark it visited and put it in the queue.`,
    },
  ];

  while (queue.length > 0) {
    const node = queue.shift() as string;
    order.push(node);
    const discovered: string[] = [];

    for (const neighbour of BFS_ADJACENCY[node] ?? []) {
      if (!visited.has(neighbour)) {
        visited.add(neighbour);
        queue.push(neighbour);
        discovered.push(neighbour);
        highlightedEdges.push([node, neighbour]);
      }
    }

    steps.push({
      visited: [...visited],
      queue: [...queue],
      current: node,
      order: [...order],
      discovered,
      highlightedEdges: [...highlightedEdges],
      description: discovered.length
        ? `Dequeue ${node}. Discover ${discovered.join(' and ')} — mark them visited and enqueue them.`
        : `Dequeue ${node}. Every neighbour is already visited, so nothing new is added.`,
    });
  }

  steps.push({
    visited: [...visited],
    queue: [],
    order: [...order],
    discovered: [],
    highlightedEdges: [...highlightedEdges],
    description: `Queue empty. BFS order: ${order.join(' → ')}.`,
  });
  return steps;
}
