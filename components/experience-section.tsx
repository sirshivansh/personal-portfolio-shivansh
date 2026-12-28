import { educationAndLeadership, recognitionItems } from '@/lib/data';

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="relative w-full py-24 sm:py-32 bg-[#F5F5F7] dark:bg-[#0C0C0E] border-t border-black/[0.06] dark:border-white/[0.08] scroll-mt-14 lg:scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
        <div className="max-w-3xl space-y-3">
          <p className="text-[13px] font-medium text-[#0071E3] dark:text-[#2997FF]">
            Recognition &amp; Education
          </p>
          <h2 className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.03] tracking-[-0.04em] text-balance">
            Proven in the field.
          </h2>
          <p className="text-[15px] sm:text-base text-[#6E6E73] dark:text-[#98989D] leading-[1.6] max-w-[56ch]">
            Highlights from state-level research, national hackathons, academic training, and campus leadership.
          </p>
        </div>

        {/* Clean 3-Column Monograph Row (NO Lenovo, NO icon boxes) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 lg:gap-12 border-t border-black/[0.1] dark:border-white/[0.12] pt-10">
          {recognitionItems.map((item) => (
            <article key={item.id} className="flex flex-col space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-mono text-[#0071E3] dark:text-[#2997FF]">
                  {item.period}
                </p>
                <div className="font-semibold text-3xl sm:text-4xl tracking-[-0.04em] text-[#1D1D1F] dark:text-white tabular-nums">
                  {item.metric}
                </div>
              </div>

              <div className="space-y-1.5 pt-2">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7] leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
                  {item.subtitle}
                </p>
              </div>

              <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-[1.65]">
                {item.description}
              </p>
            </article>
          ))}
        </div>

        {/* Full-Width Education & Leadership Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-black/[0.1] dark:border-white/[0.12] pt-12">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-mono text-[#0071E3] dark:text-[#2997FF] tabular-nums">
              Education · {educationAndLeadership.period}
            </p>

            <h3 className="font-semibold text-2xl sm:text-3xl tracking-[-0.03em] text-[#1D1D1F] dark:text-[#F5F5F7] leading-tight">
              {educationAndLeadership.degree}
            </h3>

            <p className="text-sm sm:text-base font-medium text-[#1D1D1F]/85 dark:text-[#D2D2D7]">
              {educationAndLeadership.college}
            </p>

            <p className="text-sm text-[#6E6E73] dark:text-[#98989D] leading-[1.65] max-w-[58ch]">
              {educationAndLeadership.focus}
            </p>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h4 className="text-xs font-mono text-[#6E6E73] dark:text-[#98989D]">
              Campus Leadership &amp; Activities
            </h4>
            <ul className="divide-y divide-black/[0.08] dark:divide-white/[0.1]">
              {educationAndLeadership.roles.map((role) => (
                <li
                  key={role}
                  className="py-3 first:pt-0 last:pb-0 text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7]"
                >
                  {role}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
