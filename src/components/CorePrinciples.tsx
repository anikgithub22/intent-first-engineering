import { CORE_PRINCIPLES } from '../data/intentSpecs';

export function CorePrinciples() {
  return (
    <section id="principles" className="border-b border-white/[0.08] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#60A5FA]">
              The Eight Core Principles
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F4F5F7] sm:text-3xl text-balance">
              Operating Axioms for AI-Native Software Teams
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
            Eight shifts that move engineering rigor from manual keystrokes to durable intent and
            automated verification.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_PRINCIPLES.map((principle) => (
            <article
              key={principle.index}
              className="flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#111318] p-6 transition-colors hover:border-white/20"
            >
              <div>
                <div className="font-mono text-xs font-medium tabular-nums text-[#60A5FA]">
                  {principle.index}
                </div>
                <h3 className="mt-3 font-display text-base font-semibold leading-snug text-[#F4F5F7]">
                  {principle.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                  {principle.description}
                </p>
              </div>

              <div className="mt-6 border-t border-white/[0.06] pt-3.5 text-xs text-zinc-500">
                <span>Replaces</span>
                <span aria-hidden="true" className="mx-1.5 text-zinc-600">
                  ·
                </span>
                <span className="text-zinc-300">{principle.replaces}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
