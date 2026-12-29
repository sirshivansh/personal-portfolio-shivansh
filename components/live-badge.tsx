'use client';

interface LiveBadgeProps {
  label?: string;
  tone?: 'live' | 'accent';
  className?: string;
}

export function LiveBadge({
  label,
  tone = 'live',
  className = '',
}: LiveBadgeProps) {
  const dotColor = tone === 'live' ? 'bg-live' : 'bg-accent';
  const ringColor = tone === 'live' ? 'bg-live/60' : 'bg-accent/60';
  const textColor = tone === 'live' ? 'text-live' : 'text-accent';

  return (
    <span className={`inline-flex items-center gap-1.5 ${textColor} ${className}`}>
      <span className="relative inline-flex h-2 w-2 shrink-0 items-center justify-center" aria-hidden="true">
        <span
          className={`live-radar-ring absolute inline-flex h-full w-full rounded-full ${ringColor}`}
        />
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${dotColor}`} />
      </span>
      {label && <span>{label}</span>}
    </span>
  );
}
