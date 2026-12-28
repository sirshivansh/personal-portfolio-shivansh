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
      className="relative w-full py-24 sm:py-32 bg-white dark:bg-black border-t border-black/[0.06] dark:border-white/[0.08] scroll-mt-14 lg:scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
        <div className="max-w-3xl space-y-3">
          <p className="text-[13px] font-medium text-[#0071E3] dark:text-[#2997FF]">
            Skills &amp; Engineering Toolkit
          </p>
          <h2 className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.03] tracking-[-0.04em] text-balance">
            Tools chosen for clarity.
          </h2>
          <p className="text-[15px] sm:text-base text-[#6E6E73] dark:text-[#98989D] leading-[1.6] max-w-[58ch]">
            Select or hover any technology below to inspect where it is used across backend, cloud, AI, and mobile systems.
          </p>
        </div>

        {/* Apple Spec-Sheet Interactive Ledger (Zero static pills) */}
        <div className="divide-y divide-black/[0.08] dark:divide-white/[0.1] border-y border-black/[0.08] dark:border-white/[0.1]">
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
                  <div className="text-xs font-mono text-[#6E6E73] dark:text-[#98989D] tabular-nums">
                    0{idx + 1}
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {category.title}
                  </h3>
                  <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D] leading-relaxed max-w-[34ch]">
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
                          className={`relative pb-0.5 text-[15px] sm:text-base font-medium tracking-[-0.015em] transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                            isSelected
                              ? 'text-[#0071E3] dark:text-[#2997FF] underline decoration-2 underline-offset-4'
                              : 'text-[#1D1D1F]/80 dark:text-[#D2D2D7] hover:text-[#1D1D1F] dark:hover:text-white'
                          }`}
                        >
                          {skill.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="min-h-[24px]">
                    {categoryActive ? (
                      <p className="text-[13px] text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                        <span className="font-semibold text-[#1D1D1F] dark:text-white mr-1.5">
                          {categoryActive.name} —
                        </span>
                        {categoryActive.context}
                      </p>
                    ) : (
                      <p className="text-xs font-mono text-[#86868B] dark:text-[#6E6E73]">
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
