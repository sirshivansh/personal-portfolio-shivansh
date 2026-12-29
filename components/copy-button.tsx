'use client';

import { useState, useRef, useEffect } from 'react';
import { Check, Copy } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMicroSfx } from '@/components/micro-sfx-provider';

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
}

export function CopyButton({
  value,
  label = 'Copy Address',
  className = '',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const { playConfirm } = useMicroSfx();

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }

    playConfirm();
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={handleCopy}
        aria-live="polite"
        aria-label={copied ? 'Address copied to clipboard' : `${label}: ${value}`}
        className={`btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-elevated border text-ink text-xs font-medium whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-accent transition-colors duration-200 ${
          copied
            ? 'border-live/50 bg-live/10 text-live'
            : 'border-line hover:border-line-strong hover:text-ink'
        } ${className}`}
      >
        <span className="relative inline-flex w-3.5 h-3.5 items-center justify-center">
          <Copy
            className={`w-3.5 h-3.5 absolute transition-all duration-200 ease-out text-ink-muted ${
              copied ? 'scale-50 opacity-0 rotate-12' : 'scale-100 opacity-100 rotate-0'
            }`}
            aria-hidden="true"
          />
          <Check
            className={`w-3.5 h-3.5 absolute transition-all duration-200 ease-out text-live ${
              copied ? 'scale-100 opacity-100 rotate-0' : 'scale-50 opacity-0 -rotate-12'
            }`}
            aria-hidden="true"
          />
        </span>
        <span>{copied ? 'Copied' : label}</span>
      </button>

      <AnimatePresence>
        {copied && (
          <motion.span
            role="status"
            initial={{ opacity: 0, y: 6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-2.5 z-50 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-btn-bg text-btn-text border border-line-strong shadow-lg text-[11px] font-semibold whitespace-nowrap"
          >
            <Check className="w-3 h-3 text-live" aria-hidden="true" />
            <span>Copied!</span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
