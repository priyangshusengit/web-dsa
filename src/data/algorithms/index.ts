import type { Algorithm, QuizQuestion } from '../types';
import { sortingAlgorithms } from './sorting';
import { searchingAlgorithms } from './searching';
import { recursionAlgorithms } from './recursion';
import { dataStructureAlgorithms } from './dataStructures';
import { mathAlgorithms } from './math';
import { graphAlgorithms } from './graphs';
import { priorityBatchPart1 } from './priorityBatch';
import { priorityBatchPart2 } from './priorityBatchMore';
import { comingSoonCatalog } from './comingSoonCatalog';
import { experimentAlgorithms } from './experiments';

const DEFAULT_QUIZ_BY_ID: Record<string, QuizQuestion[]> = {
  'bubble-sort': [
    {
      question: 'Why is the largest unsorted element guaranteed to reach the end after Pass 1?',
      options: ['Adjacent swaps carry the maximum rightward step by step', 'It jumps directly to n-1', 'It sorts in reverse'],
      correctIndex: 0,
      explanation: 'Whenever the maximum meets a smaller neighbour, it swaps one slot right.',
    },
    {
      question: 'What best-case complexity does early-exit Bubble Sort achieve on an already sorted array?',
      options: ['O(1)', 'O(n)', 'O(n²)'],
      correctIndex: 1,
      explanation: 'Zero swaps on pass 1 breaks immediately after n-1 comparisons.',
    },
    {
      question: 'What is Bubble Sort’s space complexity?',
      options: ['O(1)', 'O(log n)', 'O(n)'],
      correctIndex: 0,
      explanation: 'Swaps happen in place without allocating extra arrays.',
    },
  ],
  'selection-sort': [
    {
      question: 'How many swaps does Selection Sort perform per outer pass?',
      options: ['Up to n swaps', 'At most 1 swap', 'n² swaps'],
      correctIndex: 1,
      explanation: 'It scans for the minimum first and swaps once at the end of the pass.',
    },
    {
      question: 'Does Selection Sort finish faster if the input is already sorted?',
      options: ['No, it still scans the unsorted suffix → O(n²)', 'Yes, O(n)', 'Yes, O(log n)'],
      correctIndex: 0,
      explanation: 'It must scan every remaining element to confirm the minimum.',
    },
    {
      question: 'Is standard array Selection Sort stable?',
      options: ['Yes always', 'No, long-distance swaps can reorder equal items', 'Only for odd lengths'],
      correctIndex: 1,
      explanation: 'Swapping an item across equal keys can change relative order.',
    },
  ],
  'insertion-sort': [
    {
      question: 'Why is Insertion Sort fast on nearly sorted data?',
      options: ['Inner while loop stops almost immediately → O(n)', 'It skips comparisons', 'It uses a hash table'],
      correctIndex: 0,
      explanation: 'Most keys are already >= the item to their left.',
    },
    {
      question: 'What real-world sorting card trick matches Insertion Sort?',
      options: ['Throwing cards randomly', 'Inserting each new card into its right spot in your hand', 'Splitting piles in half'],
      correctIndex: 1,
      explanation: 'The left hand stays sorted while each new card shifts into place.',
    },
    {
      question: 'Is Insertion Sort stable?',
      options: ['Yes', 'No', 'Only in Python'],
      correctIndex: 0,
      explanation: 'Strictly shifting items > key keeps equal keys in original order.',
    },
  ],
  'binary-search': [
    {
      question: 'What prerequisite must hold before running Binary Search?',
      options: ['Array is sorted', 'Array has even length', 'All numbers are positive'],
      correctIndex: 0,
      explanation: 'Eliminating half of the search range relies on monotonic sort order.',
    },
    {
      question: 'About how many comparisons does Binary Search need on 1,000,000 items?',
      options: ['500,000', '20', '1,000'],
      correctIndex: 1,
      explanation: '2²⁰ > 1,000,000, so ~20 halving steps suffice.',
    },
    {
      question: 'Why compute mid = low + Math.floor((high - low) / 2)?',
      options: ['Faster division', 'Avoids 32-bit integer overflow in (low + high)', 'Handles negative targets'],
      correctIndex: 1,
      explanation: 'high - low never overflows 32-bit integers.',
    },
  ],
  'linear-search': [
    {
      question: 'When should you prefer Linear Search over Binary Search?',
      options: ['When the array is unsorted or tiny', 'On 10M sorted integers', 'Never'],
      correctIndex: 0,
      explanation: 'Sorting first costs O(n log n), slower than one O(n) pass for a single lookup.',
    },
    {
      question: 'What is the worst-case time complexity of Linear Search?',
      options: ['O(1)', 'O(log n)', 'O(n)'],
      correctIndex: 2,
      explanation: 'If the target is absent or last, every element is checked.',
    },
    {
      question: 'How much extra space does Linear Search use?',
      options: ['O(1)', 'O(n)', 'O(log n)'],
      correctIndex: 0,
      explanation: 'Only a single loop index variable is needed.',
    },
  ],
  factorial: [
    {
      question: 'What stops infinite recursion in factorial(n)?',
      options: ['The base case n <= 1 returning 1', 'Multiplying by 0', 'A queue'],
      correctIndex: 0,
      explanation: 'Without the base case, stack frames keep pushing until StackOverflow.',
    },
    {
      question: 'How deep does the call stack grow for factorial(5)?',
      options: ['1 frame', '5 frames', '25 frames'],
      correctIndex: 1,
      explanation: 'Calls stack linearly from 5 down to 1.',
    },
    {
      question: 'What is factorial(0) defined as?',
      options: ['0', '1', 'Undefined'],
      correctIndex: 1,
      explanation: '0! = 1 by convention (empty product).',
    },
  ],
  fibonacci: [
    {
      question: 'Why is naive recursive fib(n) slow (O(2^n))?',
      options: ['It creates a deep binary tree recalculating the same subproblems repeatedly', 'Loop overhead', 'Arrays are slow'],
      correctIndex: 0,
      explanation: 'fib(3) and fib(2) get recomputed exponentially many times.',
    },
    {
      question: 'What happens when we add memoization to Fibonacci?',
      options: ['Duplicate branches collapse → O(n) time', 'It becomes O(n²)', 'Space drops to O(0)'],
      correctIndex: 0,
      explanation: 'Each subproblem fib(0..n) is computed once and cached.',
    },
    {
      question: 'What are the base cases of Fibonacci?',
      options: ['fib(0)=0, fib(1)=1', 'fib(0)=1, fib(1)=2', 'fib(1)=0'],
      correctIndex: 0,
      explanation: 'Every later term sums the previous two values.',
    },
  ],
  'valid-parentheses': [
    {
      question: 'Why does matching brackets need a Stack instead of a simple counter?',
      options: ['A counter misses nesting mismatches like "([)]"', 'Stacks are faster than integers', 'Counters fail on spaces'],
      correctIndex: 0,
      explanation: 'LIFO ensures the most recently opened bracket closes first.',
    },
    {
      question: 'At the end of scanning "{[]}", what must be true for a valid string?',
      options: ['Stack is empty', 'Stack holds 1 item', 'Stack has odd length'],
      correctIndex: 0,
      explanation: 'Every opening bracket must have been popped by a matching closer.',
    },
    {
      question: 'What is the time complexity of checking n brackets?',
      options: ['O(n)', 'O(n²)', 'O(log n)'],
      correctIndex: 0,
      explanation: 'Each character is pushed or popped at most once.',
    },
  ],
  'euclidean-gcd': [
    {
      question: 'Which identity makes Euclid’s algorithm fast?',
      options: ['gcd(a, b) = gcd(b, a % b)', 'gcd(a, b) = a × b', 'gcd(a, b) = a - 1'],
      correctIndex: 0,
      explanation: 'Modulo shrinks numbers exponentially each step.',
    },
    {
      question: 'When does gcd(a, b) stop and return a?',
      options: ['When b reaches 0', 'When a equals 1', 'After n steps'],
      correctIndex: 0,
      explanation: 'gcd(a, 0) = a.',
    },
    {
      question: 'What is Euclid’s worst-case time complexity?',
      options: ['O(log(min(a, b)))', 'O(a + b)', 'O(a × b)'],
      correctIndex: 0,
      explanation: 'Consecutive Fibonacci numbers are the worst case, still only logarithmic.',
    },
  ],
  'breadth-first-search': [
    {
      question: 'Which structure powers BFS traversal order?',
      options: ['FIFO Queue', 'LIFO Stack', 'Max Heap'],
      correctIndex: 0,
      explanation: 'Queueing neighbours processes vertices layer by layer.',
    },
    {
      question: 'What is BFS time complexity on V vertices and E edges?',
      options: ['O(V + E)', 'O(V × E)', 'O(V²)'],
      correctIndex: 0,
      explanation: 'Every vertex and edge is inspected a constant number of times.',
    },
    {
      question: 'Why must BFS maintain a visited set?',
      options: ['To avoid looping endlessly on graph cycles', 'To sort vertex names', 'To shrink queues to size 1'],
      correctIndex: 0,
      explanation: 'Graphs with cycles would re-enqueue visited vertices without it.',
    },
  ],
};

function enrichReady(lesson: Algorithm): Algorithm {
  return {
    ...lesson,
    slug: lesson.slug ?? lesson.id,
    status: lesson.status ?? 'ready',
    hook: lesson.hook ?? lesson.summary,
    realWorldUse: lesson.realWorldUse ?? lesson.useCases[0] ?? 'Core computer science building block.',
    compareLabel: lesson.id === 'fibonacci' ? 'Compare Naive vs Memoized' : lesson.compareLabel,
    quiz: lesson.quiz ?? DEFAULT_QUIZ_BY_ID[lesson.id],
  };
}

const RAW_READY: Algorithm[] = [
  ...sortingAlgorithms,
  ...searchingAlgorithms,
  ...recursionAlgorithms,
  ...dataStructureAlgorithms,
  ...mathAlgorithms,
  ...graphAlgorithms,
  ...priorityBatchPart1,
  ...priorityBatchPart2,
].map(enrichReady);

const READY_IDS = new Set(RAW_READY.map((item) => item.id));
const DEDUPED_COMING_SOON = comingSoonCatalog.filter((item) => !READY_IDS.has(item.id));

export const READY_ALGORITHMS: Algorithm[] = RAW_READY;

export const EXPERIMENT_ALGORITHMS: Algorithm[] = experimentAlgorithms;

export const ALGORITHMS: Algorithm[] = [...RAW_READY, ...DEDUPED_COMING_SOON, ...EXPERIMENT_ALGORITHMS];

export const algorithmById = new Map<string, Algorithm>(
  ALGORITHMS.map((algorithm) => [algorithm.id, algorithm]),
);

export const FEATURED_ALGORITHMS = [
  algorithmById.get('bubble-sort'),
  algorithmById.get('binary-search'),
  algorithmById.get('valid-parentheses'),
].filter((algorithm): algorithm is Algorithm => Boolean(algorithm));
