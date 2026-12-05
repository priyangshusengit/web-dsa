import { useMemo } from 'react';
import type { Algorithm } from '../../data/types';
import {
  bfsSteps,
  binarySearchSteps,
  bubbleSortSteps,
  factorialSteps,
  fibonacciSteps,
  gcdSteps,
  insertionSortSteps,
  linearSearchSteps,
  parenthesesSteps,
  selectionSortSteps,
} from '../../lib/visualizers';
import { BarsScene } from './BarsScene';
import { GraphScene } from './GraphScene';
import { NumbersScene } from './NumbersScene';
import { RecursionScene } from './RecursionScene';
import { SearchScene } from './SearchScene';
import { StackScene } from './StackScene';
import { StepPlayer } from './StepPlayer';

function BarsVisualizer({ algorithm }: { algorithm: Algorithm }) {
  const data = algorithm.visualizer.data ?? [5, 1, 4, 2, 8];
  const steps = useMemo(() => {
    if (algorithm.id === 'selection-sort') return selectionSortSteps(data);
    if (algorithm.id === 'insertion-sort') return insertionSortSteps(data);
    return bubbleSortSteps(data);
  }, [algorithm.id, data]);

  return (
    <StepPlayer
      steps={steps}
      label={`${algorithm.title} animation`}
      render={(step) => <BarsScene step={step} />}
    />
  );
}

function SearchVisualizer({ algorithm }: { algorithm: Algorithm }) {
  const array = algorithm.visualizer.data ?? [];
  const target = algorithm.visualizer.target ?? 0;
  const steps = useMemo(
    () =>
      algorithm.id === 'binary-search'
        ? binarySearchSteps(array, target)
        : linearSearchSteps(array, target),
    [algorithm.id, array, target],
  );

  return (
    <StepPlayer
      steps={steps}
      label={`${algorithm.title} animation`}
      render={(step) => <SearchScene step={step} />}
    />
  );
}

function RecursionVisualizer({ algorithm }: { algorithm: Algorithm }) {
  const n = algorithm.visualizer.n ?? 5;
  const steps = useMemo(
    () => (algorithm.id === 'fibonacci' ? fibonacciSteps(n) : factorialSteps(n)),
    [algorithm.id, n],
  );

  return (
    <StepPlayer
      steps={steps}
      label={`${algorithm.title} call stack animation`}
      render={(step) => <RecursionScene step={step} />}
    />
  );
}

function StackVisualizer({ algorithm }: { algorithm: Algorithm }) {
  const text = algorithm.visualizer.text ?? '{[()]}';
  const steps = useMemo(() => parenthesesSteps(text), [text]);

  return (
    <StepPlayer
      steps={steps}
      label={`${algorithm.title} stack animation`}
      render={(step) => <StackScene step={step} />}
    />
  );
}

function NumbersVisualizer({ algorithm }: { algorithm: Algorithm }) {
  const a = algorithm.visualizer.a ?? 48;
  const b = algorithm.visualizer.b ?? 18;
  const steps = useMemo(() => gcdSteps(a, b), [a, b]);

  return (
    <StepPlayer
      steps={steps}
      label={`${algorithm.title} animation`}
      render={(step) => <NumbersScene step={step} />}
    />
  );
}

function GraphVisualizer({ algorithm }: { algorithm: Algorithm }) {
  const start = algorithm.visualizer.start ?? 'A';
  const steps = useMemo(() => bfsSteps(start), [start]);

  return (
    <StepPlayer
      steps={steps}
      label={`${algorithm.title} graph animation`}
      render={(step) => <GraphScene step={step} />}
    />
  );
}

export function AlgorithmVisualizer({ algorithm }: { algorithm: Algorithm }) {
  switch (algorithm.visualizer.kind) {
    case 'bars':
      return <BarsVisualizer algorithm={algorithm} />;
    case 'search':
      return <SearchVisualizer algorithm={algorithm} />;
    case 'recursion':
      return <RecursionVisualizer algorithm={algorithm} />;
    case 'stack':
      return <StackVisualizer algorithm={algorithm} />;
    case 'numbers':
      return <NumbersVisualizer algorithm={algorithm} />;
    case 'graph':
      return <GraphVisualizer algorithm={algorithm} />;
    default:
      return null;
  }
}
