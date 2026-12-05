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
  | 'searching'
  | 'recursion'
  | 'data-structures'
  | 'math'
  | 'graphs';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type VisualizerKind =
  | 'bars'
  | 'search'
  | 'recursion'
  | 'stack'
  | 'numbers'
  | 'graph';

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
}

export interface Algorithm {
  id: string;
  title: string;
  category: CategoryId;
  difficulty: Difficulty;
  summary: string;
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
}
