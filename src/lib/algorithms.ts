import { ALGORITHMS, algorithmById } from '../data/algorithms';
import { categoryById, LANGUAGES } from '../data/languages';
import type { Algorithm, CategoryId, Difficulty, Language, LanguageId } from '../data/types';

export function getAlgorithm(id: string): Algorithm | undefined {
  return algorithmById.get(id);
}

export function supportedLanguages(algorithm: Algorithm): Language[] {
  return LANGUAGES.filter((language) => Boolean(algorithm.implementations[language.id]));
}

export function hasImplementation(algorithm: Algorithm, language: LanguageId): boolean {
  return Boolean(algorithm.implementations[language]);
}

export interface AlgorithmFilters {
  query?: string;
  category?: CategoryId | 'all';
  difficulty?: Difficulty | 'all';
  language?: LanguageId | 'all';
}

export function filterAlgorithms(
  algorithms: Algorithm[],
  filters: AlgorithmFilters,
): Algorithm[] {
  const query = filters.query?.trim().toLowerCase() ?? '';
  return algorithms.filter((algorithm) => {
    if (filters.category && filters.category !== 'all' && algorithm.category !== filters.category) {
      return false;
    }
    if (
      filters.difficulty &&
      filters.difficulty !== 'all' &&
      algorithm.difficulty !== filters.difficulty
    ) {
      return false;
    }
    if (
      filters.language &&
      filters.language !== 'all' &&
      !algorithm.implementations[filters.language]
    ) {
      return false;
    }
    if (!query) return true;
    const category = categoryById.get(algorithm.category)?.name ?? '';
    const haystack = [
      algorithm.title,
      algorithm.summary,
      algorithm.difficulty,
      category,
      ...algorithm.tags,
    ]
      .join(' ')
      .toLowerCase();
    return query.split(/\s+/).every((word) => haystack.includes(word));
  });
}

export function relatedAlgorithms(algorithm: Algorithm, limit = 3): Algorithm[] {
  const sameCategory = ALGORITHMS.filter(
    (candidate) => candidate.id !== algorithm.id && candidate.category === algorithm.category,
  );
  const rest = ALGORITHMS.filter(
    (candidate) => candidate.id !== algorithm.id && candidate.category !== algorithm.category,
  );
  const sharedTag = rest.filter((candidate) =>
    candidate.tags.some((tag) => algorithm.tags.includes(tag)),
  );
  const others = rest.filter((candidate) => !sharedTag.includes(candidate));
  return [...sameCategory, ...sharedTag, ...others].slice(0, limit);
}

export function categoryCount(categoryId: CategoryId): number {
  return ALGORITHMS.filter((algorithm) => algorithm.category === categoryId).length;
}
