'use client';

import { useState } from 'react';
import { skillCategories } from '@/lib/data';

export function SkillsSection() {
  const [activeSkill, setActiveSkill] = useState<{
    categoryId: string;
    name: string;
    context: string;
  } | null>(null);

  return (
    <section
      id="skills"
      className="relative w-full py-24 sm:py-32 bg-surface border-t border-line scroll-mt-14 lg:scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
        <div className="max-w-3xl space-y-3">
          <p className="text-[13px] font-medium text-accent">
            Skills &amp; Engineering Toolkit
          </p>
          <h2 className="font-semibold text-ink text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.03] tracking-[-0.04em] text-balance">
            Tools chosen for clarity.
          </h2>
          <p className="text-[15px] sm:text-base text-ink-secondary leading-[1.6] max-w-[58ch]">
            Select or hover any technology below to inspect where it is used across backend, cloud, AI, and mobile systems.
          </p>
        </div>

        <div className="divide-y divide-line border-y border-line">
          {skillCategories.map((category, idx) => {
            const categoryActive =
              activeSkill && activeSkill.categoryId === category.id
                ? activeSkill
                : null;

            return (
              <div
                key={category.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 py-9 sm:py-11 items-start"
              >
                <div className="lg:col-span-4 space-y-1.5">
                  <div className="text-xs font-mono text-ink-muted tabular-nums">
                    0{idx + 1}
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-ink">
                    {category.title}
                  </h3>
                  <p className="text-[13px] text-ink-secondary leading-relaxed max-w-[34ch]">
                    {category.description}
                  </p>
                </div>

                <div className="lg:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
                    {category.skills.map((skill) => {
                      const isSelected =
                        activeSkill?.categoryId === category.id &&
                        activeSkill?.name === skill.name;
                      return (
                        <button
                          key={skill.name}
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
                          onClick={() =>
                            setActiveSkill((prev) =>
                              prev?.categoryId === category.id &&
                              prev?.name === skill.name
                                ? null
                                : {
                                    categoryId: category.id,
                                    name: skill.name,
                                    context: skill.context,
                                  }
                            )
                          }
                          className={`relative pb-0.5 text-[15px] sm:text-base font-medium tracking-[-0.015em] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-accent ${
                            isSelected
                              ? 'text-accent underline decoration-2 underline-offset-4'
                              : 'text-ink-secondary hover:text-ink'
                          }`}
                        >
                          {skill.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="min-h-[24px]">
                    {categoryActive ? (
                      <p className="text-[13px] text-ink-secondary leading-relaxed">
                        <span className="font-semibold text-ink mr-1.5">
                          {categoryActive.name} —
                        </span>
                        {categoryActive.context}
                      </p>
                    ) : (
                      <p className="text-xs font-mono text-ink-muted">
                        Hover or select any item for project context.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
