'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Copy, ExternalLink, Printer } from 'lucide-react';
import {
  caseStudies,
  educationAndLeadership,
  moreRepositories,
  recognitionItems,
  recruiterProfile,
  resumeProjectIds,
  siteConfig,
  skillCategories,
} from '@/lib/data';

function getShortUrl(url: string) {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

export default function ResumePage() {
  const [copied, setCopied] = useState(false);

  const curatedProjects = resumeProjectIds
    .map((id) => caseStudies.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const liveCount = caseStudies.filter((p) => Boolean(p.liveUrl)).length;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = siteConfig.email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <div
      className="min-h-screen py-8 sm:py-10 px-4 sm:px-6 print:bg-white print:p-0"
      style={{
        backgroundColor: '#F4F4F6',
        color: '#0F172A',
        colorScheme: 'light',
      }}
    >
      <div className="max-w-[850px] mx-auto space-y-5">
        {/* Non-print Recruiter Action Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portfolio</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#0F172A]/15 text-[#0F172A] text-xs font-medium hover:border-[#0F172A]/35 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#059669]" />
                  <span>Email Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>Copy Email</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="btn-press inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#0F172A] text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>
          </div>
        </div>

        {/* ATS-Friendly Executive Resume Sheet */}
        <article
          className="bg-white rounded-2xl p-7 sm:p-11 border border-[#0F172A]/12 shadow-sm print:shadow-none print:border-0 print:rounded-none print:p-0 space-y-6 print:space-y-5"
          style={{ backgroundColor: '#FFFFFF', color: '#0F172A' }}
        >
          {/* Header */}
          <header className="border-b-2 border-[#0F172A] pb-4 space-y-1.5">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
              <h1 className="font-bold text-3xl sm:text-[2.15rem] tracking-[-0.03em] text-[#0F172A] leading-none">
                {siteConfig.name}
              </h1>
              <span className="text-[11px] font-mono text-[#0071E3] font-medium">
                {siteConfig.location} · Graduating 2027
              </span>
            </div>

            <p className="text-[13.5px] font-semibold text-[#334155]">
              {siteConfig.role}
            </p>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] font-mono text-[#475569] pt-1">
              <a
                href={`mailto:${siteConfig.email}`}
                className="hover:text-[#0071E3] hover:underline"
              >
                {siteConfig.email}
              </a>
              <span aria-hidden="true">|</span>
              <a
                href={siteConfig.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0071E3] hover:underline"
              >
                github.com/sirshivansh
              </a>
              <span aria-hidden="true">|</span>
              <a
                href={siteConfig.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0071E3] hover:underline"
              >
                linkedin.com/in/shivanshconnection
              </a>
              <span aria-hidden="true">|</span>
              <a
                href={siteConfig.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0071E3] hover:underline"
              >
                {getShortUrl(siteConfig.portfolioUrl)}
              </a>
              <span aria-hidden="true">|</span>
              <span className="text-[#059669] font-medium">
                {liveCount} Live Deployments
              </span>
            </div>
          </header>

          {/* Summary */}
          <section className="space-y-1.5 break-inside-avoid">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[#0071E3] border-b border-[#0F172A]/12 pb-1">
              Summary
            </h2>
            <p className="text-[12.5px] sm:text-[13px] text-[#334155] leading-[1.55]">
              {recruiterProfile.summary}
            </p>
            <p className="text-[11.5px] text-[#475569]">
              <span className="font-semibold text-[#0F172A]">Target Roles: </span>
              {recruiterProfile.targetRoles.join(' · ')}
            </p>
          </section>

          {/* Education */}
          <section className="space-y-1.5 break-inside-avoid">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[#0071E3] border-b border-[#0F172A]/12 pb-1">
              Education
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
              <div>
                <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                  {educationAndLeadership.college}
                </h3>
                <p className="text-[12.5px] font-medium text-[#334155]">
                  {educationAndLeadership.degree}
                </p>
              </div>
              <span className="font-mono text-[11.5px] text-[#475569] tabular-nums shrink-0">
                {educationAndLeadership.period}
              </span>
            </div>
            <p className="text-[12px] text-[#475569] leading-[1.5]">
              <span className="font-semibold text-[#0F172A]">Coursework: </span>
              Data Structures &amp; Algorithms, Object-Oriented Programming, Database Management Systems (DBMS), Operating Systems, System Design
            </p>
          </section>

          {/* Technical Skills */}
          <section className="space-y-1.5 break-inside-avoid">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[#0071E3] border-b border-[#0F172A]/12 pb-1">
              Technical Skills
            </h2>
            <div className="space-y-1 text-[12px] leading-[1.5]">
              {skillCategories.map((cat) => (
                <p key={cat.id}>
                  <span className="font-bold text-[#0F172A]">{cat.title}: </span>
                  <span className="text-[#334155]">
                    {cat.skills.map((s) => s.name).join(', ')}
                  </span>
                </p>
              ))}
            </div>
          </section>

          {/* Curated Engineering Projects */}
          <section className="space-y-3.5">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[#0071E3] border-b border-[#0F172A]/12 pb-1">
              Selected Engineering Projects
            </h2>
            <div className="space-y-4">
              {curatedProjects.map((p) => (
                <div key={p.id} className="space-y-1 break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                        {p.title}
                      </h3>
                      <span className="text-[12px] text-[#475569]">
                        — {p.tagline}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#475569] tabular-nums shrink-0">
                      {p.year}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-mono text-[#64748B]">
                    <span>{p.techPreview.join(' · ')}</span>
                    <span aria-hidden="true">|</span>
                    <a
                      href={p.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-[#0F172A] hover:text-[#0071E3] hover:underline font-medium"
                    >
                      <span>GitHub</span>
                      <ExternalLink className="w-2.5 h-2.5 no-print" />
                    </a>
                    {p.liveUrl && (
                      <>
                        <span aria-hidden="true">|</span>
                        <a
                          href={p.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 text-[#059669] hover:underline font-semibold"
                        >
                          <span>Live Demo</span>
                          <ExternalLink className="w-2.5 h-2.5 no-print" />
                        </a>
                      </>
                    )}
                  </div>

                  <ul className="list-disc pl-4 space-y-0.5 text-[12px] text-[#334155] leading-[1.48] pt-0.5">
                    <li>{p.engineeringDecisions[0] || p.summary}</li>
                    <li>{p.features[0]}</li>
                    {p.features[1] && <li>{p.features[1]}</li>}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Honors, Research & Hackathons */}
          <section className="space-y-2.5 break-inside-avoid">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[#0071E3] border-b border-[#0F172A]/12 pb-1">
              Honors, Research &amp; Hackathons
            </h2>
            <div className="space-y-2">
              {recognitionItems.map((item) => (
                <div key={item.id} className="text-[12px] leading-[1.48]">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-bold text-[#0F172A]">
                      {item.title}{' '}
                      <span className="font-medium text-[#475569]">
                        — {item.subtitle}
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-[#0071E3] font-medium shrink-0">
                      {item.metric} ({item.period})
                    </span>
                  </div>
                  <p className="text-[#334155]">{item.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Leadership & Open Source */}
          <section className="space-y-1.5 break-inside-avoid">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[#0071E3] border-b border-[#0F172A]/12 pb-1">
              Leadership &amp; Additional Open Source
            </h2>
            <p className="text-[12px] text-[#334155] leading-[1.5]">
              <span className="font-semibold text-[#0F172A]">Campus Roles: </span>
              {educationAndLeadership.roles.join(' · ')}
            </p>
            <p className="text-[12px] text-[#334155] leading-[1.5]">
              <span className="font-semibold text-[#0F172A]">More Code: </span>
              {moreRepositories.map((r, i) => (
                <span key={r.name}>
                  {i > 0 ? ' · ' : ''}
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#0F172A] hover:text-[#0071E3] hover:underline"
                  >
                    {r.name}
                  </a>{' '}
                  <span className="text-[#64748B]">({r.detail})</span>
                </span>
              ))}
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
