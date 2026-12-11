export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0A0B0E]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[#F4F5F7] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B82F6]"
        >
          intent-first.dev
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
            Principles
          </a>
          <a
            href="#compiler"
            className="hover:text-[#F4F5F7] hover:underline hover:underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Compiler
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
            href="#signatories"
            className="inline-flex items-center justify-center rounded-md bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
          >
            Sign Manifesto
          </a>
        </div>
      </div>
    </header>
  );
}
