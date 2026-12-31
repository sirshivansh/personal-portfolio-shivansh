'use client';

import { useEffect, useState } from 'react';

export function LiveMumbaiClock() {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const format = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(now);
        setTime(formatted.toUpperCase());
      } catch {
        setTime('');
      }
    };

    format();
    const id = window.setInterval(format, 30_000);
    return () => window.clearInterval(id);
  }, []);

  if (!time) return null;

  return (
    <span className="font-mono text-[11px] text-ink-muted tabular-nums">
      {time} IST
    </span>
  );
}
