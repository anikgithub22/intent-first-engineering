import { useEffect, useState, useMemo } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, AlertCircle, Search } from 'lucide-react';

interface Signatory {
  id: string;
  name: string;
  role: string;
  github: string;
  signedAt: string;
}

const LOCAL_STORAGE_KEY = 'intent_first_user_signatories_v1';

const FALLBACK_PIONEERS: Signatory[] = [
  {
    id: 'sig-000',
    name: 'Aniket Kumar',
    role: 'Creator & Lead Author',
    github: 'aniketkumar',
    signedAt: '2026-11-15T10:00:00.000Z',
  },
];

function normalizeGithubHandle(input: string): string {
  return input
    .trim()
    .replace(/^https?:\/\/(?:www\.)?github\.com\//i, '')
    .replace(/^github\.com\//i, '')
    .replace(/^@+/, '')
    .replace(/\/.*$/, '')
    .trim();
}

function readLocalSignatories(): Signatory[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Signatory[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalSignatory(entry: Signatory): void {
  try {
    const current = readLocalSignatories().filter(
      (item) => item.github.toLowerCase() !== entry.github.toLowerCase(),
    );
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify([entry, ...current]));
  } catch {
    // Ignore storage quota restrictions
  }
}

function mergeSignatories(primary: Signatory[], secondary: Signatory[]): Signatory[] {
  const seen = new Set<string>();
  const merged: Signatory[] = [];
  for (const item of [...primary, ...secondary]) {
    const key = item.github.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }
  return merged;
}

function formatSignedDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return 'Dec 2026';
  }
}

export function SignatoryWall() {
  const [signatories, setSignatories] = useState<Signatory[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState<string>('');
  const [role, setRole] = useState<string>('');
  const [github, setGithub] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const localEntries = readLocalSignatories();

    async function loadSignatories() {
      try {
        const res = await fetch('/api/signatories');
        const raw = await res.text();
        let data: { signatories?: Signatory[]; error?: string } = {};
        try {
          data = JSON.parse(raw) as { signatories?: Signatory[]; error?: string };
        } catch {
          throw new Error('Server returned an unexpected response while loading signatories.');
        }
        if (!res.ok) {
          throw new Error(data.error || 'Failed to load signatories.');
        }
        if (active && Array.isArray(data.signatories)) {
          setSignatories(mergeSignatories(data.signatories, localEntries));
        }
      } catch (err) {
        if (active) {
          if (localEntries.length > 0) {
            setSignatories(mergeSignatories(localEntries, FALLBACK_PIONEERS));
          } else {
            setLoadError(err instanceof Error ? err.message : 'Unable to load signatories.');
          }
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }
    loadSignatories();
    return () => {
      active = false;
    };
  }, []);

  const filteredSignatories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return signatories;
    return signatories.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.github.toLowerCase().includes(q),
    );
  }, [signatories, searchQuery]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);
    setSubmitSuccess(null);

    const trimmedName = name.trim();
    const trimmedRole = role.trim();
    const cleanGithub = normalizeGithubHandle(github);

    if (trimmedName.length < 2) {
      setSubmitError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (trimmedRole.length < 2) {
      setSubmitError('Please enter your role or title.');
      return;
    }
    if (!/^[a-zA-Z0-9_](?:[a-zA-Z0-9_-]{0,37}[a-zA-Z0-9_])?$/.test(cleanGithub)) {
      setSubmitError('Enter a valid GitHub handle (e.g. octocat or @octocat).');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/signatories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          role: trimmedRole,
          github: cleanGithub,
        }),
      });
      const raw = await res.text();
      let payload: { signatory?: Signatory; error?: string } = {};
      try {
        payload = JSON.parse(raw) as { signatory?: Signatory; error?: string };
      } catch {
        // Non-JSON error response
      }
      if (!res.ok || !payload.signatory) {
        setSubmitError(payload.error || 'Could not record signature.');
        return;
      }

      const signed = payload.signatory;
      writeLocalSignatory(signed);
      setSignatories((prev) => mergeSignatories([signed], prev));
      setSearchQuery('');
      setName('');
      setRole('');
      setGithub('');
      setSubmitSuccess(
        `Signed as ${signed.name} (@${signed.github}). Added to Manifesto Signatories.`,
      );
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Network error submitting signature.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="signatories" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Sign Manifesto Form */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-[#60A5FA]">
              Manifesto Signatory Wall
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F4F5F7] sm:text-3xl text-balance">
              Co-Sign the Intent-First Standard
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Add your name alongside engineers, architects, and founders replacing sprint ceremony
              with executable intent and continuous verification.
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-7 space-y-4 rounded-lg border border-white/[0.08] bg-[#111318] p-6"
            >
              <div>
                <label htmlFor="sig-name" className="block text-xs font-medium text-zinc-300">
                  Full Name
                </label>
                <input
                  id="sig-name"
                  name="name"
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ada Lovelace"
                  className="mt-1.5 w-full rounded-md border border-white/10 bg-[#0A0B0E] px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder:text-zinc-600 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="sig-role" className="block text-xs font-medium text-zinc-300">
                  Role / Title
                </label>
                <input
                  id="sig-role"
                  name="role"
                  type="text"
                  required
                  maxLength={80}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Staff Infrastructure Engineer"
                  className="mt-1.5 w-full rounded-md border border-white/10 bg-[#0A0B0E] px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder:text-zinc-600 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="sig-github" className="block text-xs font-medium text-zinc-300">
                  GitHub Handle
                </label>
                <div className="relative mt-1.5">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-mono text-sm text-zinc-500"
                  >
                    @
                  </span>
                  <input
                    id="sig-github"
                    name="github"
                    type="text"
                    required
                    maxLength={40}
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    placeholder="octocat"
                    className="w-full rounded-md border border-white/10 bg-[#0A0B0E] py-2.5 pl-8 pr-3.5 font-mono text-sm text-[#F4F5F7] placeholder:text-zinc-600 focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              {submitSuccess && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200"
                >
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{submitSuccess}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-md bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
              >
                {isSubmitting ? 'Recording Signature...' : 'Sign the Manifesto'}
              </button>
            </form>
          </div>

          {/* Right Column: Manifesto Signatories List */}
          <div className="lg:col-span-7">
            <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-baseline gap-2.5">
                <h3 className="font-display text-lg font-semibold text-[#F4F5F7]">
                  Manifesto Signatories
                </h3>
                <span className="font-mono text-xs tabular-nums text-zinc-400">
                  {signatories.length} signed
                </span>
              </div>

              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500"
                  aria-hidden="true"
                />
                <label htmlFor="signatory-search" className="sr-only">
                  Filter signatories
                </label>
                <input
                  id="signatory-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by name, role, or handle"
                  className="w-full rounded-md border border-white/10 bg-[#111318] py-1.5 pl-8 pr-3 text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            {isLoading && (
              <div className="mt-4 space-y-3">
                {Array.from({ length: 5 }, (_, idx) => (
                  <div
                    key={idx}
                    className="h-14 rounded-md border border-white/[0.06] bg-[#111318] animate-pulse"
                  />
                ))}
              </div>
            )}

            {!isLoading && loadError && (
              <div
                role="alert"
                className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200"
              >
                {loadError}
              </div>
            )}

            {!isLoading && !loadError && filteredSignatories.length === 0 && (
              <div className="mt-6 rounded-md border border-white/[0.06] bg-[#111318] p-6 text-center text-sm text-zinc-400">
                No signatories match &ldquo;{searchQuery}&rdquo;.
              </div>
            )}

            {!isLoading && !loadError && filteredSignatories.length > 0 && (
              <ul className="divide-y divide-white/[0.07]">
                {filteredSignatories.map((person) => (
                  <li
                    key={person.id}
                    className="flex flex-col gap-1.5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-sm font-semibold text-[#F4F5F7]">
                          {person.name}
                        </span>
                        <span aria-hidden="true" className="text-zinc-600">
                          &mdash;
                        </span>
                        <span className="text-xs text-zinc-400">{person.role}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs shrink-0">
                      <a
                        href={`https://github.com/${encodeURIComponent(person.github)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[#60A5FA] hover:text-[#93C5FD] transition-colors"
                      >
                        <span>@{person.github}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                      <span aria-hidden="true" className="text-zinc-700">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-zinc-500">
                        {formatSignedDate(person.signedAt)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
