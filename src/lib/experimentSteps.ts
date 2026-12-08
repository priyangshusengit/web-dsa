import type { Algorithm } from '../data/types';
import type { TimelineGanttStep } from './visualizersExtra';

/**
 * Build a simple, reusable execution-trace animation for the lab experiments.
 * The existing Timeline scene renders `lines` when present, so experiments can
 * reuse the same StepPlayer controls without adding a new visualizer system.
 */
export function experimentTimelineSteps(algorithm: Algorithm): TimelineGanttStep[] {
  const raw = algorithm.visualizer.text ?? '';
  const textLines = raw
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+$/, ''))
    .filter((line) => line.length > 0);
  const source = textLines.length > 0 ? textLines : algorithm.steps;
  const steps: TimelineGanttStep[] = [
    {
      tick: 0,
      tasks: [],
      lines: [],
      visibleLine: 0,
      description: `Start ${algorithm.title}. Press Play or Next step to follow the execution one operation at a time.`,
    },
  ];

  source.forEach((line, index) => {
    steps.push({
      tick: index + 1,
      tasks: [],
      lines: source.slice(0, index + 1),
      visibleLine: index,
      description:
        index === source.length - 1
          ? `Final step: ${line}`
          : `Step ${index + 1} of ${source.length}: ${line}`,
    });
  });

  return steps;
}
