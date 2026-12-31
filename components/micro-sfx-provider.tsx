'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AudioLines } from 'lucide-react';

interface MicroSfxContextValue {
  enabled: boolean;
  toggle: () => void;
  playTick: () => void;
  playConfirm: () => void;
}

const MicroSfxContext = createContext<MicroSfxContextValue>({
  enabled: false,
  toggle: () => {},
  playTick: () => {},
  playConfirm: () => {},
});

function createAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  try {
    return new Ctx();
  } catch {
    return null;
  }
}

export function MicroSfxProvider({ children }: { children: ReactNode }) {
  // Strictly OFF by default (opt-in only)
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef(false);
  enabledRef.current = enabled;

  const ensureContext = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = createAudioContext();
    }
    const ctx = ctxRef.current;
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }, []);

  const synthesizeTick = useCallback(
    (force = false) => {
      if (!force && !enabledRef.current) return;
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Ultra-subtle damped mechanical click (< 26ms, low volume)
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.022);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.028);
    },
    [ensureContext]
  );

  const synthesizeConfirm = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(780, now);
    osc1.frequency.exponentialRampToValueAtTime(1080, now + 0.024);

    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.linearRampToValueAtTime(0.024, now + 0.003);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.029);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.03);
  }, [ensureContext]);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      enabledRef.current = next;
      if (next) {
        synthesizeTick(true);
      }
      return next;
    });
  }, [synthesizeTick]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  const playTick = useCallback(() => {
    synthesizeTick(false);
  }, [synthesizeTick]);

  return (
    <MicroSfxContext.Provider
      value={{
        enabled,
        toggle,
        playTick,
        playConfirm: synthesizeConfirm,
      }}
    >
      {children}
    </MicroSfxContext.Provider>
  );
}

export function useMicroSfx() {
  return useContext(MicroSfxContext);
}

interface SfxToggleProps {
  compact?: boolean;
  className?: string;
}

export function SfxToggle({ compact = false, className = '' }: SfxToggleProps) {
  const { enabled, toggle } = useMicroSfx();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Disable subtle UI sound effects' : 'Enable subtle UI sound effects'}
      title={enabled ? 'Tactile micro-SFX on (click to mute)' : 'Tactile micro-SFX off (opt-in)'}
      className={`btn-press inline-flex items-center gap-1.5 rounded-full border font-mono text-[10.5px] leading-none whitespace-nowrap cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-1.5'
      } ${
        enabled
          ? 'bg-accent-soft border-accent/55 text-accent'
          : 'bg-elevated border-line text-ink-muted hover:border-line-strong hover:text-ink'
      } ${className}`}
    >
      <AudioLines
        className={`w-3 h-3 shrink-0 transition-opacity ${
          enabled ? 'opacity-100 text-accent' : 'opacity-65'
        }`}
        aria-hidden="true"
      />
      <span>{enabled ? 'sfx on' : 'sfx off'}</span>
    </button>
  );
}
