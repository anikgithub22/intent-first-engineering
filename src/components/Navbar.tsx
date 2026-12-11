import { ArrowUpRight } from 'lucide-react';

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0A0B0E]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[#F4F5F7] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B82F6]"
        >
          INTENT-FIRST™
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400"
        >
          <a
            href="#manifesto"
            className="hover:text-[#F4F5F7] hover:underline hover:underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Manifesto
          </a>
          <a
            href="#principles"
            className="hover:text-[#F4F5F7] hover:underline hover:underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            8 Principles
          </a>
          <a
            href="#compiler"
            className="hover:text-[#F4F5F7] hover:underline hover:underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Live Compiler
          </a>
          <a
            href="#signatories"
            className="hover:text-[#F4F5F7] hover:underline hover:underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Signatories
          </a>
        </nav>

        <div className="shrink-0">
          <a
            href="https://github.com/aniketkumar/intent-first-engineering"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#111318] px-4 py-2 text-xs font-semibold text-[#F4F5F7] transition-colors hover:border-white/30 hover:bg-[#161920] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
