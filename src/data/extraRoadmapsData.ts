import type { Roadmap, RoadmapKind, RoadmapNode, ResourceLink, TopicFlashcard } from '../types/trailmap';

interface MilestoneSpec {
  title: string;
  desc: string;
  subs: [string, string, ('recommended' | 'alternative' | 'optional')?][];
  beginner?: boolean;
  snippet?: string;
  url?: string;
}

function buildExtraNodes(slug: string, milestones: MilestoneSpec[]): RoadmapNode[] {
  const nodes: RoadmapNode[] = [];
  milestones.forEach((m, idx) => {
    const sec = idx + 1;
    const pId = `${slug}-m${sec}`;
    const q = encodeURIComponent(`${m.title} guide`);
    const baseUrl = m.url || `https://developer.mozilla.org/en-US/search?q=${q}`;
    const mkRes = (t: string, url: string): ResourceLink[] => [
      { title: `${t} — Official Reference`, url, type: 'docs', free: true },
      { title: `Practical Guide: ${t}`, url: `https://roadmap.sh/${slug}`, type: 'article', free: true },
      { title: `Hands-On Lab: ${t}`, url: `https://github.com/topics/${encodeURIComponent(slug)}`, type: 'interactive', free: true },
    ];
    const mkCards = (t: string, d: string, snip?: string): TopicFlashcard[] => [
      { question: `What problem does "${t}" solve in ${slug.replace(/-/g, ' ')}?`, answer: d, codeSnippet: snip },
      { question: `How do you verify "${t}" works reliably in production?`, answer: `Write a focused automated test or reproducible check around ${t} and monitor edge cases.` },
    ];

    nodes.push({
      id: pId,
      title: m.title,
      description: m.desc,
      tier: 'primary',
      sectionOrder: sec,
      recommendation: 'recommended',
      beginnerFriendly: m.beginner ?? idx < 3,
      estimatedHours: 4,
      snippet: m.snippet,
      resources: mkRes(m.title, baseUrl),
      flashcards: mkCards(m.title, m.desc, m.snippet),
    });

    m.subs.forEach(([st, sd, rec], sIdx) => {
      nodes.push({
        id: `${pId}-s${sIdx + 1}`,
        title: st,
        description: sd,
        tier: 'subtopic',
        sectionOrder: sec,
        branchSide: sIdx % 2 === 0 ? 'left' : 'right',
        recommendation: rec ?? 'recommended',
        beginnerFriendly: m.beginner ?? idx < 3,
        estimatedHours: 2,
        resources: mkRes(st, baseUrl),
        flashcards: mkCards(st, sd),
      });
    });
  });
  return nodes;
}

function makeExtraRoadmap(
  slug: string,
  title: string,
  kind: RoadmapKind,
  category: string,
  tagline: string,
  milestones: MilestoneSpec[],
  relatedSlugs: string[],
  opts?: { isNew?: boolean; isPopular?: boolean; weeks?: number }
): Roadmap {
  return {
    slug,
    title,
    kind,
    category,
    tagline,
    description: `${tagline} Explore interactive nodes, study curated docs, save personal notes, and track your completion step-by-step.`,
    isNew: opts?.isNew,
    isPopular: opts?.isPopular,
    hasBeginnerTrack: true,
    estimatedWeeks: opts?.weeks ?? Math.max(3, milestones.length * 2),
    relatedSlugs,
    nodes: buildExtraNodes(slug, milestones),
    faqs: [
      {
        question: `Who is the ${title} trail designed for?`,
        answer: `Developers and engineers looking for a structured, no-fluff path through ${title} with clear fundamentals before advanced tooling.`,
      },
      {
        question: `How should I practice ${title} while studying?`,
        answer: `Mark 2–3 nodes as Learning, build one mini project applying those exact concepts, and test yourself with the Quick Check flashcards.`,
      },
    ],
  };
}

export const EXTRA_ROADMAPS: Roadmap[] = [
  // =========================================================================
  // MISSING ROLE-BASED ROADMAPS (8) -> Completes all 31 roadmap.sh roles!
  // =========================================================================
  makeExtraRoadmap(
    'ai-engineer',
    'AI Engineer',
    'role',
    'AI & Agents',
    'Build production applications powered by LLMs, RAG, tools, evals, and AI infrastructure.',
    [
      {
        title: 'AI Engineering Foundations & LLM APIs',
        desc: 'Understand transformers, tokens, temperature, streaming SSE responses, and structured JSON outputs.',
        subs: [
          ['Tokens, Context Windows & Pricing', 'Measure prompt + output token budgets, latency TTFT, and model tier trade-offs.'],
          ['Structured Outputs & Function Calling', 'Force reliable JSON Schema responses instead of brittle regex text parsing.'],
        ],
        snippet: 'const res = await client.responses.create({\n  model: "gpt-5",\n  input: prompt,\n  text: { format: { type: "json_schema", schema } }\n});',
        url: 'https://platform.openai.com/docs',
      },
      {
        title: 'Prompt & Context Engineering',
        desc: 'System instructions, few-shot grounding, compaction, prompt caching, and preventing context rot.',
        subs: [
          ['Few-Shot & Chain-of-Thought', 'Anchor edge cases with 2–4 crisp input/output examples.'],
          ['Prompt Caching & Compaction', 'Keep static instructions at the top of the prompt to maximize KV cache hits.'],
        ],
      },
      {
        title: 'Embeddings, Vector DBs & RAG',
        desc: 'Chunking strategies, hybrid BM25 + dense vector search, reranking, and grounded citations.',
        subs: [
          ['Chunking & Metadata Filtering', 'Split documents on semantic headings and attach tenant/ACL filters before similarity search.'],
          ['Hybrid Search & Rerankers', 'Combine keyword exact match with vector embeddings and cross-encoder reranking.'],
        ],
      },
      {
        title: 'AI Agents & MCP Tooling',
        desc: 'Design bounded Reason-Act-Observe loops, human-in-the-loop approvals, and Model Context Protocol servers.',
        subs: [
          ['Model Context Protocol (MCP)', 'Expose tools, resources, and prompts cleanly across clients and IDEs.'],
          ['Guardrails & Sandboxing', 'Validate tool arguments and isolate shell/network execution boundaries.'],
        ],
      },
      {
        title: 'Evals, Observability & Safety',
        desc: 'Build golden test datasets, LLM-as-a-Judge graders, trace spans, and prompt-injection defenses.',
        subs: [
          ['Automated Eval Suites', 'Run deterministic + semantic assertions on every prompt or model change before shipping.'],
          ['Cost, Latency & Drift Tracing', 'Log token usage, tool failures, and user feedback per trace ID.'],
        ],
      },
    ],
    ['ai-agents', 'prompt-engineering', 'codex', 'claude-code', 'ai-red-teaming', 'inference-engineering'],
    { isPopular: true, isNew: true, weeks: 16 }
  ),

  makeExtraRoadmap(
    'forward-deployed-engineer',
    'Forward Deployed Engineer',
    'role',
    'AI & Agents',
    'Embed directly with customers to ship bespoke production integrations, data pipelines, and rapid prototypes.',
    [
      {
        title: 'Customer Discovery & Ambiguity Framing',
        desc: 'Shadow real workflows, spot manual bottlenecks, and turn messy business pain into crisp technical specs.',
        subs: [
          ['Rapid Prototyping (48h PoCs)', 'Build thin vertical slices with real customer data—not slide decks.'],
          ['Stakeholder Communication', 'Translate latency, data quality, and security constraints clearly for non-engineers.'],
        ],
      },
      {
        title: 'Enterprise Data & API Integration',
        desc: 'ETL connectors, webhooks, SSO/SAML, RBAC permissions, and resilient retry pipelines.',
        subs: [
          ['Messy Data Wrangling', 'Handle inconsistent schemas, PDFs, legacy SQL, and rate-limited partner APIs.'],
          ['Field Observability & Debugging', 'Ship structured logs and audit trails so production issues diagnose in minutes.'],
        ],
      },
      {
        title: 'Productizing Bespoke Solutions',
        desc: 'Extract repeatable patterns from field deployments back into core reusable platform features.',
        subs: [
          ['Clean Handoffs & Runbooks', 'Document operational alerts and SLAs cleanly before moving to the next launch.'],
          ['Security & Compliance Readiness', 'Data residency, PII redaction, and VPC deployment basics.'],
        ],
      },
    ],
    ['ai-engineer', 'fullstack', 'data-engineer', 'devrel'],
    { isNew: true, weeks: 14 }
  ),

  makeExtraRoadmap(
    'inference-engineering',
    'Inference Engineering',
    'role',
    'AI & Agents',
    'Optimize LLM/ML serving for lowest latency, highest GPU utilization, and predictable token economics.',
    [
      {
        title: 'Transformer Compute & Memory Math',
        desc: 'Prefill (compute-bound) vs Decode (memory-bandwidth-bound), arithmetic intensity, and FLOPs vs HBM.',
        subs: [
          ['KV Cache Mechanics', 'Calculate KV memory footprint per token/batch and use PagedAttention to stop fragmentation.'],
          ['Latency Metrics (TTFT & ITL)', 'Measure Time-to-First-Token, Inter-Token Latency, and goodput under SLA constraints.'],
        ],
      },
      {
        title: 'Serving Engines & Batching',
        desc: 'Continuous/in-flight batching, chunked prefill, vLLM, SGLang, and TensorRT-LLM.',
        subs: [
          ['Quantization (FP8, AWQ, INT4)', 'Shrink memory footprint and double decode throughput while auditing accuracy drops.'],
          ['Speculative Decoding', 'Use lightweight draft models or MTP heads to verify multiple tokens in one forward pass.'],
        ],
      },
      {
        title: 'Distributed Parallelism & Routing',
        desc: 'Tensor vs Pipeline vs Expert parallelism (MoE), prefix-aware load balancing, and autoscaling GPUs.',
        subs: [
          ['Prefix Cache Routing', 'Route requests sharing system prompts to warm KV workers.'],
          ['Disaggregated Prefill / Decode', 'Separate compute-heavy prefill pools from latency-sensitive decode nodes.'],
        ],
      },
    ],
    ['ai-engineer', 'mlops', 'system-design', 'kubernetes'],
    { isNew: true, weeks: 14 }
  ),

  makeExtraRoadmap(
    'machine-learning',
    'Machine Learning',
    'role',
    'Data & ML',
    'Master classical ML, feature engineering, neural networks, optimization, and rigorous evaluation.',
    [
      {
        title: 'Math & Python Data Stack',
        desc: 'Vectors/matrices, gradients, probability distributions, NumPy, Pandas, and clean train/val/test splits.',
        subs: [
          ['Preventing Data Leakage', 'Fit scalers, encoders, and imputers strictly inside training folds.'],
          ['Exploratory Data Analysis', 'Inspect class imbalance, outliers, and target correlations before modeling.'],
        ],
      },
      {
        title: 'Classical ML & Gradient Boosting',
        desc: 'Linear/logistic regression, regularization (L1/L2), SVMs, Random Forests, XGBoost/LightGBM.',
        subs: [
          ['Cross-Validation & Tuning', 'Stratified K-Fold, time-series splits, and Optuna hyperparameter search.'],
          ['Evaluation Beyond Accuracy', 'ROC-AUC, PR-AUC, F1, log-loss, and calibration curves.'],
        ],
      },
      {
        title: 'Deep Learning with PyTorch',
        desc: 'Autograd, backprop, CNNs, Transformers, AdamW, mixed precision, and regularization.',
        subs: [
          ['Training Diagnostics', 'Debug vanishing gradients, learning-rate schedules, and overfitting early.'],
          ['Fine-Tuning & Exporting', 'LoRA/PEFT tuning, ONNX exports, and reproducible weights.'],
        ],
      },
    ],
    ['ai-data-scientist', 'python', 'mlops', 'ai-engineer'],
    { isPopular: true, weeks: 20 }
  ),

  makeExtraRoadmap(
    'network-engineer',
    'Network Engineer',
    'role',
    'Cloud & Infrastructure',
    'Design, secure, and troubleshoot enterprise & cloud networks: routing, switching, DNS, and packets.',
    [
      {
        title: 'OSI / TCP-IP & Subnetting',
        desc: 'IPv4/IPv6 CIDR math, ARP, MAC tables, VLANs (802.1Q), and packet encapsulation.',
        subs: [
          ['Routing Protocols (OSPF & BGP)', 'Autonomous systems, route advertisements, Anycast, and path selection.'],
          ['Packet Capture (tcpdump / Wireshark)', 'Inspect SYN retransmits, MTU fragmentation, and TLS alerts directly on the wire.'],
        ],
      },
      {
        title: 'Cloud Networking, Firewalls & Load Balancing',
        desc: 'VPCs, NAT gateways, VPN/WireGuard tunnels, L4 vs L7 proxies, and DDoS mitigation.',
        subs: [
          ['DNS, DHCP & Zero-Trust NACLs', 'Split-horizon DNS, DNSSEC, and micro-segmented security groups.'],
          ['Network Automation (Netmiko / Ansible)', 'Manage switch/router configs via GitOps instead of fragile manual SSH edits.'],
        ],
      },
    ],
    ['linux', 'devops', 'cyber-security', 'cloudflare'],
    { weeks: 16 }
  ),

  makeExtraRoadmap(
    'seo',
    'SEO Specialist',
    'role',
    'Product & Docs',
    'Drive compounding organic growth with technical crawlability, search intent architecture, and Core Web Vitals.',
    [
      {
        title: 'How Search Engines Crawl & Index',
        desc: 'Robots.txt, XML sitemaps, canonical tags, HTTP status codes, and rendering JS cleanly.',
        subs: [
          ['Core Web Vitals & Page Experience', 'Improve LCP, INP, CLS, and mobile usability so pages rank and convert.'],
          ['Structured Data (JSON-LD)', 'Add Article, FAQ, Product, and Breadcrumb Schema.org markup cleanly.'],
        ],
      },
      {
        title: 'Search Intent & Content Architecture',
        desc: 'Topic clusters, internal linking, keyword cannibalization fixes, and Search Console diagnostics.',
        subs: [
          ['Programmatic & Docs SEO', 'Clean URL slugs, semantic H1-H3 hierarchies, and high-signal meta titles.'],
          ['Analytics & Conversion Tracking', 'Measure organic signups and retention rather than vanity impressions alone.'],
        ],
      },
    ],
    ['frontend', 'html', 'frontend-performance', 'product-manager'],
    { weeks: 8 }
  ),

  makeExtraRoadmap(
    'product-design',
    'Product Design',
    'role',
    'Design & Product',
    'Bridge user needs, visual craft, design systems, and business strategy to craft products people love.',
    [
      {
        title: 'Problem Framing & User Flows',
        desc: 'Translate product goals into clear task flows, edge-case states (empty/loading/error), and wireframes.',
        subs: [
          ['Visual Hierarchy & Typography', 'Spacing rhythms, contrast ratios, scannable layouts, and microcopy.'],
          ['Interactive Figma Prototyping', 'Variables, auto-layout, component variants, and clickable user-test prototypes.'],
        ],
      },
      {
        title: 'Design Systems & Engineering Handoff',
        desc: 'Tokenize colors/radii/elevation, document component states, and partner smoothly with frontend devs.',
        subs: [
          ['Accessibility & Inclusive Design', 'Keyboard focus flows, WCAG AA contrast, and screen-reader order.'],
          ['Metrics & Iteration', 'Analyze funnel drop-offs and run qualitative usability tests after launch.'],
        ],
      },
    ],
    ['ux-design', 'design-system', 'product-manager', 'frontend'],
    { weeks: 12 }
  ),

  makeExtraRoadmap(
    'bi-analyst',
    'BI Analyst',
    'role',
    'Data & Analytics',
    'Transform warehouse tables into trusted metrics layers, executive dashboards, and self-serve reporting.',
    [
      {
        title: 'Dimensional Modeling & SQL',
        desc: 'Fact vs dimension tables, slowly changing dimensions, grain alignment, and clean SQL views.',
        subs: [
          ['Semantic Metrics Layer', 'Define revenue, churn, and active users once so every team sees identical numbers.'],
          ['Dashboard Tools (Power BI / Looker / Tableau)', 'Drill-downs, row-level security, and fast incremental refreshes.'],
        ],
      },
      {
        title: 'Executive Storytelling & Governance',
        desc: 'Design uncluttered KPI scorecards, clear annotations, and automated data freshness alerts.',
        subs: [
          ['DAX & Calculated Measures', 'Year-over-year comparisons, moving averages, and cohort retention tables.'],
          ['Stakeholder Alignment', 'Replace ad-hoc CSV requests with self-serve certified datasets.'],
        ],
      },
    ],
    ['data-analyst', 'power-bi', 'sql', 'data-engineer'],
    { weeks: 12 }
  ),

  // =========================================================================
  // MISSING SKILL-BASED ROADMAPS (AI, CODEX, CLAUDE CODE, LANGUAGES, INFRA)
  // =========================================================================
  makeExtraRoadmap(
    'codex',
    'OpenAI Codex',
    'skill',
    'AI & Agents',
    'Master OpenAI Codex CLI & cloud coding workflows: sandboxing, AGENTS.md, diffs, and automated test loops.',
    [
      {
        title: 'Codex CLI & Cloud Environment Setup',
        desc: 'Install Codex CLI, configure auth/profiles, and understand local vs cloud sandboxed execution.',
        subs: [
          ['Approval & Sandbox Modes', 'Choose between suggest, auto-edit, and full-auto sandboxed execution safely.'],
          ['`AGENTS.md` & `config.toml`', 'Give Codex persistent repo conventions, build commands, and test instructions.'],
        ],
        snippet: '# Project instructions in AGENTS.md\n## Verify before finishing\n- Run `npm run build` and `npm test`',
        url: 'https://developers.openai.com/codex',
      },
      {
        title: 'Codebase Exploration & Multi-File Edits',
        desc: 'Scope clear tasks, pass exact file paths/specs, and inspect unified git diffs calmly.',
        subs: [
          ['Git Worktrees & Parallel Tasks', 'Run isolated Codex tasks in separate branches/worktrees without colliding edits.'],
          ['MCP Tool Connections', 'Connect docs, browsers, and internal APIs safely via MCP servers.'],
        ],
      },
      {
        title: 'Verification Loops & PR Readiness',
        desc: 'Pair Codex with strict TypeScript, linters, and Playwright/Vitest suites so changes self-verify.',
        subs: [
          ['Reviewing Diffs Like a Senior Dev', 'Check edge cases, security boundaries, and rollback safety before merging.'],
          ['Automating Repetitive Refactors', 'Batch migrations, test generation, and bug triage cleanly.'],
        ],
      },
    ],
    ['claude-code', 'ai-agents', 'vibe-coding', 'git-github'],
    { isNew: true, isPopular: true, weeks: 3 }
  ),

  makeExtraRoadmap(
    'claude-code',
    'Claude Code',
    'skill',
    'AI & Agents',
    'Ship faster with agentic terminal coding: CLAUDE.md memory, slash commands, hooks, subagents, and safe diffs.',
    [
      {
        title: 'CLI Setup, Modes & Context Hygiene',
        desc: 'Install Claude Code, switch Plan vs Edit modes, use `/compact` & `/clear` to keep context crisp.',
        subs: [
          ['`CLAUDE.md` Memory Files', 'Document repo architecture, test commands, and style invariants once for every session.'],
          ['Permissions & Sandboxing', 'Scope bash/write/MCP permissions deliberately so destructive commands stay gated.'],
        ],
        snippet: '# CLAUDE.md\nAlways run `npm run lint && npm test` before reporting task completion.',
        url: 'https://docs.anthropic.com/en/docs/claude-code/overview',
      },
      {
        title: 'Slash Commands, Hooks & Subagents',
        desc: 'Automate repetitive workflows with custom `.claude/commands/`, PreToolUse hooks, and parallel subagents.',
        subs: [
          ['MCP Server Integration', 'Give the agent read/test access to docs, databases, or browser DevTools.'],
          ['Test-Driven Agent Loops', 'Write failing tests first, let the agent implement, and iterate until green.'],
        ],
      },
    ],
    ['codex', 'grok-build', 'vibe-coding', 'ai-agents'],
    { isNew: true, isPopular: true, weeks: 3 }
  ),

  makeExtraRoadmap(
    'grok-build',
    'Grok Build',
    'skill',
    'AI & Agents',
    'Structure fast agentic coding workflows: planning specs, file scoping, verification loops, and diff reviews.',
    [
      {
        title: 'Spec-Driven Agent Workflows',
        desc: 'Break multi-file features into verifiable milestones with clear acceptance checks.',
        subs: [
          ['Context Budgeting & Tool Rules', 'Keep agent context clean with targeted file searches instead of dumping whole repos.'],
          ['Build & Test Feedback Loops', 'Force compiler + unit-test verification after every non-trivial change.'],
        ],
      },
    ],
    ['codex', 'claude-code', 'vibe-coding', 'prompt-engineering'],
    { isNew: true, weeks: 2 }
  ),

  makeExtraRoadmap(
    'prompt-engineering',
    'Prompt & Context Engineering',
    'skill',
    'AI & Agents',
    'Design deterministic, high-accuracy LLM workflows using structured context, few-shots, and automated evals.',
    [
      {
        title: 'Prompt Structure & Role Grounding',
        desc: 'Separate immutable system policy, dynamic retrieved context, and untrusted user input cleanly.',
        subs: [
          ['Structured Outputs & Schemas', 'Constrain output formats with JSON Schema / tool definitions to avoid parsing flakiness.'],
          ['Chain-of-Thought & Decomposition', 'Split multi-step reasoning into explicit verifiable pipeline stages.'],
        ],
      },
      {
        title: 'Context Management & Evals',
        desc: 'Combat context rot, apply prompt caching prefixes, and score variations with LLM-as-a-Judge.',
        subs: [
          ['Context Compaction & Summaries', 'Trim stale tool outputs while preserving critical constraints across long turns.'],
          ['Regression Eval Datasets', 'Never tweak prompts on vibes—benchmark against 50+ golden edge cases.'],
        ],
      },
    ],
    ['ai-engineer', 'ai-agents', 'ai-red-teaming'],
    { isPopular: true, weeks: 4 }
  ),

  makeExtraRoadmap(
    'vibe-coding',
    'Vibe Coding (Agentic Shipping)',
    'skill',
    'AI & Agents',
    'Go from rough idea to deployed software with coding agents—without introducing security holes or unmaintainable spaghetti.',
    [
      {
        title: 'Architecture & Guardrails First',
        desc: 'Pick boring reliable stacks, write a 1-page spec, and commit frequently before large agent edits.',
        subs: [
          ['Small Checkpointed Diffs', 'Review git diffs per feature slice so you always know what changed and why.'],
          ['Automated Smoke & Auth Checks', 'Verify auth rules, input validation, and secrets hygiene before deploying live.'],
        ],
      },
    ],
    ['claude-code', 'codex', 'git-github', 'api-security'],
    { isNew: true, weeks: 2 }
  ),

  makeExtraRoadmap(
    'ai-agents',
    'AI Agents',
    'skill',
    'AI & Agents',
    'Architect autonomous & human-in-the-loop agents with tools, memory, MCP, multi-agent routing, and evals.',
    [
      {
        title: 'Agentic Loops & Tool Execution',
        desc: 'Reason-Act-Observe loops, tool schemas, strict retry limits, and graceful error recovery.',
        subs: [
          ['Short-Term & Long-Term Memory', 'Sliding window state, episodic summaries, and semantic retrieval stores.'],
          ['Model Context Protocol (MCP)', 'Standardized client-server primitives for tools, resources, and prompts.'],
        ],
      },
      {
        title: 'Orchestration, Safety & Tracing',
        desc: 'Single-agent vs multi-agent handoffs, approval gates on side effects, and OpenTelemetry trace evals.',
        subs: [
          ['Frameworks (Agents SDK, LangGraph, PydanticAI)', 'Pick typed state graphs and deterministic workflows over fragile free-for-all swarms.'],
          ['Human-in-the-Loop Controls', 'Require explicit user confirmation before writes, payments, or destructive actions.'],
        ],
      },
    ],
    ['ai-engineer', 'prompt-engineering', 'codex', 'ai-red-teaming'],
    { isPopular: true, isNew: true, weeks: 6 }
  ),

  makeExtraRoadmap(
    'ai-red-teaming',
    'AI Red Teaming',
    'skill',
    'AI & Agents',
    'Probe, exploit, and harden AI systems against prompt injection, jailbreaks, data exfiltration, and unsafe tool use.',
    [
      {
        title: 'OWASP LLM Top 10 & Prompt Attacks',
        desc: 'Direct/indirect prompt injection, multi-turn jailbreaks, system-prompt leakage, and encoding bypasses.',
        subs: [
          ['RAG & Tool Poisoning', 'Hidden instructions inside web pages, PDFs, or emails triggering unauthorized tool calls.'],
          ['PII & Training Data Extraction', 'Audit memorization risks and enforce output redaction filters.'],
        ],
      },
      {
        title: 'Guardrails & Automated Stress Testing',
        desc: 'Privilege separation for tools, input/output classifiers, rate limits, and repeatable red-team suites.',
        subs: [
          ['Least-Privilege Tool Scopes', 'Never trust LLM arguments blindly—enforce server-side authorization always.'],
          ['Continuous Red-Team Regression', 'Re-run adversarial test suites on every prompt or model upgrade.'],
        ],
      },
    ],
    ['cyber-security', 'ai-engineer', 'ai-agents', 'api-security'],
    { isNew: true, weeks: 5 }
  ),

  makeExtraRoadmap(
    'ai-product-builder',
    'AI Product Builders',
    'skill',
    'AI & Agents',
    'Turn raw model capabilities into fast, trustworthy user-facing products with great latency UX and cost controls.',
    [
      {
        title: 'AI UX Patterns & Latency Masking',
        desc: 'Token streaming, skeleton states, inline citations, undoable actions, and smart model routing.',
        subs: [
          ['Model Routing & Fallbacks', 'Send simple classification to fast/cheap models and reserve frontier reasoning for hard steps.'],
          ['Eval-Driven Product Loops', 'Capture thumbs-up/down & edits to turn real user friction into regression tests.'],
        ],
      },
    ],
    ['ai-engineer', 'product-manager', 'frontend', 'prompt-engineering'],
    { isNew: true, weeks: 4 }
  ),

  makeExtraRoadmap(
    'openclaw',
    'OpenClaw',
    'skill',
    'AI & Agents',
    'Build and run local-first personal/team agent gateways with skills, sandboxed tools, and multi-channel triggers.',
    [
      {
        title: 'Gateway Architecture & Channel Routing',
        desc: 'Connect messaging channels, configure workspace sandboxing, and manage skill permissions.',
        subs: [
          ['Skills, Hooks & Memory', 'Author modular markdown/tool skills and schedule recurring background automations safely.'],
          ['Security & Approval Hygiene', 'Isolate host credentials and require explicit approval for external writes.'],
        ],
      },
    ],
    ['ai-agents', 'claude-code', 'codex'],
    { isNew: true, weeks: 2 }
  ),

  makeExtraRoadmap('cloud-computing', 'Cloud Computing', 'skill', 'Cloud & Infrastructure', 'Core cloud concepts across compute, storage, VPC networking, IAM, serverless, and cost optimization.', [
    { title: 'Compute, Storage & Networking Models', desc: 'IaaS vs PaaS vs Serverless, object vs block storage, CDNs, and multi-AZ availability.', subs: [['Identity & Shared Responsibility', 'IAM least privilege, encryption at rest/in transit, and compliance boundaries.'], ['FinOps & Elasticity', 'Autoscaling policies, spot/reserved capacity, and budget alerts.']] },
  ], ['aws', 'devops', 'cloudflare'], { weeks: 6 }),

  makeExtraRoadmap('python-data-analysis', 'Python for Data Analysis', 'skill', 'Data & ML', 'Analyze, clean, and visualize real datasets cleanly using NumPy, Pandas/Polars, and Matplotlib.', [
    { title: 'NumPy, Pandas & Data Cleaning', desc: 'Vectorized arrays, groupby aggregations, joins, missing-data handling, and datetime indexing.', subs: [['Visualization & Notebooks', 'Seaborn/Plotly charts, clean reproducible notebooks, and CSV/Parquet pipelines.']] },
  ], ['python', 'data-analyst', 'sql'], { weeks: 5 }),

  makeExtraRoadmap('c', 'C Programming', 'skill', 'Languages', 'Understand pointers, stack/heap memory, structs, syscalls, and how computers execute native binaries.', [
    { title: 'Pointers, Arrays & Manual Memory', desc: 'Address-of/dereference, pointer arithmetic, `malloc`/`free`, string safety, and avoiding leaks.', subs: [['Structs, File I/O & Makefiles', 'Header guards, gcc/clang sanitizers (`-fsanitize=address,undefined`), and POSIX sockets.']] },
  ], ['cpp', 'computer-science', 'linux'], { weeks: 10 }),

  makeExtraRoadmap('leetcode', 'LeetCode & Coding Prep', 'skill', 'Computer Science', 'Systematic interview prep: pattern recognition, complexity estimation, dry-runs, and clean edge cases.', [
    { title: 'High-ROI Coding Patterns', desc: 'Two pointers, sliding window, prefix sums, monotonic stack, BFS/DFS, heaps, and binary search on answer.', subs: [['Timed Mock Routine', 'Solve 2 mediums in 45 mins explaining invariants aloud before coding.']] },
  ], ['dsa', 'computer-science', 'system-design'], { weeks: 8 }),

  makeExtraRoadmap('aspnet-core', 'ASP.NET Core', 'skill', 'Backend & Runtimes', 'Build high-performance cross-platform web APIs and services with C# and .NET.', [
    { title: 'Middleware, DI & Minimal APIs', desc: 'Request pipeline, built-in dependency injection, configuration options, and OpenAPI.', subs: [['EF Core, Auth & Testing', 'LINQ queries, migrations, ASP.NET Identity/JWT, and xUnit integration tests.']] },
  ], ['backend', 'sql', 'docker'], { weeks: 10 }),

  makeExtraRoadmap('spring-boot', 'Spring Boot', 'skill', 'Backend & Runtimes', 'Production JVM backends with Spring Web, Spring Data JPA, Security, and Actuator.', [
    { title: 'IoC Container & REST Controllers', desc: 'Beans, profiles, `@RestController`, validation, and centralized `@ControllerAdvice` errors.', subs: [['Spring Data JPA & Security', 'Transaction boundaries, N+1 fetch tuning, JWT/OAuth2, and Testcontainers.']] },
  ], ['java', 'backend', 'postgresql'], { weeks: 10 }),

  makeExtraRoadmap('php', 'PHP', 'skill', 'Languages', 'Modern strongly-typed PHP 8.3+, Composer packages, PDO security, and testing.', [
    { title: 'Modern PHP 8 & Composer', desc: 'Strict types, readonly classes, enums, attributes, PSR-4 autoloading, and PDO prepared queries.', subs: [['Testing & Deployment', 'Pest/PHPUnit, OPcache tuning, and PHP-FPM behind Nginx.']] },
  ], ['laravel', 'wordpress', 'sql'], { weeks: 6 }),

  makeExtraRoadmap('shell-bash', 'Shell / Bash', 'skill', 'Developer Fundamentals', 'Automate dev & server workflows fluently with Bash scripts, pipes, and text processors.', [
    { title: 'Streams, Pipes & Safe Scripting', desc: 'Use `set -euo pipefail`, quote `"$vars"`, process substitution, `grep/awk/sed/jq`, and exit codes.', subs: [['Automation & Cron/Systemd', 'Write idempotent backup, deploy, and log-parsing scripts cleanly.']] },
  ], ['linux', 'devops', 'git-github'], { weeks: 3 }),

  makeExtraRoadmap('design-system', 'Design System', 'skill', 'Frontend Frameworks', 'Scale UI consistency across teams with design tokens, accessible primitives, and living docs.', [
    { title: 'Tokens, Primitives & Accessibility', desc: 'Semantic color/spacing tokens, focus management, keyboard interactions, and Storybook visual tests.', subs: [['Governance & Versioning', 'Semantic releases, deprecation guides, and Figma token sync.']] },
  ], ['css', 'tailwind', 'react', 'ux-design'], { weeks: 5 }),

  makeExtraRoadmap('r-programming', 'R Programming', 'skill', 'Data & ML', 'Statistical computing, tidy data manipulation, publication-ready plots, and reproducible reports.', [
    { title: 'Tidyverse & ggplot2', desc: 'Pipes (`|>`), `dplyr` verbs, tidy pivots, layered grammar of graphics, and Quarto reports.', subs: [['Statistical Modeling', 'Regression, hypothesis testing, and tidy model diagnostics.']] },
  ], ['data-analyst', 'python-data-analysis', 'sql'], { weeks: 6 }),

  makeExtraRoadmap('api-design', 'API Design', 'skill', 'APIs & Architecture', 'Design developer-friendly APIs: clear contracts, versioning, pagination, webhooks, and backward compatibility.', [
    { title: 'Contracts, Errors & Evolution', desc: 'OpenAPI specs, RFC 9457 error objects, idempotency keys, cursor pagination, and non-breaking evolution.', subs: [['Security & Developer Experience', 'Clear SDKs, webhook signatures, rate-limit headers, and sandboxes.']] },
  ], ['rest-api', 'graphql', 'api-security'], { weeks: 4 }),

  makeExtraRoadmap('django', 'Django', 'skill', 'Backend & Runtimes', 'Batteries-included Python web apps & REST APIs with Django ORM, Admin, and Security.', [
    { title: 'Models, ORM & Migrations', desc: 'Querysets, `select_related`/`prefetch_related`, custom Admin actions, and class-based views.', subs: [['Django REST Framework & Celery', 'Serializers, viewsets, permissions, and async background tasks.']] },
  ], ['python', 'postgresql', 'backend'], { weeks: 7 }),

  makeExtraRoadmap('laravel', 'Laravel', 'skill', 'Backend & Runtimes', 'Expressive full-stack PHP framework with Eloquent ORM, queues, Blade/Inertia, and first-party tooling.', [
    { title: 'Routing, Eloquent & Queues', desc: 'Service container, FormRequests, Eloquent relationships, Horizon queues, and Pest testing.', subs: [['Auth & Shipping', 'Sanctum/Breeze auth, migrations, and zero-downtime deploys.']] },
  ], ['php', 'sql', 'fullstack'], { weeks: 7 }),

  makeExtraRoadmap('react-native', 'React Native', 'skill', 'Mobile Development', 'Build native iOS and Android apps in React & TypeScript using Expo and native animations.', [
    { title: 'Expo, Native Layouts & Navigation', desc: 'Flexbox mobile layouts, React Navigation / Expo Router, SafeArea, and FlatList/FlashList.', subs: [['Native Modules, Gestures & Releases', 'Reanimated 60fps gestures, offline storage, and EAS App Store/Play Store builds.']] },
  ], ['react', 'typescript', 'android', 'ios'], { weeks: 8 }),

  makeExtraRoadmap('kotlin', 'Kotlin', 'skill', 'Languages', 'Concise, null-safe JVM & multiplatform language powering modern Android and backend services.', [
    { title: 'Null Safety, Sealed Classes & Coroutines', desc: 'Scope functions, extension functions, structured concurrency, Flow, and Ktor/Spring.', subs: [['Kotlin Multiplatform (KMP)', 'Share business logic cleanly across Android, iOS, and backend.']] },
  ], ['android', 'java', 'backend'], { weeks: 7 }),

  makeExtraRoadmap('wordpress', 'WordPress', 'skill', 'Web Fundamentals', 'Modern WordPress development: block themes, custom Gutenberg blocks, hooks, and REST API.', [
    { title: 'Themes, Hooks & Custom Post Types', desc: 'Actions vs filters, `theme.json` design tokens, custom blocks with React, and WP REST API.', subs: [['Performance & Security', 'Sanitizing/escaping outputs, nonces, object caching, and backups.']] },
  ], ['php', 'html', 'css', 'seo'], { weeks: 5 }),

  makeExtraRoadmap('cloudflare', 'Cloudflare Developer Stack', 'skill', 'Cloud & Infrastructure', 'Run full-stack edge apps globally with Cloudflare Workers, D1, R2, KV, Durable Objects, and Turnstile.', [
    { title: 'Workers, Wrangler & Edge Bindings', desc: 'Edge fetch handlers, KV cache, D1 SQLite, R2 object storage, and Durable Objects coordination.', subs: [['Security & Performance', 'DNS/CDN cache rules, WAF, Zero Trust Access, and Turnstile bot checks.']] },
  ], ['typescript', 'backend', 'cloud-computing'], { isNew: true, weeks: 4 }),

  makeExtraRoadmap('swift-ui', 'Swift & SwiftUI', 'skill', 'Mobile Development', 'Declarative Apple platform apps using Swift concurrency, @Observable state, and NavigationStack.', [
    { title: 'Swift Language & Declarative Views', desc: 'Optionals, structs, protocols, View modifiers, `@State`, and `@Observable` data flow.', subs: [['SwiftData, Concurrency & Polish', 'Async/await networking, animations, VoiceOver accessibility, and App Store prep.']] },
  ], ['ios', 'react-native', 'ux-design'], { weeks: 8 }),

  makeExtraRoadmap('elasticsearch', 'Elasticsearch', 'skill', 'Databases', 'Power lightning-fast full-text search, autocomplete, log analytics, and hybrid vector retrieval.', [
    { title: 'Inverted Indexes, Analyzers & Query DSL', desc: 'Mappings, tokenizers, match vs term filters, bool queries, and aggregations.', subs: [['Cluster Sizing & Relevance Tuning', 'Shards, replicas, ILM log retention, and BM25 + kNN hybrid scoring.']] },
  ], ['backend', 'ai-engineer', 'system-design'], { weeks: 4 }),

  makeExtraRoadmap('code-review-skill', 'Code Review', 'skill', 'Developer Fundamentals', 'Give actionable, kind, high-leverage PR reviews and author diffs teammates love reviewing.', [
    { title: 'Authoring & Reviewing Clean Diffs', desc: 'Keep PRs focused, explain context, label nit/suggestion/blocker clearly, and check security/edge cases.', subs: [['Automate Formatting & CI Checks', 'Let ESLint/Prettier/tests handle syntax so reviews focus on design & clarity.']] },
  ], ['git-github', 'code-review', 'engineering-manager'], { weeks: 2 }),

  makeExtraRoadmap('ruby', 'Ruby', 'skill', 'Languages', 'Developer happiness with expressive OOP, blocks, enumerables, Bundler, and RSpec.', [
    { title: 'Objects, Blocks & Enumerables', desc: 'Everything is an object, `map/select/reduce`, symbols, modules/mixins, and clean idioms.', subs: [['RSpec & Gem Ecosystem', 'Behavior-driven specs, RuboCop linting, and Bundler dependency hygiene.']] },
  ], ['ruby-on-rails', 'backend', 'python'], { weeks: 5 }),

  makeExtraRoadmap('ruby-on-rails', 'Ruby on Rails', 'skill', 'Backend & Runtimes', 'Ship web apps fast using Rails conventions: ActiveRecord, Hotwire/Turbo, migrations, and jobs.', [
    { title: 'MVC, ActiveRecord & Migrations', desc: 'RESTful resources, associations, validations, N+1 prevention with `includes`, and strong params.', subs: [['Hotwire, Turbo & ActiveJob', 'Reactive server-rendered UIs without heavy SPA complexity + background queues.']] },
  ], ['ruby', 'postgresql', 'fullstack'], { weeks: 8 }),

  makeExtraRoadmap('scala', 'Scala', 'skill', 'Languages', 'Combine type-safe functional programming with the JVM ecosystem for data & distributed systems.', [
    { title: 'Functional Core & Scala 3 Types', desc: 'Immutable collections, case classes, pattern matching, Option/Either, and given/using abstractions.', subs: [['Data & Effects Ecosystem', 'Apache Spark jobs, Cats Effect / ZIO, and sbt builds.']] },
  ], ['java', 'data-engineer', 'backend'], { weeks: 9 }),

  makeExtraRoadmap('power-bi', 'Power BI', 'skill', 'Data & Analytics', 'Turn raw datasets into interactive, high-trust executive dashboards using Power Query and DAX.', [
    { title: 'Power Query (M) & Star Schemas', desc: 'Clean/shape tables on ingestion and connect clean 1-to-many star relationships.', subs: [['DAX Measures & Row-Level Security', 'Time-intelligence measures (`CALCULATE`, `SAMEPERIODLASTYEAR`) and workspace publishing.']] },
  ], ['bi-analyst', 'data-analyst', 'sql'], { weeks: 5 }),

  // =========================================================================
  // ABSOLUTE BEGINNERS TRACK (4 Roadmaps on roadmap.sh/roadmaps!)
  // =========================================================================
  makeExtraRoadmap(
    'frontend-beginner',
    'Frontend Beginner',
    'skill',
    'Absolute Beginners',
    'A calm, zero-overwhelm starting trail for your first 60 days in Frontend development.',
    [
      { title: 'How Web Pages Load', desc: 'Understand URLs, browsers, HTML files, and opening Chrome DevTools.', subs: [['Code Editor & Live Preview', 'Set up VS Code, live server, and inspect elements smoothly.']] },
      { title: 'HTML & CSS Essentials', desc: 'Tags, links, images, forms, Flexbox alignment, and mobile responsive media queries.', subs: [['Build 2 Static Mini Sites', 'Clone a simple landing card and personal bio page from scratch.']] },
      { title: 'JavaScript Basics & First React App', desc: 'Variables, functions, arrays, DOM click events, fetch(), and Git commits.', subs: [['Ship Your First Project', 'Host your project live on GitHub Pages!']] },
    ],
    ['frontend', 'html', 'css', 'javascript'],
    { isPopular: true, weeks: 6 }
  ),

  makeExtraRoadmap(
    'backend-beginner',
    'Backend Beginner',
    'skill',
    'Absolute Beginners',
    'Your gentle step-by-step introduction to servers, APIs, JSON, SQL databases, and hosting.',
    [
      { title: 'Servers, HTTP & Terminal Basics', desc: 'Learn what happens when a frontend calls an API and practice basic terminal navigation.', subs: [['Pick One Language (Node.js or Python)', 'Write a simple HTTP server returning JSON on localhost.']] },
      { title: 'Your First Database & Auth', desc: 'Create tables, run INSERT/SELECT SQL queries, hash passwords, and store `.env` secrets safely.', subs: [['Deploy a Working API', 'Write clean README docs and test endpoints with curl/Postman.']] },
    ],
    ['backend', 'nodejs', 'python', 'sql'],
    { weeks: 6 }
  ),

  makeExtraRoadmap(
    'devops-beginner',
    'DevOps Beginner',
    'skill',
    'Absolute Beginners',
    'Start DevOps calmly: Linux command line, Git, running your first Docker container, and automated CI.',
    [
      { title: 'Linux CLI & Networking Basics', desc: 'Navigate directories, inspect running processes/ports, and connect over SSH.', subs: [['Git & GitHub Actions', 'Automate running tests automatically on every push.']] },
      { title: 'First Dockerfile & Cloud Deploy', desc: 'Package one small Node/Python app into Docker and run it cleanly anywhere.', subs: [['Logs & Health Checks', 'Add a `/health` endpoint and read container logs confidently.']] },
    ],
    ['devops', 'linux', 'docker', 'git-github'],
    { weeks: 5 }
  ),

  makeExtraRoadmap(
    'git-github-beginner',
    'Git & GitHub Beginner',
    'skill',
    'Absolute Beginners',
    'Learn version control in one weekend: init, add, commit, push, branch, and your first Pull Request.',
    [
      { title: 'Your First Repository & Commits', desc: 'Initialize a repo, stage files intentionally, write clear commit messages, and push to GitHub.', subs: [['Branches & Pull Requests', 'Create a feature branch, open a PR, and merge cleanly without fear.']] },
    ],
    ['git-github', 'frontend-beginner', 'backend-beginner'],
    { weeks: 1 }
  ),
];
