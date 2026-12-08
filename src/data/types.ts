export type LanguageId =
  | 'python'
  | 'javascript'
  | 'typescript'
  | 'java'
  | 'c'
  | 'cpp'
  | 'csharp'
  | 'go'
  | 'rust'
  | 'php'
  | 'ruby'
  | 'swift'
  | 'kotlin'
  | 'dart'
  | 'scala'
  | 'perl'
  | 'r'
  | 'matlab'
  | 'sql'
  | 'haskell';

export type CategoryId =
  | 'sorting'
  | 'array-techniques'
  | 'searching'
  | 'recursion'
  | 'data-structures'
  | 'linked-lists'
  | 'trees'
  | 'graphs'
  | 'strings'
  | 'dynamic-programming'
  | 'greedy'
  | 'math'
  | 'bit-manipulation'
  | 'beginner-fundamentals'
  | 'core-concepts'
  | 'big-o'
  | 'systems'
  | 'fun-shareable'
  | 'experiments';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type LessonStatus = 'ready' | 'coming-soon';

export type VisualizerKind =
  | 'bars'
  | 'search'
  | 'recursion'
  | 'stack'
  | 'numbers'
  | 'graph'
  | 'linked-list'
  | 'grid'
  | 'dp-table'
  | 'hash-table'
  | 'bit-rows'
  | 'memory-boxes'
  | 'timeline'
  | 'race';

export interface Language {
  id: LanguageId;
  name: string;
  short: string;
  /** Hex colour used for the language badge. */
  color: string;
  /** Typical file extension shown in the code panel. */
  extension: string;
  /** Official roadmap status. Full implementations are added over time. */
  status: 'core' | 'coming-soon';
}

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
}

export interface CodeNote {
  /** 1-based line number in the implementation. */
  line: number;
  text: string;
}

export interface Implementation {
  code: string;
  /** Optional line-by-line annotations shown beside the code. */
  notes?: CodeNote[];
}

export interface Complexity {
  best: string;
  average: string;
  worst: string;
  space: string;
  note: string;
}

export interface WalkthroughItem {
  title: string;
  detail: string;
}

export interface QuizQuestion {
  question: string;
  options: [string, string, string] | string[];
  correctIndex: number;
  explanation: string;
}

export interface VisualizerConfig {
  kind: VisualizerKind;
  /** Input data for the visualiser. Its shape depends on `kind`. */
  data?: number[];
  target?: number;
  text?: string;
  n?: number;
  a?: number;
  b?: number;
  start?: string;
  mode?: string;
  rows?: number;
  cols?: number;
}

export interface Algorithm {
  id: string;
  slug?: string;
  title: string;
  category: CategoryId;
  difficulty: Difficulty;
  /** Course outcome tag for university lab experiments (for example "CO1"). */
  coTag?: string;
  /** Exact stdin used by the sample run. */
  sampleInput?: string;
  /** Exact stdout produced by the sample run. */
  expectedOutput?: string;
  status?: LessonStatus;
  hook?: string;
  summary: string;
  realWorldUse?: string;
  analogy: string;
  howItWorks: string;
  steps: string[];
  complexity: Complexity;
  useCases: string[];
  walkthrough: WalkthroughItem[];
  pseudocode: string;
  visualizer: VisualizerConfig;
  implementations: Partial<Record<LanguageId, Implementation>>;
  tags: string[];
  commonMistakes?: string[];
  proTips?: string[];
  quiz?: QuizQuestion[];
  compareLabel?: string;
}
