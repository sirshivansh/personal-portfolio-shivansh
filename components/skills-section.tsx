'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { skillCategories } from '@/lib/data';
import { SpotlightCard } from '@/components/spotlight-card';
import { useMicroSfx } from '@/components/micro-sfx-provider';

export function SkillsSection() {
  const { playTick } = useMicroSfx();
  const [activeSkill, setActiveSkill] = useState<{
    categoryId: string;
    name: string;
    context: string;
  } | null>(null);

  return (
    <section
      id="skills"
      className="relative w-full py-24 sm:py-32 bg-surface/86 border-t border-line scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-accent">
              Technical Capabilities
            </p>
            <h2 className="font-semibold text-ink text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.03] tracking-[-0.04em] text-balance">
              Tools chosen for clarity.
            </h2>
          </div>
          <p className="text-sm sm:text-[15px] text-ink-secondary leading-[1.6] max-w-[42ch]">
            Hover or select any technology inside the capability matrix to see exactly where it ships in production.
          </p>
        </div>

        {/* Architectural 2×2 Capability Matrix (replaces flat pill clutter) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {skillCategories.map((category, idx) => {
            const categoryActive =
              activeSkill && activeSkill.categoryId === category.id
                ? activeSkill
                : null;

            return (
              <SpotlightCard
                key={category.id}
                className="rounded-3xl bg-elevated/65 border border-line p-7 sm:p-9 flex flex-col justify-between gap-7"
              >
                <div className="space-y-6">
                  <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
                    <div className="space-y-1.5">
                      <span className="font-mono text-[11px] text-accent font-semibold tabular-nums">
                        0{idx + 1} / 0{skillCategories.length}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-ink">
                        {category.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-ink-secondary leading-relaxed max-w-[44ch]">
                        {category.description}
                      </p>
                    </div>
                    <span className="font-mono text-[10px] text-ink-muted tabular-nums shrink-0 pt-1">
                      {category.skills.length} items
                    </span>
                  </div>

                  {/* Clean typographic ledger grid (no chunky pill soup) */}
                  <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
                    {category.skills.map((skill) => {
                      const isSelected =
                        activeSkill?.categoryId === category.id &&
                        activeSkill?.name === skill.name;

                      return (
                        <li key={skill.name}>
                          <button
                            type="button"
                            onMouseEnter={() =>
                              setActiveSkill({
                                categoryId: category.id,
                                name: skill.name,
                                context: skill.context,
                              })
                            }
                            onFocus={() =>
                              setActiveSkill({
                                categoryId: category.id,
                                name: skill.name,
                                context: skill.context,
                              })
                            }
                            onClick={() => {
                              playTick();
                              setActiveSkill((prev) =>
                                prev?.categoryId === category.id &&
                                prev?.name === skill.name
                                  ? null
                                  : {
                                      categoryId: category.id,
                                      name: skill.name,
                                      context: skill.context,
                                    }
                              );
                            }}
                            aria-pressed={isSelected}
                            className={`group/item w-full py-2 border-b text-left flex items-center justify-between gap-2 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-accent ${
                              isSelected
                                ? 'border-accent text-ink'
                                : 'border-line/70 text-ink-secondary hover:border-line-strong hover:text-ink'
                            }`}
                          >
                            <span
                              className={`text-[13px] tracking-[-0.01em] truncate ${
                                isSelected ? 'font-semibold text-ink' : 'font-medium'
                              }`}
                            >
                              {skill.name}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`w-1.5 h-1.5 rounded-full shrink-0 transition-all duration-150 ${
                                isSelected
                                  ? 'bg-accent scale-100 shadow-[0_0_8px_var(--accent)]'
                                  : 'bg-line-strong scale-75 opacity-0 group-hover/item:opacity-100 group-hover/item:bg-accent/70'
                              }`}
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Live bottom engineering context strip */}
                <div className="min-h-[44px] pt-3 border-t border-line flex items-center">
                  <AnimatePresence mode="wait" initial={false}>
                    {categoryActive ? (
                      <motion.p
                        key={categoryActive.name}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                        className="text-[12.5px] sm:text-[13px] text-ink-secondary leading-snug"
                      >
                        <span className="font-mono text-[11px] font-semibold text-accent uppercase tracking-[0.04em] mr-2">
                          {categoryActive.name}
                        </span>
                        <span>{categoryActive.context}</span>
                      </motion.p>
                    ) : (
                      <motion.p
                        key="idle"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="font-mono text-[11px] text-ink-muted/80"
                      >
                        Select any capability above to inspect usage context.
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
