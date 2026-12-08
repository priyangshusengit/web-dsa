import { useMemo } from 'react';
import type { Algorithm } from '../../data/types';
import { experimentTimelineSteps } from '../../lib/experimentSteps';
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
import {
  bigORaceSteps,
  bitRowSteps,
  dpTableSteps,
  floydCycleSteps,
  gridSearchSteps,
  hashBucketSteps,
  linearBufferSteps,
  mergeSortSteps,
  passByValueRefSteps,
  quickSortSteps,
  sieveSteps,
  slidingWindowSteps,
  sortingRaceSteps,
  timelineGanttSteps,
  twoPointersSteps,
} from '../../lib/visualizersExtra';
import { BarsScene } from './BarsScene';
import {
  ArrayPointersScene,
  BitRowsScene,
  DpTableScene,
  GridScene,
  HashBucketsScene,
  LinearQueueScene,
  LinkedListScene,
  MemoryBoxesScene,
  RaceComparisonScene,
  SieveScene,
  TimelineGanttScene,
} from './ExtraScenes';
import { GraphScene } from './GraphScene';
import { NumbersScene } from './NumbersScene';
import { RecursionScene } from './RecursionScene';
import { SearchScene } from './SearchScene';
import { StackScene } from './StackScene';
import { StepPlayer } from './StepPlayer';

export interface VisualizerOverrides {
  data?: number[];
  target?: number;
  n?: number;
  text?: string;
  initialStep?: number;
  compareMode?: boolean;
  onStepChange?: (index: number) => void;
  enableKeyboardShortcuts?: boolean;
}

export function AlgorithmVisualizer({
  algorithm,
  overrides = {},
}: {
  algorithm: Algorithm;
  overrides?: VisualizerOverrides;
}) {
  const data = overrides.data ?? algorithm.visualizer.data ?? [5, 1, 4, 2, 8];
  const target = overrides.target ?? algorithm.visualizer.target ?? 11;
  const n = overrides.n ?? algorithm.visualizer.n ?? 5;
  const text = overrides.text ?? algorithm.visualizer.text ?? '{[()]}';
  const a = algorithm.visualizer.a ?? 48;
  const b = algorithm.visualizer.b ?? 18;
  const start = algorithm.visualizer.start ?? 'A';
  const commonProps = {
    initialStep: overrides.initialStep,
    enableKeyboardShortcuts: overrides.enableKeyboardShortcuts,
    onStepChange: overrides.onStepChange ? (idx: number) => overrides.onStepChange?.(idx) : undefined,
  };

  const kind = algorithm.visualizer.kind;

  const sortSteps = useMemo(() => {
    if (kind !== 'bars') return [];
    if (algorithm.id === 'selection-sort' || algorithm.id === 'exp-9-selection-sort') {
      return selectionSortSteps(data);
    }
    if (algorithm.id === 'insertion-sort' || algorithm.id === 'exp-9-insertion-sort') {
      return insertionSortSteps(data);
    }
    if (algorithm.id === 'merge-sort') return mergeSortSteps(data);
    if (algorithm.id === 'quick-sort') return quickSortSteps(data);
    return bubbleSortSteps(data);
  }, [kind, algorithm.id, data]);

  const searchOrPointerSteps = useMemo(() => {
    if (kind !== 'search') return null;
    if (algorithm.id === 'two-pointers') return { type: 'pointers' as const, steps: twoPointersSteps(data, target) };
    if (algorithm.id === 'sliding-window') return { type: 'pointers' as const, steps: slidingWindowSteps(data, 3) };
    return {
      type: 'search' as const,
      steps: algorithm.id === 'binary-search' ? binarySearchSteps(data, target) : linearSearchSteps(data, target),
    };
  }, [kind, algorithm.id, data, target]);

  const recursionSteps = useMemo(() => {
    if (kind !== 'recursion') return [];
    return algorithm.id === 'fibonacci' ? fibonacciSteps(n) : factorialSteps(n);
  }, [kind, algorithm.id, n]);

  const stackSteps = useMemo(() => {
    if (kind !== 'stack') return null;
    if (algorithm.id === 'stack') return { type: 'linear' as const, steps: linearBufferSteps('stack', data) };
    if (algorithm.id === 'queue') return { type: 'linear' as const, steps: linearBufferSteps('queue', data) };
    return { type: 'parens' as const, steps: parenthesesSteps(text) };
  }, [kind, algorithm.id, data, text]);

  const numberSteps = useMemo(() => {
    if (kind !== 'numbers') return null;
    if (algorithm.id === 'sieve-of-eratosthenes' || algorithm.id === 'exp-7-prime-series-function') {
      return { type: 'sieve' as const, steps: sieveSteps(n > 10 ? n : 30) };
    }
    return { type: 'gcd' as const, steps: gcdSteps(a, b) };
  }, [kind, algorithm.id, n, a, b]);

  const graphSteps = useMemo(() => (kind === 'graph' ? bfsSteps(start) : []), [kind, start]);
  const gridSteps = useMemo(
    () => (kind === 'grid' ? gridSearchSteps(algorithm.id === 'dfs-grid' ? 'dfs' : 'bfs') : []),
    [kind, algorithm.id],
  );
  const linkedSteps = useMemo(() => (kind === 'linked-list' ? floydCycleSteps(data.length >= 4 ? data : undefined) : []), [kind, data]);
  const dpSteps = useMemo(() => (kind === 'dp-table' ? dpTableSteps(n) : []), [kind, n]);
  const hashSteps = useMemo(() => (kind === 'hash-table' ? hashBucketSteps() : []), [kind]);
  const bitSteps = useMemo(() => (kind === 'bit-rows' ? bitRowSteps(a, b) : []), [kind, a, b]);
  const memorySteps = useMemo(() => (kind === 'memory-boxes' ? passByValueRefSteps() : []), [kind]);
  const timelineSteps = useMemo(
    () =>
      kind === 'timeline'
        ? algorithm.category === 'experiments'
          ? experimentTimelineSteps(algorithm)
          : timelineGanttSteps()
        : [],
    [kind, algorithm],
  );
  const raceSteps = useMemo(() => {
    if (kind !== 'race') return [];
    return algorithm.id === 'sorting-race' ? sortingRaceSteps(data) : bigORaceSteps(n > 6 ? n : 32);
  }, [kind, algorithm.id, data, n]);

  if (kind === 'bars') {
    return (
      <StepPlayer
        steps={sortSteps}
        label={`${algorithm.title} animation`}
        render={(step) => <BarsScene step={step} />}
        {...commonProps}
      />
    );
  }

  if (kind === 'search' && searchOrPointerSteps) {
    if (searchOrPointerSteps.type === 'pointers') {
      return (
        <StepPlayer
          steps={searchOrPointerSteps.steps}
          label={`${algorithm.title} animation`}
          render={(step) => <ArrayPointersScene step={step} />}
          {...commonProps}
        />
      );
    }
    return (
      <StepPlayer
        steps={searchOrPointerSteps.steps}
        label={`${algorithm.title} animation`}
        render={(step) => <SearchScene step={step} />}
        {...commonProps}
      />
    );
  }

  if (kind === 'recursion') {
    if (overrides.compareMode && algorithm.id === 'fibonacci') {
      const memoSteps = dpTableSteps(n);
      return (
        <div className="divide-y divide-white/[0.08]">
          <div>
            <p className="px-5 pt-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
              Naive Recursion Tree
            </p>
            <StepPlayer
              steps={recursionSteps}
              label={`${algorithm.title} naive call stack`}
              render={(step) => <RecursionScene step={step} />}
              {...commonProps}
            />
          </div>
          <div>
            <p className="px-5 pt-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#D4FF2B]">
              Memoized / DP Cache (Collapsed)
            </p>
            <StepPlayer
              steps={memoSteps}
              label={`${algorithm.title} memoized DP table`}
              render={(step) => <DpTableScene step={step} />}
            />
          </div>
        </div>
      );
    }
    return (
      <StepPlayer
        steps={recursionSteps}
        label={`${algorithm.title} call stack animation`}
        render={(step) => <RecursionScene step={step} />}
        {...commonProps}
      />
    );
  }

  if (kind === 'stack' && stackSteps) {
    if (stackSteps.type === 'linear') {
      return (
        <StepPlayer
          steps={stackSteps.steps}
          label={`${algorithm.title} animation`}
          render={(step) => <LinearQueueScene step={step} />}
          {...commonProps}
        />
      );
    }
    return (
      <StepPlayer
        steps={stackSteps.steps}
        label={`${algorithm.title} stack animation`}
        render={(step) => <StackScene step={step} />}
        {...commonProps}
      />
    );
  }

  if (kind === 'numbers' && numberSteps) {
    if (numberSteps.type === 'sieve') {
      return (
        <StepPlayer
          steps={numberSteps.steps}
          label={`${algorithm.title} sieve animation`}
          render={(step) => <SieveScene step={step} />}
          {...commonProps}
        />
      );
    }
    return (
      <StepPlayer
        steps={numberSteps.steps}
        label={`${algorithm.title} animation`}
        render={(step) => <NumbersScene step={step} />}
        {...commonProps}
      />
    );
  }

  if (kind === 'grid') {
    if (overrides.compareMode) {
      const dfsSteps = gridSearchSteps('dfs');
      const bfsGrid = gridSearchSteps('bfs');
      return (
        <div className="divide-y divide-white/[0.08]">
          <div>
            <p className="px-5 pt-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#D4FF2B]">
              BFS (Shortest Path Guarantee)
            </p>
            <StepPlayer steps={bfsGrid} label="Grid BFS" render={(s) => <GridScene step={s} />} {...commonProps} />
          </div>
          <div>
            <p className="px-5 pt-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
              DFS (Depth First Branching)
            </p>
            <StepPlayer steps={dfsSteps} label="Grid DFS" render={(s) => <GridScene step={s} />} />
          </div>
        </div>
      );
    }
    return (
      <StepPlayer
        steps={gridSteps}
        label={`${algorithm.title} grid animation`}
        render={(step) => <GridScene step={step} />}
        {...commonProps}
      />
    );
  }

  if (kind === 'linked-list') {
    return (
      <StepPlayer
        steps={linkedSteps}
        label={`${algorithm.title} linked list animation`}
        render={(step) => <LinkedListScene step={step} />}
        {...commonProps}
      />
    );
  }

  if (kind === 'dp-table') {
    return (
      <StepPlayer
        steps={dpSteps}
        label={`${algorithm.title} DP table animation`}
        render={(step) => <DpTableScene step={step} />}
        {...commonProps}
      />
    );
  }

  if (kind === 'hash-table') {
    return (
      <StepPlayer
        steps={hashSteps}
        label={`${algorithm.title} hash table animation`}
        render={(step) => <HashBucketsScene step={step} />}
        {...commonProps}
      />
    );
  }

  if (kind === 'bit-rows') {
    return (
      <StepPlayer
        steps={bitSteps}
        label={`${algorithm.title} bit animation`}
        render={(step) => <BitRowsScene step={step} />}
        {...commonProps}
      />
    );
  }

  if (kind === 'memory-boxes') {
    return (
      <StepPlayer
        steps={memorySteps}
        label={`${algorithm.title} memory animation`}
        render={(step) => <MemoryBoxesScene step={step} />}
        {...commonProps}
      />
    );
  }

  if (kind === 'timeline') {
    return (
      <StepPlayer
        steps={timelineSteps}
        label={`${algorithm.title} timeline animation`}
        render={(step) => <TimelineGanttScene step={step} />}
        {...commonProps}
      />
    );
  }

  if (kind === 'race') {
    return (
      <StepPlayer
        steps={raceSteps}
        label={`${algorithm.title} comparison race`}
        render={(step) => <RaceComparisonScene step={step} />}
        {...commonProps}
      />
    );
  }

  return (
    <StepPlayer
      steps={graphSteps}
      label={`${algorithm.title} graph animation`}
      render={(step) => <GraphScene step={step} />}
      {...commonProps}
    />
  );
}
