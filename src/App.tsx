import { Navbar } from './components/Navbar';
import { HeroManifesto } from './components/HeroManifesto';
import { CorePrinciples } from './components/CorePrinciples';
import { CompilerPlayground } from './components/CompilerPlayground';
import { SignatoryWall } from './components/SignatoryWall';

export default function App() {
  return (
    <div id="top" className="min-h-screen bg-[#0A0B0E] text-[#F4F5F7]">
      <Navbar />
      <main>
        <HeroManifesto />
        <CorePrinciples />
        <CompilerPlayground />
        <SignatoryWall />
      </main>
      <footer className="border-t border-white/[0.08] bg-[#0A0B0E] py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1">
            <div className="font-display text-sm font-semibold text-[#F4F5F7]">
              intent-first.dev
            </div>
            <p className="text-xs text-zinc-400">
              Intent-First Manifesto licensed under CC BY 4.0. Reference CLI &amp; Schema licensed
              under Apache 2.0.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5 text-xs text-zinc-400">
            <a href="#manifesto" className="hover:text-white transition-colors whitespace-nowrap">
              Manifesto
            </a>
            <a href="#principles" className="hover:text-white transition-colors whitespace-nowrap">
              Principles
            </a>
            <a href="#compiler" className="hover:text-white transition-colors whitespace-nowrap">
              Compiler
            </a>
            <a href="#signatories" className="hover:text-white transition-colors whitespace-nowrap">
              Signatories
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
