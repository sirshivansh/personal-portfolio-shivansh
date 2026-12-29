'use client';

interface SkillPillProps {
  name: string;
  context: string;
  selected: boolean;
  onEnter: () => void;
  onFocus: () => void;
  onClick: () => void;
}

export function SkillPill({
  name,
  context,
  selected,
  onEnter,
  onFocus,
  onClick,
}: SkillPillProps) {
  return (
    <span className="relative inline-flex group/skill">
      <button
        type="button"
        onMouseEnter={onEnter}
        onFocus={onFocus}
        onClick={onClick}
        aria-pressed={selected}
        className={`relative px-3.5 py-1.5 rounded-full border text-[13px] sm:text-sm font-medium tracking-[-0.01em] whitespace-nowrap cursor-pointer transition-all duration-200 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-accent ${
          selected
            ? 'bg-accent-soft border-accent/65 text-accent shadow-[0_0_0_1px_var(--accent-soft),0_6px_18px_-10px_var(--accent)]'
            : 'bg-elevated/60 border-line text-ink-secondary hover:text-ink hover:border-accent/55 hover:bg-surface hover:shadow-[0_0_0_1px_var(--accent-soft)]'
        }`}
      >
        {name}
      </button>

      {/* Lightweight glass tooltip on hover/focus (desktop) */}
      <span
        role="tooltip"
        className="pointer-events-none hidden sm:block absolute left-1/2 -translate-x-1/2 bottom-full mb-2.5 z-40 w-max max-w-[260px] px-3 py-1.5 rounded-xl text-[11px] leading-snug text-ink bg-surface/94 backdrop-blur-md border border-line-strong shadow-lg opacity-0 translate-y-1 transition-all duration-150 ease-out group-hover/skill:opacity-100 group-hover/skill:translate-y-0 group-focus-within/skill:opacity-100 group-focus-within/skill:translate-y-0"
      >
        <span className="font-semibold text-accent mr-1">{name}:</span>
        <span className="text-ink-secondary">{context}</span>
      </span>
    </span>
  );
}
