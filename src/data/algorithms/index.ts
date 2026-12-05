import type { Algorithm } from '../types';
import { sortingAlgorithms } from './sorting';
import { searchingAlgorithms } from './searching';
import { recursionAlgorithms } from './recursion';
import { dataStructureAlgorithms } from './dataStructures';
import { mathAlgorithms } from './math';
import { graphAlgorithms } from './graphs';

export const ALGORITHMS: Algorithm[] = [
  ...sortingAlgorithms,
  ...searchingAlgorithms,
  ...recursionAlgorithms,
  ...dataStructureAlgorithms,
  ...mathAlgorithms,
  ...graphAlgorithms,
];

export const algorithmById = new Map<string, Algorithm>(
  ALGORITHMS.map((algorithm) => [algorithm.id, algorithm]),
);

export const FEATURED_ALGORITHMS = [
  algorithmById.get('bubble-sort'),
  algorithmById.get('binary-search'),
  algorithmById.get('valid-parentheses'),
].filter((algorithm): algorithm is Algorithm => Boolean(algorithm));
