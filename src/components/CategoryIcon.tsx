import {
  ArrowDownUp,
  Boxes,
  Network,
  RefreshCw,
  Search,
  Sigma,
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
    text: 'text-amber-600 dark:text-amber-300',
    chip: 'bg-amber-50 text-amber-700 ring-amber-200/70 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/20',
    dot: 'bg-amber-500',
    glow: 'from-amber-500/20 to-orange-500/5',
  },
  searching: {
    icon: Search,
    label: 'Searching',
    text: 'text-sky-600 dark:text-sky-300',
    chip: 'bg-sky-50 text-sky-700 ring-sky-200/70 dark:bg-sky-400/10 dark:text-sky-300 dark:ring-sky-400/20',
    dot: 'bg-sky-500',
    glow: 'from-sky-500/20 to-cyan-500/5',
  },
  recursion: {
    icon: RefreshCw,
    label: 'Recursion',
    text: 'text-violet-600 dark:text-violet-300',
    chip: 'bg-violet-50 text-violet-700 ring-violet-200/70 dark:bg-violet-400/10 dark:text-violet-300 dark:ring-violet-400/20',
    dot: 'bg-violet-500',
    glow: 'from-violet-500/20 to-fuchsia-500/5',
  },
  'data-structures': {
    icon: Boxes,
    label: 'Data Structures',
    text: 'text-emerald-600 dark:text-emerald-300',
    chip: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20',
    dot: 'bg-emerald-500',
    glow: 'from-emerald-500/20 to-teal-500/5',
  },
  math: {
    icon: Sigma,
    label: 'Math',
    text: 'text-rose-600 dark:text-rose-300',
    chip: 'bg-rose-50 text-rose-700 ring-rose-200/70 dark:bg-rose-400/10 dark:text-rose-300 dark:ring-rose-400/20',
    dot: 'bg-rose-500',
    glow: 'from-rose-500/20 to-pink-500/5',
  },
  graphs: {
    icon: Network,
    label: 'Graphs',
    text: 'text-cyan-600 dark:text-cyan-300',
    chip: 'bg-cyan-50 text-cyan-700 ring-cyan-200/70 dark:bg-cyan-400/10 dark:text-cyan-300 dark:ring-cyan-400/20',
    dot: 'bg-cyan-500',
    glow: 'from-cyan-500/20 to-blue-500/5',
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
  const style = CATEGORY_STYLES[category];
  const Icon = style.icon;
  return <Icon size={size} className={className ?? style.text} aria-hidden="true" />;
}
