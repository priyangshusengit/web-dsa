import {
  ArrowDownUp,
  Binary,
  BookOpen,
  Boxes,
  Clock,
  Cpu,
  FlaskConical,
  Flame,
  Gauge,
  GitBranch,
  Layers,
  Link2,
  ListChecks,
  Network,
  RefreshCw,
  Search,
  Server,
  Sigma,
  Type,
  type LucideIcon,
} from 'lucide-react';
import type { CategoryId } from '../data/types';

export interface CategoryStyle {
  icon: LucideIcon;
  label: string;
  text: string;
  chip: string;
  dot: string;
  glow: string;
}

export const CATEGORY_STYLES: Record<CategoryId, CategoryStyle> = {
  sorting: {
    icon: ArrowDownUp,
    label: 'Sorting',
    text: 'text-[#D4FF2B]',
    chip: 'bg-[#D4FF2B]/12 text-[#D4FF2B] ring-[#D4FF2B]/30',
    dot: 'bg-[#D4FF2B]',
    glow: 'from-[#D4FF2B]/15 to-[#65A30D]/5',
  },
  'array-techniques': {
    icon: ListChecks,
    label: 'Arrays',
    text: 'text-lime-300',
    chip: 'bg-lime-400/10 text-lime-300 ring-lime-400/25',
    dot: 'bg-lime-400',
    glow: 'from-lime-400/15 to-[#1A3310]/10',
  },
  searching: {
    icon: Search,
    label: 'Searching',
    text: 'text-emerald-300',
    chip: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/25',
    dot: 'bg-emerald-400',
    glow: 'from-emerald-400/15 to-[#1A3310]/10',
  },
  recursion: {
    icon: RefreshCw,
    label: 'Recursion',
    text: 'text-amber-300',
    chip: 'bg-amber-400/10 text-amber-300 ring-amber-400/25',
    dot: 'bg-amber-400',
    glow: 'from-amber-400/15 to-[#1A3310]/10',
  },
  'data-structures': {
    icon: Boxes,
    label: 'Data Structures',
    text: 'text-teal-300',
    chip: 'bg-teal-400/10 text-teal-300 ring-teal-400/25',
    dot: 'bg-teal-400',
    glow: 'from-teal-400/15 to-[#1A3310]/10',
  },
  'linked-lists': {
    icon: Link2,
    label: 'Linked Lists',
    text: 'text-cyan-300',
    chip: 'bg-cyan-400/10 text-cyan-300 ring-cyan-400/25',
    dot: 'bg-cyan-400',
    glow: 'from-cyan-400/15 to-[#1A3310]/10',
  },
  trees: {
    icon: GitBranch,
    label: 'Trees',
    text: 'text-emerald-300',
    chip: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/25',
    dot: 'bg-emerald-400',
    glow: 'from-emerald-400/15 to-[#1A3310]/10',
  },
  graphs: {
    icon: Network,
    label: 'Graphs',
    text: 'text-sky-300',
    chip: 'bg-sky-400/10 text-sky-300 ring-sky-400/25',
    dot: 'bg-sky-400',
    glow: 'from-sky-400/15 to-[#1A3310]/10',
  },
  strings: {
    icon: Type,
    label: 'Strings',
    text: 'text-indigo-300',
    chip: 'bg-indigo-400/10 text-indigo-300 ring-indigo-400/25',
    dot: 'bg-indigo-400',
    glow: 'from-indigo-400/15 to-[#1A3310]/10',
  },
  'dynamic-programming': {
    icon: Layers,
    label: 'Dynamic Prog.',
    text: 'text-fuchsia-300',
    chip: 'bg-fuchsia-400/10 text-fuchsia-300 ring-fuchsia-400/25',
    dot: 'bg-fuchsia-400',
    glow: 'from-fuchsia-400/15 to-[#1A3310]/10',
  },
  greedy: {
    icon: Flame,
    label: 'Greedy',
    text: 'text-orange-300',
    chip: 'bg-orange-400/10 text-orange-300 ring-orange-400/25',
    dot: 'bg-orange-400',
    glow: 'from-orange-400/15 to-[#1A3310]/10',
  },
  math: {
    icon: Sigma,
    label: 'Math',
    text: 'text-amber-300',
    chip: 'bg-amber-400/10 text-amber-300 ring-amber-400/25',
    dot: 'bg-amber-400',
    glow: 'from-amber-400/15 to-[#1A3310]/10',
  },
  'bit-manipulation': {
    icon: Binary,
    label: 'Bitwise',
    text: 'text-lime-200',
    chip: 'bg-lime-400/10 text-lime-200 ring-lime-400/25',
    dot: 'bg-lime-300',
    glow: 'from-lime-400/15 to-[#1A3310]/10',
  },
  'beginner-fundamentals': {
    icon: BookOpen,
    label: 'Fundamentals',
    text: 'text-emerald-200',
    chip: 'bg-emerald-400/10 text-emerald-200 ring-emerald-400/25',
    dot: 'bg-emerald-300',
    glow: 'from-emerald-400/15 to-[#1A3310]/10',
  },
  'core-concepts': {
    icon: Cpu,
    label: 'Core Concepts',
    text: 'text-violet-300',
    chip: 'bg-violet-400/10 text-violet-300 ring-violet-400/25',
    dot: 'bg-violet-400',
    glow: 'from-violet-400/15 to-[#1A3310]/10',
  },
  'big-o': {
    icon: Gauge,
    label: 'Big-O',
    text: 'text-[#D4FF2B]',
    chip: 'bg-[#D4FF2B]/12 text-[#D4FF2B] ring-[#D4FF2B]/30',
    dot: 'bg-[#D4FF2B]',
    glow: 'from-[#D4FF2B]/15 to-[#1A3310]/10',
  },
  systems: {
    icon: Server,
    label: 'Systems',
    text: 'text-sky-300',
    chip: 'bg-sky-400/10 text-sky-300 ring-sky-400/25',
    dot: 'bg-sky-400',
    glow: 'from-sky-400/15 to-[#1A3310]/10',
  },
  'fun-shareable': {
    icon: Clock,
    label: 'Interactive',
    text: 'text-rose-300',
    chip: 'bg-rose-400/10 text-rose-300 ring-rose-400/25',
    dot: 'bg-rose-400',
    glow: 'from-rose-400/15 to-[#1A3310]/10',
  },
  experiments: {
    icon: FlaskConical,
    label: 'Experiments',
    text: 'text-[#D4FF2B]',
    chip: 'bg-[#D4FF2B]/12 text-[#D4FF2B] ring-[#D4FF2B]/30',
    dot: 'bg-[#D4FF2B]',
    glow: 'from-[#D4FF2B]/15 to-[#65A30D]/5',
  },
};

export function CategoryIcon({
  category,
  size = 16,
  className,
}: {
  category: CategoryId;
  size?: number;
  className?: string;
}) {
  const style = CATEGORY_STYLES[category] ?? CATEGORY_STYLES.sorting;
  const Icon = style.icon;
  return <Icon size={size} className={className ?? style.text} aria-hidden="true" />;
}
