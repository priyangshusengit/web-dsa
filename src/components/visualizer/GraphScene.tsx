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
              strokeWidth={active ? 3 : 1.5}
              className={`transition-all duration-500 ${
                active ? 'stroke-[#D4FF2B]' : 'stroke-white/15'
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

          let circleClass = 'fill-[#101210]';
          let textClass = 'fill-[#9AA39A]';
          let ringClass = 'stroke-white/20';

          if (isVisited) {
            circleClass = 'fill-[#101210]';
            textClass = 'fill-[#D4FF2B]';
            ringClass = 'stroke-[#65A30D]';
          }
          if (isDiscovered) {
            circleClass = 'fill-amber-400';
            textClass = 'fill-[#060706]';
            ringClass = 'stroke-amber-300';
          }
          if (isCurrent) {
            circleClass = 'fill-[#D4FF2B]';
            textClass = 'fill-[#060706]';
            ringClass = 'stroke-[#E2FF66]';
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
                className={`${textClass} font-mono text-[13px] font-extrabold`}
              >
                {node}
              </text>
              {isQueued && !isVisited && (
                <circle
                  cx={position.x + 14}
                  cy={position.y - 14}
                  r={5}
                  className="fill-amber-400 stroke-[#060706]"
                  strokeWidth={2}
                />
              )}
            </g>
          );
        })}
      </svg>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#687068]">
            Queue (front → back)
          </p>
          <p className="mt-1 min-h-5 font-mono text-xs font-bold text-amber-300">
            {step.queue.length ? step.queue.join(' → ') : 'empty'}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#687068]">
            Visit order
          </p>
          <p className="mt-1 min-h-5 font-mono text-xs font-bold text-[#D4FF2B]">
            {step.order.length ? step.order.join(' → ') : '—'}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 font-mono text-[10px] font-semibold text-[#9AA39A]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#D4FF2B]" /> Current
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-400" /> Discovered now
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#65A30D]" /> Visited
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full border border-white/25 bg-[#101210]" />{' '}
          Not visited
        </span>
      </div>
    </div>
  );
}
