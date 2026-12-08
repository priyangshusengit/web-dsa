import type { Category, Language, LanguageId } from './types';

export const LANGUAGES: Language[] = [
  { id: 'python', name: 'Python', short: 'Py', color: '#3776AB', extension: '.py', status: 'core' },
  { id: 'javascript', name: 'JavaScript', short: 'JS', color: '#F7DF1E', extension: '.js', status: 'core' },
  { id: 'typescript', name: 'TypeScript', short: 'TS', color: '#3178C6', extension: '.ts', status: 'core' },
  { id: 'java', name: 'Java', short: 'Jv', color: '#ED8B00', extension: '.java', status: 'core' },
  { id: 'c', name: 'C', short: 'C', color: '#A8B9CC', extension: '.c', status: 'core' },
  { id: 'cpp', name: 'C++', short: 'C++', color: '#00599C', extension: '.cpp', status: 'core' },
  { id: 'go', name: 'Go', short: 'Go', color: '#00ADD8', extension: '.go', status: 'core' },
  { id: 'csharp', name: 'C#', short: 'C#', color: '#512BD4', extension: '.cs', status: 'coming-soon' },
  { id: 'rust', name: 'Rust', short: 'Rs', color: '#DEA584', extension: '.rs', status: 'coming-soon' },
  { id: 'php', name: 'PHP', short: 'PHP', color: '#777BB4', extension: '.php', status: 'coming-soon' },
  { id: 'ruby', name: 'Ruby', short: 'Rb', color: '#CC342D', extension: '.rb', status: 'coming-soon' },
  { id: 'swift', name: 'Swift', short: 'Sw', color: '#F05138', extension: '.swift', status: 'coming-soon' },
  { id: 'kotlin', name: 'Kotlin', short: 'Kt', color: '#7F52FF', extension: '.kt', status: 'coming-soon' },
  { id: 'dart', name: 'Dart', short: 'Da', color: '#0175C2', extension: '.dart', status: 'coming-soon' },
  { id: 'scala', name: 'Scala', short: 'Sc', color: '#DC322F', extension: '.scala', status: 'coming-soon' },
  { id: 'perl', name: 'Perl', short: 'Pl', color: '#39457E', extension: '.pl', status: 'coming-soon' },
  { id: 'r', name: 'R', short: 'R', color: '#276DC3', extension: '.R', status: 'coming-soon' },
  { id: 'matlab', name: 'MATLAB', short: 'Ml', color: '#0076A8', extension: '.m', status: 'coming-soon' },
  { id: 'sql', name: 'SQL', short: 'SQL', color: '#4479A1', extension: '.sql', status: 'coming-soon' },
  { id: 'haskell', name: 'Haskell', short: 'Hs', color: '#5D4F85', extension: '.hs', status: 'coming-soon' },
];

export const CATEGORIES: Category[] = [
  { id: 'sorting', name: 'Sorting', description: 'Put things in order, one comparison at a time.' },
  { id: 'array-techniques', name: 'Array Techniques', description: 'Pointers, windows, and linear passes over arrays.' },
  { id: 'searching', name: 'Searching', description: 'Find a needle in a haystack without checking everything.' },
  { id: 'recursion', name: 'Recursion & Backtracking', description: 'Solve a problem by exploring smaller subproblems cleanly.' },
  { id: 'data-structures', name: 'Data Structures', description: 'Organise data so the right operation becomes fast.' },
  { id: 'linked-lists', name: 'Linked List Problems', description: 'Rewire pointers carefully in linear node chains.' },
  { id: 'trees', name: 'Trees', description: 'Hierarchical branching structures and traversals.' },
  { id: 'graphs', name: 'Graphs', description: 'Navigate networks of nodes, edges, and shortest paths.' },
  { id: 'strings', name: 'Strings', description: 'Pattern matching, sliding windows, and bracket rules.' },
  { id: 'dynamic-programming', name: 'Dynamic Programming', description: 'Cache overlapping subproblems in tables.' },
  { id: 'greedy', name: 'Greedy', description: 'Make the locally optimal step at every decision point.' },
  { id: 'math', name: 'Math', description: 'Classic number algorithms that power modern software.' },
  { id: 'bit-manipulation', name: 'Bit Manipulation', description: 'Operate directly on binary bits and masks.' },
  { id: 'beginner-fundamentals', name: 'Beginner Fundamentals', description: 'Variables, loops, branches, and functions from scratch.' },
  { id: 'core-concepts', name: 'Core Concepts', description: 'Memory models, references, closures, and async execution.' },
  { id: 'big-o', name: 'Big-O', description: 'Watch how time complexity scales side by side.' },
  { id: 'systems', name: 'Systems', description: 'Caches, rate limiters, schedulers, and load balancers.' },
  { id: 'fun-shareable', name: 'Fun & Shareable', description: 'Fractals, cellular automata, mazes, and game AI.' },
  { id: 'experiments', name: 'Experiments', description: 'University WBUT (ES-CS-291) lab experiments with complete C solutions.' },
];

export const languageById = new Map<LanguageId, Language>(
  LANGUAGES.map((language) => [language.id, language]),
);

export const categoryById = new Map(CATEGORIES.map((category) => [category.id, category]));

export function getLanguage(id: LanguageId): Language {
  const language = languageById.get(id);
  if (!language) throw new Error(`Unknown language: ${id}`);
  return language;
}
