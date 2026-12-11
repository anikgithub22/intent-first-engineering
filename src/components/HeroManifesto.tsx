import { useState } from 'react';
import { ArrowRight, Check, Clock, AlertTriangle } from 'lucide-react';
import { COMPARISON_MODES } from '../data/intentSpecs';

export function HeroManifesto() {
  const [activeMode, setActiveMode] = useState<'scrum' | 'intent'>('intent');
  const current = COMPARISON_MODES[activeMode];

  return (
    <section
      id="manifesto"
      className="relative border-b border-white/[0.08] pt-14 pb-20 sm:pt-20 sm:pb-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-3 mb-7">
            <span className="inline-flex items-center rounded-sm border border-white/12 bg-[#111318] px-3 py-1 font-mono text-[11px] font-medium tracking-wider text-zinc-300">
              OPEN STANDARD • CC BY 4.0 &amp; APACHE 2.0
            </span>
            <span className="inline-flex items-center rounded-sm border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-3 py-1 font-mono text-[11px] font-medium tracking-wider text-[#93C5FD]">
              BUILT FOR THE GEMINI ERA
            </span>
          </div>

          <h1
            className="font-display font-bold tracking-tight text-[#F4F5F7] text-balance"
            style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)', lineHeight: 1.06 }}
          >
            Stop Managing Typing. Start Engineering Intent.
          </h1>

          <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-zinc-300">
            AI collapsed build, test, and launch times from weeks to minutes. When implementation
            synthesis is instant, story-point ceremonies become pure drag—making crystal-clear
            specifications and continuous verification the real source code.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <a
              href="#compiler"
              className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
            >
              <span>Compile an .intent.yaml Spec</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#principles"
              className="inline-flex items-center gap-1.5 py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Read the 8 Core Principles</span>
            </a>
          </div>

          <p className="mt-5 inline-flex items-center rounded-sm border border-white/10 bg-[#111318] px-3 py-1.5 text-xs font-medium text-zinc-300">
            Created by Aniket Kumar <span aria-hidden="true" className="mx-2 text-zinc-600">•</span> Open Standard for AI-Native Teams
          </p>
        </div>

        {/* Interactive Scrum vs Intent-First Comparison Panel */}
        <div className="mt-14 rounded-lg border border-white/[0.08] bg-[#111318]">
          <div className="flex flex-col gap-4 border-b border-white/[0.08] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F4F5F7]">
                Methodology Comparison
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Toggle between legacy batch rituals and continuous spec-driven engineering.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Workflow comparison mode"
              className="inline-flex items-center rounded-md border border-white/10 bg-[#0A0B0E] p-1 self-start sm:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'scrum'}
                onClick={() => setActiveMode('scrum')}
                className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeMode === 'scrum'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Legacy 2-Week Scrum
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'intent'}
                onClick={() => setActiveMode('intent')}
                className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeMode === 'intent'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Intent-First Loop
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <div className="flex flex-col gap-4 pb-6 border-b border-white/[0.06] lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-medium">
                  {activeMode === 'intent' ? (
                    <span className="inline-flex items-center gap-1.5 text-[#60A5FA]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Continuous Spec-Driven Loop</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-amber-400">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Legacy Typing-Bound Cadence</span>
                    </span>
                  )}
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span className="font-mono tabular-nums text-zinc-400">{current.cadence}</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">{current.summary}</p>
              </div>

              <div className="text-left lg:text-right shrink-0">
                <div className="text-xs text-zinc-500">Primary Artifact</div>
                <div className="mt-0.5 font-mono text-xs text-zinc-200">
                  {current.primaryArtifact}
                </div>
              </div>
            </div>

            {/* 4-Stage Pipeline Row */}
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {current.stages.map((stage) => (
                <div
                  key={stage.step}
                  className="flex flex-col justify-between border-t border-white/[0.08] pt-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                      <span
                        className={
                          activeMode === 'intent' ? 'text-[#60A5FA]' : 'text-amber-400'
                        }
                      >
                        Stage {stage.step}
                      </span>
                      <span className="inline-flex items-center gap-1 text-zinc-500">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {stage.duration}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-semibold text-[#F4F5F7]">
                      {stage.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      {stage.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Concrete Operational Matrix */}
            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-white/[0.06] pt-5 sm:grid-cols-2 lg:grid-cols-4">
              {current.characteristics.map((item) => (
                <div key={item.dimension}>
                  <div className="text-xs font-medium text-zinc-500">{item.dimension}</div>
                  <div className="mt-1 text-xs leading-relaxed text-zinc-200">{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
