import { useState, useMemo } from 'react';
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  AlertCircle,
  ShieldCheck,
  AlertTriangle,
  Terminal,
} from 'lucide-react';
import { SPEC_PRESETS } from '../data/intentSpecs';

type OutputTab = 'implementation' | 'tests' | 'securityAudit';

interface GateResult {
  gate: string;
  status: string;
  note: string;
}

interface CompileResult {
  implementation: string;
  tests: string;
  securityAudit: string;
  summary: string;
  gatesChecked: GateResult[];
  compiledAt: string;
  model: string;
}

const TABS: Array<{ id: OutputTab; label: string }> = [
  { id: 'implementation', label: 'Generated Implementation' },
  { id: 'tests', label: 'Edge-Case Tests' },
  { id: 'securityAudit', label: 'Adversarial Security Audit' },
];

export function CompilerPlayground() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(SPEC_PRESETS[0].id);
  const [specText, setSpecText] = useState<string>(SPEC_PRESETS[0].spec);
  const [activeTab, setActiveTab] = useState<OutputTab>('implementation');
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [result, setResult] = useState<CompileResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedYaml, setCopiedYaml] = useState<boolean>(false);

  const activePreset = useMemo(
    () => SPEC_PRESETS.find((p) => p.id === selectedPresetId) ?? SPEC_PRESETS[0],
    [selectedPresetId],
  );

  const lineCount = useMemo(() => specText.split('\n').length, [specText]);

  const handleSelectPreset = (presetId: string) => {
    const found = SPEC_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPresetId(found.id);
    setSpecText(found.spec);
    setCompileError(null);
  };

  const handleReset = () => {
    setSpecText(activePreset.spec);
    setCompileError(null);
  };

  const handleCompile = async () => {
    if (isCompiling) return;
    setIsCompiling(true);
    setCompileError(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90000);

    try {
      const response = await fetch('/api/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spec: specText }),
        signal: controller.signal,
      });

      const rawBody = await response.text();
      let payload: (Partial<CompileResult> & { error?: string }) = {};
      try {
        payload = JSON.parse(rawBody) as Partial<CompileResult> & { error?: string };
      } catch {
        // Non-JSON proxy or server response
      }

      if (!response.ok) {
        setCompileError(payload.error || `Compilation failed with status ${response.status}.`);
        return;
      }

      if (!payload.implementation || !payload.tests || !payload.securityAudit) {
        setCompileError('Compiler returned an incomplete artifact payload. Please retry.');
        return;
      }

      setResult(payload as CompileResult);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setCompileError('Compilation request timed out after 90 seconds. Please try again.');
      } else {
        const msg = err instanceof Error ? err.message : 'Network error reaching compiler endpoint.';
        setCompileError(msg);
      }
    } finally {
      clearTimeout(timeoutId);
      setIsCompiling(false);
    }
  };

  const activeOutputText = useMemo(() => {
    if (!result) return '';
    return result[activeTab] || '';
  }, [result, activeTab]);

  const handleCopy = async () => {
    if (!activeOutputText) return;
    try {
      await navigator.clipboard.writeText(activeOutputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback omitted in restricted frames
    }
  };

  const handleCopyYaml = async () => {
    if (!specText) return;
    try {
      await navigator.clipboard.writeText(specText);
      setCopiedYaml(true);
      setTimeout(() => setCopiedYaml(false), 1800);
    } catch {
      // Clipboard fallback omitted in restricted frames
    }
  };

  return (
    <section id="compiler" className="border-b border-white/[0.08] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#60A5FA]">
              Live Spec Compiler
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F4F5F7] sm:text-3xl text-balance">
              Compile .intent.yaml into Verified Production Artifacts
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
              Edit the declarative specification below and compile it server-side with Gemini to
              synthesize TypeScript code, edge-case Vitest suites, and an adversarial security
              audit.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SPEC_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedPresetId === preset.id
                    ? 'border-[#3B82F6]/60 bg-[#3B82F6]/15 text-[#93C5FD]'
                    : 'border-white/10 bg-[#111318] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Split IDE Workbench */}
        <div className="mt-8 grid grid-cols-1 items-stretch overflow-hidden rounded-lg border border-white/[0.08] bg-[#111318] lg:grid-cols-12">
          {/* Left Pane: Editable .intent.yaml Spec */}
          <div className="flex flex-col border-b border-white/[0.08] lg:col-span-5 lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0D0F13] px-4 py-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="truncate font-mono text-xs font-medium text-zinc-200">
                  {activePreset.filename}
                </span>
                <span aria-hidden="true" className="text-zinc-600">
                  ·
                </span>
                <span className="font-mono text-xs tabular-nums text-zinc-500 whitespace-nowrap shrink-0">
                  {lineCount} lines
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyYaml}
                  title="Copy .intent.yaml specification"
                  className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200 transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedYaml ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-400">Copied YAML</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy YAML</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  title="Reset specification to preset default"
                  className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200 transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="relative flex flex-1 bg-[#0B0C10]">
              <div
                aria-hidden="true"
                className="hidden sm:flex select-none flex-col border-r border-white/[0.05] bg-[#0D0F13]/70 px-3 py-4 text-right font-mono text-[12px] leading-6 tabular-nums text-zinc-600"
              >
                {Array.from({ length: lineCount }, (_, idx) => (
                  <span key={idx}>{idx + 1}</span>
                ))}
              </div>

              <label htmlFor="intent-yaml-editor" className="sr-only">
                Editable .intent.yaml specification
              </label>
              <textarea
                id="intent-yaml-editor"
                value={specText}
                onChange={(e) => setSpecText(e.target.value)}
                spellCheck={false}
                rows={22}
                className="code-scroll w-full flex-1 resize-none bg-transparent p-4 font-mono text-[12.5px] leading-6 text-zinc-200 placeholder:text-zinc-600 focus:outline-none"
                placeholder="Write your .intent.yaml specification..."
              />
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-white/[0.08] bg-[#0D0F13] px-4 py-3">
              <span className="font-mono text-xs tabular-nums text-zinc-500">
                {specText.length.toLocaleString()} chars
              </span>

              <button
                type="button"
                onClick={handleCompile}
                disabled={isCompiling || specText.trim().length < 20}
                className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isCompiling ? 'Compiling with Gemini...' : 'Compile with Gemini'}</span>
              </button>
            </div>
          </div>

          {/* Right Pane: Output Terminal */}
          <div className="flex flex-col lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0D0F13] px-3 py-2 sm:px-4">
              <div
                role="tablist"
                aria-label="Compiler output artifacts"
                className="flex flex-wrap items-center gap-1"
              >
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === tab.id
                        ? 'bg-[#1D222D] text-white'
                        : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {result && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200 transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Output Content Viewport */}
            <div className="code-scroll relative flex-1 overflow-auto bg-[#0A0B0E] p-5 min-h-[420px] max-h-[540px]">
              {compileError && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-3 rounded-md border border-red-500/30 bg-red-500/10 p-4 text-xs leading-relaxed text-red-200"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-red-100">Compilation Failed</div>
                    <p className="mt-1 text-red-200/90">{compileError}</p>
                  </div>
                </div>
              )}

              {isCompiling && (
                <div aria-live="polite" className="space-y-3">
                  <div className="text-xs font-mono text-[#60A5FA]">
                    Synthesizing TypeScript implementation, Vitest edge-case suite, and adversarial
                    security audit...
                  </div>
                  <div className="space-y-2.5 pt-2">
                    <div className="h-4 w-3/4 rounded bg-white/[0.05] animate-pulse" />
                    <div className="h-4 w-11/12 rounded bg-white/[0.04] animate-pulse" />
                    <div className="h-4 w-2/3 rounded bg-white/[0.05] animate-pulse" />
                    <div className="h-4 w-5/6 rounded bg-white/[0.04] animate-pulse" />
                    <div className="h-4 w-1/2 rounded bg-white/[0.05] animate-pulse" />
                    <div className="h-4 w-4/5 rounded bg-white/[0.04] animate-pulse" />
                    <div className="h-4 w-3/5 rounded bg-white/[0.05] animate-pulse" />
                  </div>
                </div>
              )}

              {!isCompiling && !result && !compileError && (
                <div className="flex h-full min-h-[340px] flex-col items-start justify-center max-w-lg">
                  <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                    <Terminal className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                    <span>Compiler Output Ready</span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold text-[#F4F5F7]">
                    Inspect Generated Code, Tests, and Threat Audit
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    Click <strong className="font-semibold text-zinc-200">Compile with Gemini</strong>{' '}
                    to turn your <span className="font-mono text-zinc-300">.intent.yaml</span>{' '}
                    contract into runnable TypeScript, boundary tests for every verification gate,
                    and an adversarial security review.
                  </p>
                  <button
                    type="button"
                    onClick={handleCompile}
                    className="mt-5 inline-flex items-center gap-2 rounded-md border border-white/15 bg-[#111318] px-4 py-2 text-xs font-semibold text-zinc-100 hover:border-white/30 hover:bg-[#161920] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                    <span>Run First Compilation</span>
                  </button>
                </div>
              )}

              {!isCompiling && result && (
                <div>
                  <pre className="whitespace-pre-wrap break-words font-mono text-[12.5px] leading-6 text-zinc-200">
                    <code>{activeOutputText}</code>
                  </pre>
                </div>
              )}
            </div>

            {/* Verification Gates Footer Strip */}
            {result && (
              <div className="border-t border-white/[0.08] bg-[#0D0F13] px-4 py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                  <span>{result.summary}</span>
                  <span className="font-mono tabular-nums text-zinc-500">
                    Model: {result.model}
                  </span>
                </div>

                {result.gatesChecked && result.gatesChecked.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 border-t border-white/[0.06] pt-3">
                    {result.gatesChecked.map((gate, idx) => {
                      const passed = gate.status.toUpperCase() === 'PASS';
                      return (
                        <div key={`${gate.gate}-${idx}`} className="flex items-start gap-2 text-xs">
                          {passed ? (
                            <ShieldCheck
                              className="h-3.5 w-3.5 shrink-0 text-emerald-400 mt-0.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <AlertTriangle
                              className="h-3.5 w-3.5 shrink-0 text-amber-400 mt-0.5"
                              aria-hidden="true"
                            />
                          )}
                          <div className="min-w-0">
                            <span className="font-mono text-zinc-200">{gate.gate}</span>
                            <span aria-hidden="true" className="mx-1.5 text-zinc-600">
                              ·
                            </span>
                            <span
                              className={`font-mono text-[11px] font-semibold ${
                                passed ? 'text-emerald-400' : 'text-amber-400'
                              }`}
                            >
                              {passed ? 'PASS' : 'REVIEW'}
                            </span>
                            <p className="mt-0.5 text-zinc-400 leading-snug">{gate.note}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
