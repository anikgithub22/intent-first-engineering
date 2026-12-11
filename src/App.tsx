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
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="space-y-1.5 max-w-2xl">
            <div className="font-display text-sm font-semibold text-[#F4F5F7]">
              INTENT-FIRST™
            </div>
            <p className="text-xs leading-relaxed text-zinc-400">
              &copy; 2026 Aniket Kumar. Intent-First Manifesto licensed under CC BY 4.0. Reference
              CLI &amp; .intent.yaml Schema licensed under Apache 2.0.
            </p>
            <p className="text-xs leading-relaxed text-zinc-500">
              Intent-First Engineering&trade; is an independent open methodology engineered for
              the Gemini &amp; AI-native development ecosystem.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5 text-xs text-zinc-400 shrink-0">
            <a href="#manifesto" className="hover:text-white transition-colors whitespace-nowrap">
              Manifesto
            </a>
            <a href="#principles" className="hover:text-white transition-colors whitespace-nowrap">
              8 Principles
            </a>
            <a href="#compiler" className="hover:text-white transition-colors whitespace-nowrap">
              Live Compiler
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
