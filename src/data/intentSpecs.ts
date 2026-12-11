export interface Principle {
  index: string;
  title: string;
  description: string;
  replaces: string;
}

export interface SpecPreset {
  id: string;
  label: string;
  filename: string;
  spec: string;
}

export interface ComparisonModeData {
  id: 'scrum' | 'intent';
  label: string;
  cadence: string;
  primaryArtifact: string;
  bottleneck: string;
  summary: string;
  stages: Array<{
    step: string;
    title: string;
    detail: string;
    duration: string;
  }>;
  characteristics: Array<{
    dimension: string;
    value: string;
  }>;
}

export const CORE_PRINCIPLES: Principle[] = [
  {
    index: '01.',
    title: 'Intent is the Real Source Code',
    description:
      'Specifications and guardrails endure; code is fast and regenerable. Durable behavioral contracts, invariants, and constraints become the true primary source.',
    replaces: 'Ephemeral Jira tickets and stale wikis',
  },
  {
    index: '02.',
    title: 'Eliminate the Estimation Theater',
    description:
      'Replace story points with unambiguous edge cases and acceptance criteria. Stop debating typing velocity when synthesis happens in seconds.',
    replaces: 'Bi-weekly grooming and velocity points',
  },
  {
    index: '03.',
    title: 'Verification is the New Bottleneck',
    description:
      'Protect deep human review and enforce automated security and mutation gates. Proving correctness under adversarial conditions is where rigor lives.',
    replaces: 'Manual end-of-sprint QA freezes',
  },
  {
    index: '04.',
    title: 'Shrink the Loop to Hours, Not Weeks',
    description:
      'Ship small verified increments daily behind feature flags. Eliminate 14-day batch delays between customer insight and live production learning.',
    replaces: 'Two-week release trains and demo Fridays',
  },
  {
    index: '05.',
    title: 'Collapse Handoffs into Full-Stack Ownership',
    description:
      'Empower Product Engineers from user problem to live telemetry. Eliminate translation loss across disconnected PM, frontend, backend, and QA queues.',
    replaces: 'Multi-team ticket queues and siloed handoffs',
  },
  {
    index: '06.',
    title: 'Govern the Guardrails, Not Every Keystroke',
    description:
      'Humans design boundaries and evaluation harnesses; agents execute inside them. Enforce cryptographic, type, and blast-radius policies at system edges.',
    replaces: 'Nitpicky style-only pull request reviews',
  },
  {
    index: '07.',
    title: 'Audit Prompts and Pipelines Alongside Code',
    description:
      'Treat escaped bugs as spec or prompt blind spots and upgrade them continuously. Version compiler schemas, model instructions, and evals in Git.',
    replaces: 'Unversioned ad-hoc prompt copy-pasting',
  },
  {
    index: '08.',
    title: 'Measure Customer Impact, Never Raw Output',
    description:
      'Track Idea-to-Production Lead Time and Reliability, never lines of code. Evaluate teams on solved user problems and defect escape rate.',
    replaces: 'LOC counts and PR volume dashboards',
  },
];

export const COMPARISON_MODES: Record<'scrum' | 'intent', ComparisonModeData> = {
  scrum: {
    id: 'scrum',
    label: 'Legacy 2-Week Scrum',
    cadence: '14-day fixed batch cycle',
    primaryArtifact: 'Fragmented tickets & story-point estimates',
    bottleneck: 'Handoff latency, merge queues & manual QA freeze',
    summary:
      'Designed when human typing was the scarcest resource. Engineers spend 40% of their cycle translating ambiguous tickets, defending story points, and waiting on end-of-sprint demos.',
    stages: [
      {
        step: '01',
        title: 'Grooming & Story Points',
        detail: 'Translate product ideas into ticket factories and debate Fibonacci estimates.',
        duration: 'Days 1–2',
      },
      {
        step: '02',
        title: 'Siloed Ticket Factory',
        detail: 'Frontend, backend, and infra work asynchronously across disconnected branches.',
        duration: 'Days 3–9',
      },
      {
        step: '03',
        title: 'QA Freeze & Merge Conflicts',
        detail: 'Manual regression testing catches spec drift days before the sprint closes.',
        duration: 'Days 10–12',
      },
      {
        step: '04',
        title: 'End-of-Sprint Demo',
        detail: 'Stakeholders finally see working software two weeks after intent was formed.',
        duration: 'Days 13–14',
      },
    ],
    characteristics: [
      { dimension: 'Source of Truth', value: 'Scattered across Jira, Slack threads, and PR comments' },
      { dimension: 'Verification Timing', value: 'Retroactive manual QA at end of sprint' },
      { dimension: 'Change Cost', value: 'Re-plan next sprint or break scope lock' },
      { dimension: 'Telemetry Loop', value: 'Delayed 2–4 weeks post-ideation' },
    ],
  },
  intent: {
    id: 'intent',
    label: 'Intent-First Loop',
    cadence: 'Continuous spec-to-canary loop',
    primaryArtifact: 'Versioned .intent.yaml contracts & verification gates',
    bottleneck: 'Specification clarity & adversarial edge-case coverage',
    summary:
      'Engineered for the Gemini era where synthesis is instantaneous. Engineers author unambiguous .intent.yaml specs, pass automated verification gates, and monitor live telemetry.',
    stages: [
      {
        step: '01',
        title: 'Author .intent.yaml Spec',
        detail: 'Declare problem context, domain invariants, and explicit security guardrails.',
        duration: '00:00–00:10',
      },
      {
        step: '02',
        title: 'Gemini Synthesis Pass',
        detail: 'Compile typed implementation, boundary tests, and adversarial threat audit.',
        duration: '00:10–00:12',
      },
      {
        step: '03',
        title: 'Automated Verification Gates',
        detail: 'Run deterministic property tests, idempotency checks, and security gates.',
        duration: '00:12–00:18',
      },
      {
        step: '04',
        title: 'Feature Flag & Live Telemetry',
        detail: 'Promote verified artifact to progressive traffic with automated rollback bounds.',
        duration: '00:18–00:30',
      },
    ],
    characteristics: [
      { dimension: 'Source of Truth', value: 'Executable .intent.yaml specs committed in Git' },
      { dimension: 'Verification Timing', value: 'Continuous pre-merge gates & adversarial audit' },
      { dimension: 'Change Cost', value: 'Edit 3 lines of spec, recompile and re-verify in seconds' },
      { dimension: 'Telemetry Loop', value: 'Minutes from spec commit to live telemetry' },
    ],
  },
};

export const SPEC_PRESETS: SpecPreset[] = [
  {
    id: 'upi-refund-webhook',
    label: 'UPI Refund Webhook Handler',
    filename: 'upi-refund-webhook.intent.yaml',
    spec: `intent: real_time_upi_refund_webhook_handler
version: 1.0
owner: payments-settlement-core

problem_context:
  summary: >
    Ingest asynchronous NPCI / PSP UPI refund settlement webhooks
    (refund.processed, refund.failed, refund.reversed) at up to 3,000 req/s
    with strict at-least-once idempotency and zero double-refunding of merchant ledgers.
  runtime: node22_typescript
  sla_latency_p99_ms: 75

input_contract:
  headers:
    - x-upi-signature: hmac_sha256_hex
    - x-upi-timestamp: unix_epoch_seconds
  payload:
    refund_id: string (uuid_v4)
    utr_number: string (12_digit_alphanumeric)
    original_txn_id: string
    status: enum [refund.processed, refund.failed, refund.reversed]
    refund_amount_paise: integer (> 0)
    currency: literal "INR"
    vpa_hash: string (sha256_hex)

security_guardrails:
  - Verify HMAC-SHA256 signature using constant-time timingSafeEqual over raw request bytes.
  - Reject webhook timestamps skewed more than 300 seconds from server UTC to block replay attacks.
  - Enforce atomic idempotency lock on refund_id + utr_number (24-hour TTL) before mutating ledger balances.
  - Never log raw customer VPA strings, bank account identifiers, or webhook signing secrets.
  - Enforce refund_amount_paise <= remaining_refundable_paise invariant inside ledger transaction.

verification_gates:
  - gate: constant_time_signature_validation
    expect: invalid or tampered x-upi-signature returns HTTP 401 before touching database
  - gate: replay_window_enforcement
    expect: timestamp older than 300s returns HTTP 400 and increments replay_rejected counter
  - gate: concurrent_duplicate_delivery
    expect: 10 parallel identical refund_id deliveries result in exactly 1 ledger settlement entry
  - gate: over_refund_prevention
    expect: refund_amount_paise exceeding original transaction balance rejects with HTTP 409
  - gate: zero_or_negative_paise_rejection
    expect: refund_amount_paise <= 0 fails contract validation with HTTP 422`,
  },
  {
    id: 'tenant-rate-limiter',
    label: 'Multi-Tenant Rate Limiter',
    filename: 'tenant-rate-limiter.intent.yaml',
    spec: `intent: multi_tenant_token_bucket_limiter
version: 1.0
owner: edge-gateway

problem_context:
  summary: >
    Protect downstream API clusters from noisy-neighbor traffic spikes using
    a sliding-window token bucket partitioned by tenant_id and tier quota.
  runtime: node22_typescript
  fail_mode: fail_closed_for_auth_tiers_fail_open_for_public

security_guardrails:
  - Sanitize tenant_id to alphanumeric/hyphen identifiers to prevent cache-key injection.
  - Enforce atomic read-decrement-write semantics to prevent burst race bypasses.
  - Emit standard RateLimit-Limit, RateLimit-Remaining, and Retry-After headers without leaking internal cluster topology.

verification_gates:
  - gate: burst_boundary_precision
    expect: exactly N requests succeed within window and request N+1 returns HTTP 429
  - gate: tenant_isolation
    expect: exhausted quota on tenant_a never throttles tenant_b
  - gate: clock_skew_resilience
    expect: negative elapsed delta clamps cleanly to zero refill without NaN tokens`,
  },
  {
    id: 'order-state-machine',
    label: 'Idempotent Order State Machine',
    filename: 'order-state-machine.intent.yaml',
    spec: `intent: idempotent_order_state_machine
version: 1.0
owner: fulfillment-core

problem_context:
  summary: >
    Manage deterministic order lifecycle transitions (pending -> authorized ->
    captured -> fulfilled | cancelled | refunded) with optimistic concurrency control.
  runtime: node22_typescript

security_guardrails:
  - Reject any non-declared state transition (e.g., pending -> fulfilled or refunded -> authorized).
  - Require optimistic version lock (expected_version) on every state mutation.
  - Append immutable audit trail entry containing actor_id, transition, and monotonic timestamp.

verification_gates:
  - gate: invalid_transition_rejection
    expect: skipping authorization throws IllegalStateTransitionError with HTTP 409
  - gate: stale_version_conflict
    expect: concurrent updates with matching expected_version allow only 1 commit
  - gate: idempotent_retry_safety
    expect: replaying identical transition with matching command_id returns prior committed state`,
  },
];
