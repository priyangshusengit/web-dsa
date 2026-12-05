import { BFS_GRAPH, type GraphStep } from '../../lib/visualizers';

export function GraphScene({ step }: { step: GraphStep }) {
  return (
    <div>
      <svg
        viewBox="0 0 360 240"
        className="mx-auto h-auto w-full max-w-md"
        role="img"
        aria-label={`Graph traversal. Visited nodes: ${step.visited.join(', ')}`}
      >
        {BFS_GRAPH.edges.map(([from, to]) => {
          const start = BFS_GRAPH.positions[from];
          const end = BFS_GRAPH.positions[to];
          const active = step.highlightedEdges.some(
            ([a, b]) => (a === from && b === to) || (a === to && b === from),
          );
          return (
            <line
              key={`${from}-${to}`}
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              strokeWidth={active ? 3.5 : 1.5}
              className={`transition-all duration-500 ${
                active ? 'stroke-indigo-500 dark:stroke-indigo-400' : 'stroke-slate-300 dark:stroke-slate-700'
              }`}
            />
          );
        })}

        {BFS_GRAPH.nodes.map((node) => {
          const position = BFS_GRAPH.positions[node];
          const isCurrent = step.current === node;
          const isDiscovered = step.discovered.includes(node);
          const isVisited = step.visited.includes(node);
          const isQueued = step.queue.includes(node);

          let circleClass = 'fill-white dark:fill-slate-800';
          let textClass = 'fill-slate-500 dark:fill-slate-400';
          let ringClass = 'stroke-slate-300 dark:stroke-slate-600';

          if (isVisited) {
            circleClass = 'fill-emerald-500';
            textClass = 'fill-white';
            ringClass = 'stroke-emerald-500';
          }
          if (isDiscovered) {
            circleClass = 'fill-amber-400';
            textClass = 'fill-amber-950';
            ringClass = 'stroke-amber-400';
          }
          if (isCurrent) {
            circleClass = 'fill-violet-500';
            textClass = 'fill-white';
            ringClass = 'stroke-violet-500';
          }

          return (
            <g key={node} className="transition-all duration-500">
              <circle
                cx={position.x}
                cy={position.y}
                r={isCurrent ? 21 : 18}
                strokeWidth={2}
                className={`${circleClass} ${ringClass} transition-all duration-500`}
              />
              <text
                x={position.x}
                y={position.y + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                className={`${textClass} font-sans text-[13px] font-extrabold`}
              >
                {node}
              </text>
              {isQueued && !isVisited && (
                <circle
                  cx={position.x + 14}
                  cy={position.y - 14}
                  r={5}
                  className="fill-amber-400 stroke-white dark:stroke-slate-900"
                  strokeWidth={2}
                />
              )}
            </g>
          );
        })}
      </svg>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-white/5">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
            Queue (front → back)
          </p>
          <p className="mt-1 min-h-5 font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
            {step.queue.length ? step.queue.join(' → ') : 'empty'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-white/5">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
            Visit order
          </p>
          <p className="mt-1 min-h-5 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
            {step.order.length ? step.order.join(' → ') : '—'}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-violet-500" /> Current
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-400" /> Discovered now
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> Visited
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800" />{" "}
          Not visited
        </span>
      </div>
    </div>
  );
}
