import type { Language } from '../data/types';

export function LanguageBadge({
  language,
  showName = false,
  className = '',
}: {
  language: Language;
  showName?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${className}`}
      style={{
        color: language.color,
        backgroundColor: `${language.color}14`,
        borderColor: `${language.color}30`,
      }}
      title={language.name}
    >
      <span
        aria-hidden="true"
        className="inline-block h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: language.color }}
      />
      {showName ? language.name : language.short}
    </span>
  );
}
