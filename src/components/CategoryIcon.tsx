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
    text: 'text-[#D4FF2B]',
    chip: 'bg-[#D4FF2B]/10 text-[#D4FF2B] ring-[#D4FF2B]/25',
    dot: 'bg-[#D4FF2B]',
    glow: 'from-[#D4FF2B]/15 to-[#65A30D]/5',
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
    text: 'text-lime-300',
    chip: 'bg-lime-400/10 text-lime-300 ring-lime-400/25',
    dot: 'bg-lime-400',
    glow: 'from-lime-400/15 to-[#1A3310]/10',
  },
  'data-structures': {
    icon: Boxes,
    label: 'Data Structures',
    text: 'text-teal-300',
    chip: 'bg-teal-400/10 text-teal-300 ring-teal-400/25',
    dot: 'bg-teal-400',
    glow: 'from-teal-400/15 to-[#1A3310]/10',
  },
  math: {
    icon: Sigma,
    label: 'Math',
    text: 'text-amber-300',
    chip: 'bg-amber-400/10 text-amber-300 ring-amber-400/25',
    dot: 'bg-amber-400',
    glow: 'from-amber-400/15 to-[#1A3310]/10',
  },
  graphs: {
    icon: Network,
    label: 'Graphs',
    text: 'text-sky-300',
    chip: 'bg-sky-400/10 text-sky-300 ring-sky-400/25',
    dot: 'bg-sky-400',
    glow: 'from-sky-400/15 to-[#1A3310]/10',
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
