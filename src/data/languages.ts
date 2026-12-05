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
  { id: 'searching', name: 'Searching', description: 'Find a needle in a haystack without checking everything.' },
  { id: 'recursion', name: 'Recursion', description: 'Solve a problem by solving a smaller version of itself.' },
  { id: 'data-structures', name: 'Data Structures', description: 'Organise data so the right operation becomes easy.' },
  { id: 'math', name: 'Math', description: 'Classic number algorithms that power modern software.' },
  { id: 'graphs', name: 'Graphs', description: 'Navigate networks of nodes and edges.' },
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
