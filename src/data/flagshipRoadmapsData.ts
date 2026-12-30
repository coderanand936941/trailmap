import type { Roadmap, RoadmapNode, RecommendationLevel } from '../types/trailmap';
import { officialDocFor } from '../utils/resourceLinks';

interface RichItem {
  title: string;
  desc?: string;
  tier?: 'primary' | 'subtopic' | 'button';
  side?: 'left' | 'right';
  groupTitle?: string;
  subGroup?: string;
  gridCols?: 1 | 2;
  rec?: RecommendationLevel;
  beginner?: boolean;
  crossLinkSlug?: string;
  snippet?: string;
  url?: string;
}

interface RichSection {
  primaryTitle: string;
  primaryDesc: string;
  phaseLabel?: string;
  beginner?: boolean;
  snippet?: string;
  url?: string;
  items: RichItem[];
}

function buildRichSections(slug: string, sections: RichSection[]): RoadmapNode[] {
  const nodes: RoadmapNode[] = [];
  sections.forEach((sec, idx) => {
    const order = idx + 1;
    const pId = `${slug}-s${order}`;
    const mkRes = (t: string, u?: string) => [
      {
        title: `${t} — Official Reference`,
        url: u || officialDocFor(slug, t),
        type: 'docs' as const,
        free: true,
      },
      {
        title: `TrailMap Guides & Walkthroughs`,
        url: '/guides',
        type: 'article' as const,
        free: true,
      },
      {
        title: `Hands-On Projects & Quizzes`,
        url: '/projects',
        type: 'interactive' as const,
        free: true,
      },
    ];

    nodes.push({
      id: pId,
      title: sec.primaryTitle,
      description: sec.primaryDesc,
      tier: 'primary',
      sectionOrder: order,
      phaseLabel: sec.phaseLabel,
      recommendation: 'recommended',
      beginnerFriendly: sec.beginner ?? idx < 7,
      estimatedHours: 3,
      snippet: sec.snippet,
      resources: mkRes(sec.primaryTitle, sec.url),
      flashcards: [
        {
          question: `What is the core takeaway of "${sec.primaryTitle}"?`,
          answer: sec.primaryDesc,
          codeSnippet: sec.snippet,
        },
      ],
    });

    sec.items.forEach((it, iIdx) => {
      const desc =
        it.desc ||
        `Master ${it.title} as part of ${sec.primaryTitle} in the ${slug.replace(/-/g, ' ')} trail.`;
      nodes.push({
        id: `${pId}-i${iIdx + 1}`,
        title: it.title,
        description: desc,
        tier: it.tier ?? (it.crossLinkSlug ? 'button' : 'subtopic'),
        sectionOrder: order,
        branchSide: it.side ?? (iIdx % 2 === 0 ? 'left' : 'right'),
        groupTitle: it.groupTitle,
        subGroup: it.subGroup,
        gridCols: it.gridCols,
        crossLinkSlug: it.crossLinkSlug,
        recommendation: it.rec ?? 'recommended',
        beginnerFriendly: it.beginner ?? sec.beginner ?? idx < 7,
        estimatedHours: 2,
        snippet: it.snippet,
        resources: mkRes(it.title, it.url || sec.url),
        flashcards: [{ question: `How does ${it.title} apply here?`, answer: desc }],
      });
    });
  });
  return nodes;
}

export const FLAGSHIP_ROADMAPS: Roadmap[] = [
  // =========================================================================
  // 1. AI ENGINEER — Full roadmap.sh 22-topic / 8-phase / multi-group layout
  // =========================================================================
  {
    slug: 'ai-engineer',
    title: 'AI Engineer',
    kind: 'role',
    category: 'AI & Agents',
    tagline: 'Step-by-step guide to becoming an AI Engineer in 2026.',
    description:
      'Build real-world AI products using pre-trained LLMs, prompt & context engineering, embeddings, vector databases, RAG pipelines, AI agents, MCP, observability, evaluations, and safety guardrails.',
    isNew: true,
    isPopular: true,
    hasBeginnerTrack: true,
    estimatedWeeks: 16,
    prerequisites: ['frontend', 'backend', 'fullstack'],
    relatedSlugs: ['forward-deployed-engineer', 'prompt-engineering', 'inference-engineering', 'ai-agents'],
    nodes: buildRichSections('ai-engineer', [
      {
        primaryTitle: 'Introduction',
        primaryDesc: 'Understand what AI Engineering is, how it differs from training ML models from scratch, and where AI engineers create product leverage.',
        url: 'https://platform.openai.com/docs/guides/text',
        items: [
          { title: 'What is an AI Engineer?', side: 'right' },
          { title: 'Roles and Responsibilities', side: 'right' },
          { title: 'Impact on Product Development', side: 'right' },
          { title: 'AI Engineer vs ML Engineer', side: 'right' },
        ],
      },
      {
        primaryTitle: 'How LLMs Work',
        phaseLabel: 'Working With LLMs',
        primaryDesc: 'Understand tokens, context windows, temperature/top-p sampling, pre-training vs post-training, and why hallucinations happen.',
        snippet: 'const res = await client.responses.create({\n  model: "gpt-5",\n  input: "Explain embeddings in 2 lines",\n});',
        items: [
          { title: 'Model Architecture', side: 'left', groupTitle: 'Core LLM Elements', subGroup: 'Training & Inference' },
          { title: 'Pre-training Data', side: 'left', groupTitle: 'Core LLM Elements' },
          { title: 'Post-training & RLHF', side: 'left', groupTitle: 'Core LLM Elements' },
          { title: 'Inference Basics', side: 'left', groupTitle: 'Core LLM Elements' },

          { title: 'Tokens', side: 'right', groupTitle: 'Common Terminology', subGroup: 'Generation Controls', gridCols: 2 },
          { title: 'Context', side: 'right', groupTitle: 'Common Terminology', gridCols: 2 },
          { title: 'Top-K', side: 'right', groupTitle: 'Common Terminology', gridCols: 2 },
          { title: 'Top-P', side: 'right', groupTitle: 'Common Terminology', gridCols: 2 },
          { title: 'Temperature', side: 'right', groupTitle: 'Common Terminology', gridCols: 2 },
          { title: 'Hallucinations', side: 'right', groupTitle: 'Common Terminology', gridCols: 2 },
          { title: 'Structured Outputs', side: 'right', groupTitle: 'Common Terminology' },
        ],
      },
      {
        primaryTitle: 'Prompt Engineering',
        primaryDesc: 'Craft reliable prompts with clear system boundaries, few-shot examples, reasoning steps, and JSON schemas.',
        items: [
          { title: 'Prompt Anatomy', side: 'left', groupTitle: 'Prompting Essentials' },
          { title: 'Zero-shot & Few-shot', side: 'left', groupTitle: 'Prompting Essentials' },
          { title: 'Chain of Thought', side: 'left', groupTitle: 'Prompting Essentials' },
          { title: 'JSON Schema Outputs', side: 'left', groupTitle: 'Prompting Essentials' },
          { title: 'Prompt Engineering Trail', side: 'right', crossLinkSlug: 'prompt-engineering' },
        ],
      },
      {
        primaryTitle: 'Context Engineering',
        primaryDesc: 'Manage finite context windows intentionally: prompt caching, compaction, dynamic tool/file retrieval, and avoiding context rot.',
        items: [
          { title: 'Context Windows & Budgets', side: 'right', groupTitle: 'Context Management' },
          { title: 'Prompt Caching', side: 'right', groupTitle: 'Context Management' },
          { title: 'Compaction & Summaries', side: 'right', groupTitle: 'Context Management' },
          { title: 'Context Warehouses', side: 'right', groupTitle: 'Context Management' },
        ],
      },
      {
        primaryTitle: 'Type of Models',
        phaseLabel: 'AI Models',
        primaryDesc: 'Know when to pick frontier closed models, open-weights models, reasoning models, or lightweight mini models.',
        items: [
          { title: 'Pre-trained Models', side: 'left' },
          { title: 'Closed vs Open Source Models', side: 'left' },
          { title: 'Self-Hosted Models', side: 'left' },
          { title: 'Reasoning Models', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Choosing the Right Model',
        primaryDesc: 'Evaluate latency, quality, privacy, and cost across providers and local/open-weights platforms.',
        items: [
          { title: 'Hugging Face', side: 'left', groupTitle: 'Platforms & Ecosystem', rec: 'recommended' },
          { title: 'Ollama', side: 'left', groupTitle: 'Platforms & Ecosystem', rec: 'alternative' },
          { title: 'LM Studio', side: 'left', groupTitle: 'Platforms & Ecosystem', rec: 'alternative' },
          { title: 'OpenRouter', side: 'left', groupTitle: 'Platforms & Ecosystem', rec: 'alternative' },
          { title: 'APIs & SDKs', side: 'left', groupTitle: 'Platforms & Ecosystem' },

          { title: 'OpenAI', side: 'right', groupTitle: 'Model Providers', subGroup: 'Closed Models', gridCols: 2 },
          { title: 'Anthropic', side: 'right', groupTitle: 'Model Providers', gridCols: 2 },
          { title: 'Gemini', side: 'right', groupTitle: 'Model Providers', gridCols: 2 },
          { title: 'Grok', side: 'right', groupTitle: 'Model Providers', gridCols: 2 },
          { title: 'Llama', side: 'right', groupTitle: 'Model Providers', subGroup: 'Open Weights (pick one)', gridCols: 2, rec: 'alternative' },
          { title: 'Qwen', side: 'right', groupTitle: 'Model Providers', gridCols: 2, rec: 'alternative' },
          { title: 'DeepSeek', side: 'right', groupTitle: 'Model Providers', gridCols: 2, rec: 'alternative' },
          { title: 'Mistral', side: 'right', groupTitle: 'Model Providers', gridCols: 2, rec: 'alternative' },
        ],
      },
      {
        primaryTitle: 'What are Embeddings',
        phaseLabel: 'Embeddings & Vector Databases',
        primaryDesc: 'Represent meaning as dense numerical vectors so semantically similar text sits close together in vector space.',
        items: [
          { title: 'Semantic Search', side: 'right', groupTitle: 'Use Cases for Embeddings' },
          { title: 'Clustering & Classification', side: 'right', groupTitle: 'Use Cases for Embeddings' },
          { title: 'Recommendations', side: 'right', groupTitle: 'Use Cases for Embeddings' },
        ],
      },
      {
        primaryTitle: 'Embedding Models',
        primaryDesc: 'Compare proprietary API embedders and open-source sentence transformers, dimensions, and cosine similarity.',
        items: [
          { title: 'Proprietary Embedders', side: 'right', groupTitle: 'Model Choices', rec: 'recommended' },
          { title: 'Open Source Embeddings', side: 'right', groupTitle: 'Model Choices', rec: 'alternative' },
        ],
      },
      {
        primaryTitle: 'Vector Databases',
        primaryDesc: 'Store, index (HNSW/IVF), and filter high-dimensional embeddings alongside metadata and access-control rules.',
        items: [
          { title: 'Purpose & Distance Metrics', side: 'left', groupTitle: 'Vector Storage & Search', subGroup: 'Core Concepts' },
          { title: 'Chroma', side: 'left', groupTitle: 'Vector Storage & Search', subGroup: 'Popular Vector DBs (pick one)', gridCols: 2, rec: 'alternative' },
          { title: 'Pinecone', side: 'left', groupTitle: 'Vector Storage & Search', gridCols: 2, rec: 'alternative' },
          { title: 'Weaviate', side: 'left', groupTitle: 'Vector Storage & Search', gridCols: 2, rec: 'alternative' },
          { title: 'FAISS', side: 'left', groupTitle: 'Vector Storage & Search', gridCols: 2, rec: 'alternative' },
          { title: 'LanceDB', side: 'left', groupTitle: 'Vector Storage & Search', gridCols: 2, rec: 'alternative' },
          { title: 'Qdrant', side: 'left', groupTitle: 'Vector Storage & Search', gridCols: 2, rec: 'alternative' },
          { title: 'pgvector', side: 'left', groupTitle: 'Vector Storage & Search', gridCols: 2, rec: 'recommended' },
          { title: 'Milvus', side: 'left', groupTitle: 'Vector Storage & Search', gridCols: 2, rec: 'alternative' },
          { title: 'Implementing Vector Search', side: 'left', groupTitle: 'Vector Storage & Search', subGroup: 'Production Querying' },
        ],
      },
      {
        primaryTitle: 'What are RAGs?',
        phaseLabel: 'RAGs',
        primaryDesc: 'Retrieval-Augmented Generation grounds LLM answers in up-to-date private documents with verifiable citations.',
        items: [
          { title: 'RAG Use Cases', side: 'right' },
          { title: 'RAG vs Fine-tuning', side: 'right' },
          { title: 'Chunking Strategies', side: 'right', groupTitle: 'Implementing RAG' },
          { title: 'Hybrid Search (BM25 + Vector)', side: 'right', groupTitle: 'Implementing RAG' },
          { title: 'Reranking & Citations', side: 'right', groupTitle: 'Implementing RAG' },
        ],
      },
      {
        primaryTitle: 'AI Agents',
        phaseLabel: 'AI Agents',
        primaryDesc: 'Combine reasoning loops, typed tools, memory, and safety approvals so software can accomplish multi-step goals.',
        items: [
          { title: 'Agents Usecases', side: 'left' },
          { title: 'ReAct Prompting', side: 'left', groupTitle: 'Building AI Agents' },
          { title: 'Tools & Function Calling', side: 'left', groupTitle: 'Building AI Agents' },
          { title: 'Multi-Agent Systems', side: 'left', groupTitle: 'Building AI Agents' },
          { title: 'Open AI Agents Trail →', side: 'right', crossLinkSlug: 'ai-agents' },
        ],
      },
      {
        primaryTitle: 'Model Context Protocol (MCP)',
        primaryDesc: 'Standardized protocol connecting AI hosts and clients cleanly to external tools, resources, and prompts.',
        items: [
          { title: 'MCP Hosts & Clients', side: 'right', groupTitle: 'MCP Architecture' },
          { title: 'MCP Servers & Primitives', side: 'right', groupTitle: 'MCP Architecture' },
          { title: 'Developing with MCP', side: 'right', groupTitle: 'MCP Architecture' },
        ],
      },
      {
        primaryTitle: 'AI Safety and Ethics',
        phaseLabel: 'AI Safety and Ethics',
        primaryDesc: 'Defend against prompt injection, jailbreaks, PII leaks, and unsafe autonomous actions.',
        items: [
          { title: 'Prompt Injection & Jailbreaks', side: 'left', groupTitle: 'Understanding Safety Issues' },
          { title: 'PII Redaction & Guardrails', side: 'left', groupTitle: 'Understanding Safety Issues' },
          { title: 'Least-Privilege Tool Scopes', side: 'left', groupTitle: 'Understanding Safety Issues' },
          { title: 'AI Red Teaming Trail →', side: 'right', crossLinkSlug: 'ai-red-teaming' },
        ],
      },
      {
        primaryTitle: 'LLM Observability',
        phaseLabel: 'Evaluation & Observability',
        primaryDesc: 'Trace every prompt, retrieved chunk, latency span, token spend, and tool failure across production runs.',
        items: [
          { title: 'LangSmith', side: 'right', groupTitle: 'Observability Tools', gridCols: 2, rec: 'alternative' },
          { title: 'LangFuse', side: 'right', groupTitle: 'Observability Tools', gridCols: 2, rec: 'recommended' },
          { title: 'Arize Phoenix', side: 'right', groupTitle: 'Observability Tools', gridCols: 2, rec: 'alternative' },
          { title: 'OpenTelemetry', side: 'right', groupTitle: 'Observability Tools', gridCols: 2, rec: 'recommended' },
        ],
      },
      {
        primaryTitle: 'LLM Evaluations',
        primaryDesc: 'Stop shipping on vibes—measure accuracy, groundedness, and schema compliance against golden test suites.',
        items: [
          { title: 'Deterministic & Schema Evals', side: 'left', groupTitle: 'Evaluation Types & Tools' },
          { title: 'LLM-as-a-Judge', side: 'left', groupTitle: 'Evaluation Types & Tools' },
          { title: 'Promptfoo', side: 'left', groupTitle: 'Evaluation Types & Tools', gridCols: 2, rec: 'recommended' },
          { title: 'DeepEval', side: 'left', groupTitle: 'Evaluation Types & Tools', gridCols: 2, rec: 'alternative' },
        ],
      },
      {
        primaryTitle: 'Regression Testing',
        primaryDesc: 'Automatically re-run critical prompt and agent benchmarks in CI before swapping models or templates.',
        items: [],
      },
      {
        primaryTitle: 'Multimodal AI',
        phaseLabel: 'Other AI Applications',
        primaryDesc: 'Extend pipelines beyond text into vision, OCR/PDF parsing, audio speech-to-text/TTS, and video understanding.',
        items: [
          { title: 'Vision & Image Processing', side: 'right', groupTitle: 'Multimodal Tasks' },
          { title: 'Audio, Speech & TTS', side: 'right', groupTitle: 'Multimodal Tasks' },
          { title: 'Video & Document Parsing', side: 'right', groupTitle: 'Multimodal Tasks' },
        ],
      },
      {
        primaryTitle: 'Development Tools',
        primaryDesc: 'Use terminal and IDE coding agents thoughtfully with spec files, worktrees, and automated verification.',
        items: [
          { title: 'Claude Code', side: 'left', groupTitle: 'AI Assisted Coding Tools', gridCols: 2, crossLinkSlug: 'claude-code' },
          { title: 'Codex', side: 'left', groupTitle: 'AI Assisted Coding Tools', gridCols: 2, crossLinkSlug: 'codex' },
          { title: 'Cursor', side: 'left', groupTitle: 'AI Assisted Coding Tools', gridCols: 2, rec: 'alternative' },
          { title: 'Windsurf', side: 'left', groupTitle: 'AI Assisted Coding Tools', gridCols: 2, rec: 'alternative' },
          { title: 'Grok Build', side: 'left', groupTitle: 'AI Assisted Coding Tools', gridCols: 2, crossLinkSlug: 'grok-build' },
          { title: 'Copilot', side: 'left', groupTitle: 'AI Assisted Coding Tools', gridCols: 2, rec: 'alternative' },
          { title: 'Vibe Coding Trail →', side: 'right', crossLinkSlug: 'vibe-coding' },
        ],
      },
    ]),
    faqs: [
      {
        question: 'Do I need deep ML math before starting AI Engineering?',
        answer: 'No! AI Engineers focus on building applications around pre-trained models—prompting, RAG, vector DBs, tool calling, agents, and evals. Strong backend/TypeScript or Python skills get you moving immediately.',
      },
      {
        question: 'Should I learn RAG or Fine-tuning first?',
        answer: 'Always start with Prompting + Context Engineering + RAG. 90% of use cases need fresh, grounded private data (RAG) rather than retraining model weights.',
      },
    ],
  },

  // =========================================================================
  // 2. OPENAI CODEX — Full roadmap.sh 17-topic + Command Cheatsheet layout
  // =========================================================================
  {
    slug: 'codex',
    title: 'OpenAI Codex',
    kind: 'skill',
    category: 'AI & Agents',
    tagline: 'Step-by-step guide to mastering OpenAI Codex CLI, cloud tasks, AGENTS.md, and workflows.',
    description:
      'Learn OpenAI Codex from first setup and sandbox approval modes to AGENTS.md instructions, parallel git worktrees, MCP, hooks, and CI/CD automation.',
    isNew: true,
    isPopular: true,
    hasBeginnerTrack: true,
    estimatedWeeks: 3,
    relatedSlugs: ['claude-code', 'grok-build', 'ai-agents', 'vibe-coding'],
    nodes: buildRichSections('codex', [
      {
        primaryTitle: 'Introduction',
        primaryDesc: 'Understand how terminal & cloud coding agents plan, inspect files, run commands, and iterate against real tests.',
        url: 'https://developers.openai.com/codex',
        items: [
          { title: 'What is a Coding Agent?', side: 'right' },
          { title: 'Codex vs Claude vs Grok Build', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Setting Up',
        primaryDesc: 'Install Codex CLI or Desktop/Web extension and choose between ChatGPT subscription auth or API key billing.',
        items: [
          { title: 'Subscription Plans', side: 'left', groupTitle: 'Pricing & Plans', rec: 'recommended' },
          { title: 'API Usage Billing', side: 'left', groupTitle: 'Pricing & Plans', rec: 'alternative' },
        ],
      },
      {
        primaryTitle: 'Ways to use Codex',
        primaryDesc: 'Run Codex wherever you build—CLI, Desktop app, Web cloud sandbox, IDE extensions, or Slack/GitHub integrations.',
        items: [
          { title: 'CLI', side: 'right', groupTitle: 'Surfaces', gridCols: 2 },
          { title: 'Desktop', side: 'right', groupTitle: 'Surfaces', gridCols: 2 },
          { title: 'Web Cloud', side: 'right', groupTitle: 'Surfaces', gridCols: 2 },
          { title: 'Mobile', side: 'right', groupTitle: 'Surfaces', gridCols: 2 },
          { title: 'Editor Extensions', side: 'right', groupTitle: 'Surfaces' },
          { title: 'Integrations (GitHub / Slack)', side: 'right', groupTitle: 'Surfaces' },
        ],
      },
      {
        primaryTitle: 'Using Codex',
        phaseLabel: 'Understand the Basics',
        primaryDesc: 'Run your first scoped task in a repo, observe tool calls, and verify generated diffs.',
        items: [{ title: 'Your First Task', side: 'left' }],
      },
      {
        primaryTitle: 'Basic Workflows',
        primaryDesc: 'Explore unfamiliar codebases, write crisp task specs, iterate through Plan -> Edit -> Test loops, and review diffs.',
        items: [
          { title: 'Explore Codebases', side: 'left', groupTitle: 'Core Workflows' },
          { title: 'Write Effective Prompts', side: 'left', groupTitle: 'Core Workflows' },
          { title: 'Plan, Edit & Test', side: 'left', groupTitle: 'Core Workflows' },
          { title: 'Fix Bugs & Refactoring', side: 'left', groupTitle: 'Core Workflows' },
          { title: 'Review Diffs', side: 'left', groupTitle: 'Core Workflows' },

          { title: 'Ctrl+C / Ctrl+L / Ctrl+R', side: 'right', groupTitle: 'Command Cheatsheet', subGroup: 'Shortcuts', gridCols: 2 },
          { title: 'TAB / Esc+Esc / ! / @', side: 'right', groupTitle: 'Command Cheatsheet', gridCols: 2 },
          { title: 'codex / resume / exec', side: 'right', groupTitle: 'Command Cheatsheet', subGroup: 'CLI & Flags', gridCols: 2 },
          { title: '--sandbox / --worktree', side: 'right', groupTitle: 'Command Cheatsheet', gridCols: 2 },
          { title: '/plan / /diff / /review', side: 'right', groupTitle: 'Command Cheatsheet', subGroup: 'Slash Commands', gridCols: 2 },
          { title: '/compact / /mcp / /skills', side: 'right', groupTitle: 'Command Cheatsheet', gridCols: 2 },
        ],
      },
      {
        primaryTitle: 'Sessions',
        primaryDesc: 'Resume previous threads, fork parallel branches of thought, archive old runs, and compact stale context.',
        items: [
          { title: 'Resuming & Forking', side: 'left' },
          { title: 'Manage Context (/compact)', side: 'left' },
        ],
      },
      {
        primaryTitle: 'Permissions & Approvals',
        primaryDesc: 'Configure filesystem/network sandbox modes and approval policies (suggest, auto-edit, full-auto).',
        items: [
          { title: 'Sandbox Modes', side: 'right' },
          { title: 'Approval Policies', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Project Instructions (AGENTS.md)',
        primaryDesc: 'Commit an AGENTS.md file at your repo root specifying architecture conventions and exact build/test commands.',
        snippet: '# AGENTS.md\n- Build: `npm run build`\n- Test: `npm test`',
        items: [{ title: 'AGENTS.md Structure', side: 'left' }],
      },
      {
        primaryTitle: 'Models & Usage',
        primaryDesc: 'Balance reasoning effort, token limits, and fast-mode responsiveness for small fixes vs deep refactors.',
        items: [
          { title: 'Reasoning Efforts', side: 'right' },
          { title: 'Usage Limits & Fast Mode', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Customization',
        primaryDesc: 'Extend Codex with reusable SKILL.md modules, MCP servers, config.toml profiles, and plugins.',
        items: [
          { title: 'Skills & Plugins', side: 'left' },
          { title: 'MCP & config.toml', side: 'left' },
        ],
      },
      {
        primaryTitle: 'Scaling Codex',
        phaseLabel: 'Advanced Codex',
        primaryDesc: 'Run multiple isolated coding agent tasks simultaneously without merge collisions using git worktrees and subagents.',
        items: [
          { title: 'Git Worktrees', side: 'left' },
          { title: 'Subagents & Parallel Sessions', side: 'left' },
        ],
      },
      {
        primaryTitle: 'Code Review & CI/CD',
        primaryDesc: 'Run `codex review` on local branches and invoke non-interactive `codex exec` inside GitHub Actions.',
        items: [
          { title: 'Non-Interactive Mode (exec)', side: 'right' },
          { title: 'GitHub Actions Integration', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Images, Web Search & Hooks',
        primaryDesc: 'Attach UI screenshots (`--image`), fetch live web docs (`--search`), and trigger automated hooks.',
        items: [
          { title: 'Images & Browser Use', side: 'left' },
          { title: 'Hooks & Custom Automation', side: 'left' },
        ],
      },
    ]),
    faqs: [
      {
        question: 'What goes inside AGENTS.md?',
        answer: 'Keep AGENTS.md short (<150 lines): folder layout, package manager, exact build/lint/test commands, and non-obvious codebase invariants.',
      },
    ],
  },

  // =========================================================================
  // 3. CLAUDE CODE — Full roadmap.sh 19-topic + Command Cheatsheet layout
  // =========================================================================
  {
    slug: 'claude-code',
    title: 'Claude Code',
    kind: 'skill',
    category: 'AI & Agents',
    tagline: 'Master agentic terminal coding with CLAUDE.md, skills, hooks, MCP, worktrees, and subagents.',
    description:
      'Complete trail covering Claude Code surfaces, Plan & Auto modes, CLAUDE.md memory, custom slash commands, hooks, MCP tunnels, CI/CD, and security sandboxing.',
    isNew: true,
    isPopular: true,
    hasBeginnerTrack: true,
    estimatedWeeks: 3,
    relatedSlugs: ['codex', 'grok-build', 'ai-agents', 'vibe-coding'],
    nodes: buildRichSections('claude-code', [
      {
        primaryTitle: 'Introduction',
        primaryDesc: 'How Claude Code operates directly in your terminal, IDE, and cloud workspaces.',
        url: 'https://docs.anthropic.com/en/docs/claude-code/overview',
        items: [
          { title: 'What is a Coding Agent?', side: 'right' },
          { title: 'Claude vs Codex vs Grok Build', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Ways to use Claude',
        primaryDesc: 'Switch fluidly between CLI, Desktop, Web, Mobile, and remote teleport handoffs.',
        items: [
          { title: 'CLI & Editor Extensions', side: 'left', groupTitle: 'Surfaces & Access', subGroup: 'Where It Runs' },
          { title: 'Desktop, Web & Mobile', side: 'left', groupTitle: 'Surfaces & Access' },
          { title: 'Remote Control & Teleport', side: 'left', groupTitle: 'Surfaces & Access', subGroup: 'Work from Anywhere' },
          { title: 'Slack & Chrome Integrations', side: 'left', groupTitle: 'Surfaces & Access' },

          { title: 'CLAUDE.md', side: 'right', groupTitle: 'Key Concepts & Models', gridCols: 2 },
          { title: 'Skills', side: 'right', groupTitle: 'Key Concepts & Models', gridCols: 2 },
          { title: 'Hooks', side: 'right', groupTitle: 'Key Concepts & Models', gridCols: 2 },
          { title: 'Subagents', side: 'right', groupTitle: 'Key Concepts & Models', gridCols: 2 },
          { title: 'Opus / Sonnet / Haiku', side: 'right', groupTitle: 'Key Concepts & Models', subGroup: 'Model Selection' },
        ],
      },
      {
        primaryTitle: 'Using Claude Code',
        phaseLabel: 'Understand the Basics',
        primaryDesc: 'Explore codebases, use Plan Mode before large edits, and control permission modes cleanly.',
        items: [
          { title: 'Plan Mode & Auto Edits', side: 'left' },
          { title: 'Resume & Rewind Sessions', side: 'left' },
          { title: 'Shift+Tab / Esc+Esc / ! / @', side: 'right', groupTitle: 'Command Cheatsheet', subGroup: 'Shortcuts', gridCols: 2 },
          { title: 'claude -r / -p / -c', side: 'right', groupTitle: 'Command Cheatsheet', gridCols: 2 },
          { title: '/context / /compact / /init', side: 'right', groupTitle: 'Command Cheatsheet', subGroup: 'Context & Memory', gridCols: 2 },
          { title: '/rewind / /plan / /mcp', side: 'right', groupTitle: 'Command Cheatsheet', gridCols: 2 },
        ],
      },
      {
        primaryTitle: 'CLAUDE.md & Skills',
        primaryDesc: 'Structure project memory locations (user, project, local) and build modular SKILL.md workflows.',
        items: [
          { title: 'CLAUDE.md Locations', side: 'left' },
          { title: 'Creating Custom Skills', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Hooks & Custom Status',
        primaryDesc: 'Configure deterministic PreToolUse / PostToolUse hooks and custom matchers to enforce lint/test rules.',
        items: [
          { title: 'Hook Events & Matchers', side: 'left' },
          { title: 'Customizing Status Line', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Manage Context & Caching',
        phaseLabel: 'Advanced Claude Code',
        primaryDesc: 'Prevent context rot in long sessions with `/compact`, subagent offloading, thinking effort, and prompt caching.',
        items: [
          { title: 'Long Sessions & /compact', side: 'left' },
          { title: 'Thinking Modes & Caching', side: 'right' },
        ],
      },
      {
        primaryTitle: 'MCP, Plugins & Loops',
        primaryDesc: 'Connect external services via MCP servers, schedule recurring cloud/desktop tasks, and scale via git worktrees.',
        items: [
          { title: 'Connecting Tools with MCP', side: 'left', groupTitle: 'Scaling & Automation' },
          { title: 'Git Worktrees & Agent Teams', side: 'left', groupTitle: 'Scaling & Automation' },
          { title: 'Headless CI/CD & Agent SDK', side: 'right', groupTitle: 'CI/CD & Security' },
          { title: 'Sandboxing & PR Reviews', side: 'right', groupTitle: 'CI/CD & Security' },
        ],
      },
    ]),
    faqs: [
      {
        question: 'When should I run `/compact` or `/clear`?',
        answer: 'Run `/clear` when switching to a brand-new unrelated task, and `/compact` when continuing the same long task after heavy search/log output.',
      },
    ],
  },

  // =========================================================================
  // 4. AI AGENTS — Full roadmap.sh multi-phase / harness / MCP / prod layout
  // =========================================================================
  {
    slug: 'ai-agents',
    title: 'AI Agents',
    kind: 'skill',
    category: 'AI & Agents',
    tagline: 'Design, build, evaluate, and safely deploy production AI agents and multi-agent harnesses.',
    description:
      'From LLM basics and harness engineering to agentic loops, tool schemas, MCP servers, memory systems, human-in-the-loop approvals, frameworks, and red-team safety.',
    isNew: true,
    isPopular: true,
    hasBeginnerTrack: true,
    estimatedWeeks: 8,
    prerequisites: ['backend', 'git-github', 'prompt-engineering'],
    relatedSlugs: ['ai-engineer', 'codex', 'claude-code', 'ai-red-teaming'],
    nodes: buildRichSections('ai-agents', [
      {
        primaryTitle: 'Introduction & Transformers',
        phaseLabel: 'LLM & Harness Foundations',
        primaryDesc: 'Master how reasoning models, structured outputs, token streaming, and embeddings power reliable agents.',
        url: 'https://modelcontextprotocol.io/introduction',
        items: [
          { title: 'Reasoning Models', side: 'left', groupTitle: 'Learn the Fundamentals', gridCols: 2 },
          { title: 'Structured Outputs', side: 'left', groupTitle: 'Learn the Fundamentals', gridCols: 2 },
          { title: 'Tokenization & Pricing', side: 'left', groupTitle: 'Learn the Fundamentals', gridCols: 2 },
          { title: 'RAG & Vector Search', side: 'left', groupTitle: 'Learn the Fundamentals', gridCols: 2 },

          { title: 'System Prompts & Tools', side: 'right', groupTitle: "What's in the Harness" },
          { title: 'Sandboxing & File System', side: 'right', groupTitle: "What's in the Harness" },
          { title: 'Feedback Loop & Guardrails', side: 'right', groupTitle: "What's in the Harness" },
        ],
      },
      {
        primaryTitle: 'Agentic Loop',
        phaseLabel: 'Agent Loop & Workflows',
        primaryDesc: 'Understand the Reason -> Act -> Observe cycle and when a deterministic workflow beats an autonomous agent.',
        items: [
          { title: 'Reason / Act / Observe', side: 'left' },
          { title: 'Workflows vs Agents', side: 'right', groupTitle: 'Workflow Patterns' },
          { title: 'Prompt Chaining & Routing', side: 'right', groupTitle: 'Workflow Patterns' },
          { title: 'Evaluator-Optimizer', side: 'right', groupTitle: 'Workflow Patterns' },
        ],
      },
      {
        primaryTitle: 'Tool Definition & Function Calling',
        phaseLabel: 'Agent Tools & MCP',
        primaryDesc: 'Write unambiguous tool names, strict JSON input/output schemas, error feedback, and parallel tool calls.',
        items: [
          { title: 'Name & Schema Design', side: 'left', groupTitle: 'Tool Contracts' },
          { title: 'Graceful Tool Errors', side: 'left', groupTitle: 'Tool Contracts' },
          { title: 'Parallel Tool Calling', side: 'left', groupTitle: 'Tool Contracts' },

          { title: 'Web Search', side: 'right', groupTitle: 'Examples of Tools', gridCols: 2 },
          { title: 'Bash / Code Exec', side: 'right', groupTitle: 'Examples of Tools', gridCols: 2 },
          { title: 'File System', side: 'right', groupTitle: 'Examples of Tools', gridCols: 2 },
          { title: 'Browser Use', side: 'right', groupTitle: 'Examples of Tools', gridCols: 2 },
          { title: 'SQL / DB Queries', side: 'right', groupTitle: 'Examples of Tools', gridCols: 2 },
          { title: 'API / Email / Slack', side: 'right', groupTitle: 'Examples of Tools', gridCols: 2 },
        ],
      },
      {
        primaryTitle: 'Model Context Protocol (MCP)',
        primaryDesc: 'Standardize external tool integration across MCP hosts, clients, servers, transports, and OAuth security.',
        items: [
          { title: 'MCP Hosts & Clients', side: 'right', groupTitle: 'MCP Core & Security' },
          { title: 'Servers, Resources & Prompts', side: 'right', groupTitle: 'MCP Core & Security' },
          { title: 'Managing Tool Overload', side: 'right', groupTitle: 'MCP Core & Security' },
          { title: 'OAuth & MCP Security', side: 'right', groupTitle: 'MCP Core & Security' },
        ],
      },
      {
        primaryTitle: 'Agent Memory & Skills',
        phaseLabel: 'Memory, Skills & Runtime',
        primaryDesc: 'Combine short-term window state, episodic/semantic long-term stores, file-based memory, and SKILL.md progressive disclosure.',
        items: [
          { title: 'Short-Term vs Long-Term', side: 'left', groupTitle: 'Memory Architecture' },
          { title: 'Episodic vs Semantic Memory', side: 'left', groupTitle: 'Memory Architecture' },
          { title: 'Forgetting / Aging Strategies', side: 'left', groupTitle: 'Memory Architecture' },
          { title: 'SKILL.md Progressive Disclosure', side: 'right' },
          { title: 'Context Compaction & Caching', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Human-in-the-Loop & Long Tasks',
        primaryDesc: 'Protect side effects with sandboxing, user approvals, steering interrupts, scheduled runs, and loop budgets.',
        items: [
          { title: 'Permissions & Approvals', side: 'left' },
          { title: 'Loop Limits & Retries', side: 'left' },
          { title: 'Background & Scheduled Runs', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Agent Architectures & Frameworks',
        phaseLabel: 'Building & Evaluating Agents',
        primaryDesc: 'Pick from scratch loops, Vendor SDKs, open-source graphs, or ready-made harnesses.',
        items: [
          { title: 'ReAct & Planner-Executor', side: 'left', groupTitle: 'Architecture Patterns' },
          { title: 'Multi-Agent Handoffs & A2A', side: 'left', groupTitle: 'Architecture Patterns' },

          { title: 'OpenAI Agents SDK', side: 'right', groupTitle: 'SDKs & Frameworks', subGroup: 'Vendor & Open-Source', gridCols: 2, rec: 'recommended' },
          { title: 'Claude Agent SDK', side: 'right', groupTitle: 'SDKs & Frameworks', gridCols: 2, rec: 'recommended' },
          { title: 'Google ADK', side: 'right', groupTitle: 'SDKs & Frameworks', gridCols: 2, rec: 'alternative' },
          { title: 'Pydantic AI', side: 'right', groupTitle: 'SDKs & Frameworks', gridCols: 2, rec: 'alternative' },
          { title: 'LangGraph', side: 'right', groupTitle: 'SDKs & Frameworks', gridCols: 2, rec: 'alternative' },
          { title: 'CrewAI / Mastra', side: 'right', groupTitle: 'SDKs & Frameworks', gridCols: 2, rec: 'alternative' },
        ],
      },
      {
        primaryTitle: 'Observability, Evals & Production',
        primaryDesc: 'Trace OpenTelemetry spans, run trajectory & multi-turn evals, defend against prompt injection, and control cost/latency.',
        items: [
          { title: 'Trajectory & Multi-Turn Evals', side: 'left', groupTitle: 'Testing & Security' },
          { title: 'Prompt Injection Defenses', side: 'left', groupTitle: 'Testing & Security' },
          { title: 'Model Routing & Rate Limits', side: 'right', groupTitle: 'Production Ops' },
          { title: 'Cost & Latency Telemetry', side: 'right', groupTitle: 'Production Ops' },
        ],
      },
    ]),
    faqs: [
      {
        question: 'Should I build my first agent from scratch or use a framework?',
        answer: 'Build your very first 50-line agent loop from scratch using raw tool/function calling—once you understand the loop, frameworks like LangGraph, OpenAI Agents SDK, or Pydantic AI make total sense.',
      },
    ],
  },

  // =========================================================================
  // 5. FRONTEND DEVELOPER — Full roadmap.sh multi-phase density + AI in Dev
  // =========================================================================
  {
    slug: 'frontend',
    title: 'Frontend Developer',
    shortTitle: 'Frontend',
    kind: 'role',
    category: 'Web Development',
    tagline: 'Step-by-step guide to becoming a modern Frontend Developer in 2026.',
    description:
      'From how the Internet and browsers work to HTML, CSS, JavaScript, React, TypeScript, AI-assisted coding, bundlers, testing, security, SSR/SSG, performance, and mobile/desktop apps.',
    isPopular: true,
    hasBeginnerTrack: true,
    estimatedWeeks: 18,
    relatedSlugs: ['react', 'javascript', 'typescript', 'css', 'backend', 'fullstack'],
    nodes: buildRichSections('frontend', [
      {
        primaryTitle: 'Internet',
        primaryDesc: 'Understand the browser request-response cycle: HTTP, DNS, domains, hosting, and critical rendering path.',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development',
        items: [
          { title: 'How does the internet work?', side: 'right' },
          { title: 'What is HTTP?', side: 'right' },
          { title: 'What is Domain Name?', side: 'right' },
          { title: 'What is hosting?', side: 'right' },
          { title: 'DNS and how it works?', side: 'right' },
          { title: 'Browsers and how they work?', side: 'right' },
        ],
      },
      {
        primaryTitle: 'HTML',
        primaryDesc: 'Semantic landmarks (<main>, <article>, <nav>), accessible forms, native validation, and SEO basics.',
        items: [
          { title: 'Semantic HTML', side: 'left' },
          { title: 'Forms & Validation', side: 'left' },
          { title: 'Accessibility Basics', side: 'right' },
        ],
      },
      {
        primaryTitle: 'CSS',
        primaryDesc: 'Master the box model, cascade, Flexbox, CSS Grid, responsive media/container queries, and CSS variables.',
        items: [
          { title: 'Flexbox & CSS Grid', side: 'left' },
          { title: 'Responsive Design', side: 'left' },
          { title: 'Tailwind CSS', side: 'right', crossLinkSlug: 'tailwind' },
        ],
      },
      {
        primaryTitle: 'JavaScript',
        primaryDesc: 'Core syntax, closures, DOM events, Fetch API, Promises, async/await, and the Event Loop.',
        items: [
          { title: 'DOM Manipulation', side: 'left' },
          { title: 'Fetch & Async/Await', side: 'left' },
          { title: 'Closures & Event Loop', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Version Control & Packages',
        primaryDesc: 'Git branching/PRs on GitHub/GitLab plus managing dependencies cleanly with npm, pnpm, yarn, or Bun.',
        items: [
          { title: 'Git & GitHub', side: 'left', crossLinkSlug: 'git-github' },
          { title: 'npm', side: 'right', groupTitle: 'Package Managers', gridCols: 2, rec: 'recommended' },
          { title: 'pnpm', side: 'right', groupTitle: 'Package Managers', gridCols: 2, rec: 'recommended' },
          { title: 'yarn', side: 'right', groupTitle: 'Package Managers', gridCols: 2, rec: 'alternative' },
          { title: 'Bun', side: 'right', groupTitle: 'Package Managers', gridCols: 2, rec: 'alternative' },
        ],
      },
      {
        primaryTitle: 'Pick a Framework',
        primaryDesc: 'Choose one modern component framework and master state, routing, and data fetching.',
        items: [
          { title: 'React', side: 'left', groupTitle: 'Frameworks (pick one)', gridCols: 2, crossLinkSlug: 'react' },
          { title: 'Vue.js', side: 'left', groupTitle: 'Frameworks (pick one)', gridCols: 2, crossLinkSlug: 'vue' },
          { title: 'Angular', side: 'left', groupTitle: 'Frameworks (pick one)', gridCols: 2, crossLinkSlug: 'angular' },
          { title: 'Svelte / Solid JS', side: 'left', groupTitle: 'Frameworks (pick one)', gridCols: 2, rec: 'alternative' },

          { title: 'Next.js', side: 'right', groupTitle: 'Ecosystems & SSR', gridCols: 2, crossLinkSlug: 'nextjs' },
          { title: 'Astro / Nuxt', side: 'right', groupTitle: 'Ecosystems & SSR', gridCols: 2, rec: 'alternative' },
          { title: 'TypeScript', side: 'right', groupTitle: 'Ecosystems & SSR', crossLinkSlug: 'typescript' },
        ],
      },
      {
        primaryTitle: 'AI Assisted Coding',
        phaseLabel: 'AI in Development',
        primaryDesc: 'Use LLM coding tools, prompting, MCP, and skills responsibly while reviewing every UI/security diff.',
        items: [
          { title: 'Claude Code', side: 'left', groupTitle: 'AI Tools', gridCols: 2, crossLinkSlug: 'claude-code' },
          { title: 'Codex', side: 'left', groupTitle: 'AI Tools', gridCols: 2, crossLinkSlug: 'codex' },
          { title: 'Grok Build', side: 'left', groupTitle: 'AI Tools', gridCols: 2, crossLinkSlug: 'grok-build' },
          { title: 'Copilot', side: 'left', groupTitle: 'AI Tools', gridCols: 2, rec: 'alternative' },
          { title: 'Prompting & MCP', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Bundlers, Linters & Testing',
        phaseLabel: 'Advanced Frontend',
        primaryDesc: 'Bundle cleanly with Vite, enforce quality with ESLint/Prettier/Biome, and test with Vitest and Playwright.',
        items: [
          { title: 'Vite', side: 'left', groupTitle: 'Build & Quality', gridCols: 2, rec: 'recommended' },
          { title: 'esbuild / Rollup', side: 'left', groupTitle: 'Build & Quality', gridCols: 2, rec: 'alternative' },
          { title: 'ESLint & Prettier', side: 'left', groupTitle: 'Build & Quality', gridCols: 2 },
          { title: 'Biome', side: 'left', groupTitle: 'Build & Quality', gridCols: 2, rec: 'alternative' },

          { title: 'Vitest', side: 'right', groupTitle: 'Testing (Unit & E2E)', gridCols: 2, rec: 'recommended' },
          { title: 'Playwright', side: 'right', groupTitle: 'Testing (Unit & E2E)', gridCols: 2, crossLinkSlug: 'playwright-testing' },
          { title: 'Cypress', side: 'right', groupTitle: 'Testing (Unit & E2E)', gridCols: 2, rec: 'alternative' },
          { title: 'Jest', side: 'right', groupTitle: 'Testing (Unit & E2E)', gridCols: 2, rec: 'alternative' },
        ],
      },
      {
        primaryTitle: 'Web Security & Auth',
        primaryDesc: 'Protect frontends against OWASP risks, XSS, CSRF, misconfigured CORS, and leaky CSP headers.',
        items: [
          { title: 'Auth Strategies (OAuth / JWT)', side: 'left' },
          { title: 'OWASP, CORS & CSP', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Performance, A11y & Deployment',
        primaryDesc: 'Optimize Core Web Vitals with Lighthouse & DevTools, ship accessible PWAs, and deploy on edge hosts.',
        items: [
          { title: 'Lighthouse & Core Web Vitals', side: 'left', groupTitle: 'Perf & Platforms' },
          { title: 'Design Systems & Web Components', side: 'left', groupTitle: 'Perf & Platforms' },
          { title: 'GitHub Pages / Vercel / Cloudflare', side: 'right', groupTitle: 'Deploy & Beyond' },
          { title: 'React Native / Electron / Tauri', side: 'right', groupTitle: 'Deploy & Beyond', rec: 'optional' },
        ],
      },
    ]),
    faqs: [
      {
        question: 'Should I learn React or plain JavaScript first?',
        answer: 'Learn JavaScript fundamentals (closures, arrays/objects, DOM, async/await, Fetch) first—React becomes intuitive overnight once JS clicks.',
      },
    ],
  },

  // =========================================================================
  // 6. BACKEND DEVELOPER — Full roadmap.sh multi-group density + AI in Dev
  // =========================================================================
  {
    slug: 'backend',
    title: 'Backend Developer',
    shortTitle: 'Backend',
    kind: 'role',
    category: 'Web Development',
    tagline: 'Step-by-step guide to becoming a modern Backend Developer in 2026.',
    description:
      'Master internet protocols, backend languages, SQL & NoSQL databases, APIs, auth, caching, security, containers, message brokers, and distributed scalability.',
    isPopular: true,
    hasBeginnerTrack: true,
    estimatedWeeks: 20,
    relatedSlugs: ['nodejs', 'python', 'postgresql', 'system-design', 'docker', 'api-security'],
    nodes: buildRichSections('backend', [
      {
        primaryTitle: 'Internet & Frontend Basics',
        primaryDesc: 'HTTP, DNS, TCP/IP, hosting, plus enough HTML/CSS/JS literacy to collaborate smoothly across the stack.',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side',
        items: [
          { title: 'How the Internet & HTTP Work', side: 'left' },
          { title: 'DNS, Domains & TLS', side: 'left' },
          { title: 'HTML / CSS / JS Basics', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Pick a Backend Language',
        primaryDesc: 'Choose one server language deeply—learn its concurrency model, package manager, and testing story.',
        items: [
          { title: 'Node.js / JS', side: 'left', groupTitle: 'Languages (pick one)', gridCols: 2, crossLinkSlug: 'nodejs' },
          { title: 'Python', side: 'left', groupTitle: 'Languages (pick one)', gridCols: 2, crossLinkSlug: 'python' },
          { title: 'Go', side: 'left', groupTitle: 'Languages (pick one)', gridCols: 2, crossLinkSlug: 'golang' },
          { title: 'Java', side: 'left', groupTitle: 'Languages (pick one)', gridCols: 2, crossLinkSlug: 'java' },
          { title: 'Rust', side: 'left', groupTitle: 'Languages (pick one)', gridCols: 2, crossLinkSlug: 'rust' },
          { title: 'C# / PHP / Ruby', side: 'left', groupTitle: 'Languages (pick one)', gridCols: 2, rec: 'alternative' },
          { title: 'Git & GitHub', side: 'right', crossLinkSlug: 'git-github' },
        ],
      },
      {
        primaryTitle: 'Relational Databases',
        primaryDesc: 'Design clean normalized schemas, write joins & CTEs, understand ACID transactions, and tune B-Tree indexes.',
        items: [
          { title: 'PostgreSQL', side: 'left', groupTitle: 'SQL Engines', gridCols: 2, crossLinkSlug: 'postgresql' },
          { title: 'MySQL / MariaDB', side: 'left', groupTitle: 'SQL Engines', gridCols: 2, rec: 'alternative' },
          { title: 'SQLite / MS SQL', side: 'left', groupTitle: 'SQL Engines', gridCols: 2, rec: 'alternative' },
          { title: 'ORMs, Migrations & N+1', side: 'right' },
        ],
      },
      {
        primaryTitle: 'Learn about APIs & Auth',
        primaryDesc: 'Build clean REST/gRPC/GraphQL APIs protected by modern authentication and authorization.',
        items: [
          { title: 'REST & OpenAPI Specs', side: 'left', groupTitle: 'API Styles', gridCols: 2, crossLinkSlug: 'rest-api' },
          { title: 'GraphQL', side: 'left', groupTitle: 'API Styles', gridCols: 2, crossLinkSlug: 'graphql' },
          { title: 'gRPC & JSON APIs', side: 'left', groupTitle: 'API Styles', gridCols: 2, rec: 'alternative' },

          { title: 'JWT & Cookie Auth', side: 'right', groupTitle: 'Authentication', gridCols: 2 },
          { title: 'OAuth 2.0 & OIDC', side: 'right', groupTitle: 'Authentication', gridCols: 2 },
          { title: 'SAML & API Keys', side: 'right', groupTitle: 'Authentication', gridCols: 2, rec: 'alternative' },
        ],
      },
      {
        primaryTitle: 'Caching, Web Servers & Security',
        primaryDesc: 'Speed up reads with Redis, reverse-proxy via Nginx/Caddy, hash passwords properly, and lock down OWASP threats.',
        items: [
          { title: 'Redis & Memcached', side: 'left', groupTitle: 'Caching & Servers' },
          { title: 'Nginx / Caddy / HTTP Cache', side: 'left', groupTitle: 'Caching & Servers' },
          { title: 'bcrypt / Argon2 Hashing', side: 'right', groupTitle: 'Web & API Security' },
          { title: 'OWASP, TLS, CORS & CSP', side: 'right', groupTitle: 'Web & API Security' },
          { title: 'API Security Checklist →', side: 'right', crossLinkSlug: 'api-security' },
        ],
      },
      {
        primaryTitle: 'AI Integration & Coding',
        phaseLabel: 'AI in Development',
        primaryDesc: 'Use coding agents responsibly and integrate LLM APIs with streaming, structured outputs, and RAG.',
        items: [
          { title: 'Streaming & Function Calling', side: 'left', groupTitle: 'Building AI Features' },
          { title: 'OpenAI / Anthropic / Gemini', side: 'left', groupTitle: 'Building AI Features' },
          { title: 'Codex & Claude Code', side: 'right', crossLinkSlug: 'codex' },
        ],
      },
      {
        primaryTitle: 'Containers, Brokers & Architecture',
        phaseLabel: 'Advanced Backend',
        primaryDesc: 'Package services with Docker, decouple slow work via Kafka/RabbitMQ, and pick right-sized architectural patterns.',
        items: [
          { title: 'Docker', side: 'left', groupTitle: 'Containers & Orchestration', crossLinkSlug: 'docker' },
          { title: 'Kubernetes', side: 'left', groupTitle: 'Containers & Orchestration', crossLinkSlug: 'kubernetes' },
          { title: 'Kafka & RabbitMQ', side: 'left', crossLinkSlug: 'kafka' },

          { title: 'Monolith vs Microservices', side: 'right', groupTitle: 'Patterns & Real-Time' },
          { title: 'WebSockets & SSE', side: 'right', groupTitle: 'Patterns & Real-Time' },
          { title: 'System Design Trail →', side: 'right', crossLinkSlug: 'system-design' },
        ],
      },
      {
        primaryTitle: 'Scaling DBs, NoSQL & Reliability',
        primaryDesc: 'Scale data with replication/sharding, pick NoSQL engines when workload fits, and implement observability & circuit breakers.',
        items: [
          { title: 'MongoDB', side: 'left', groupTitle: 'NoSQL Engines', gridCols: 2, crossLinkSlug: 'mongodb' },
          { title: 'Redis', side: 'left', groupTitle: 'NoSQL Engines', gridCols: 2, crossLinkSlug: 'redis' },
          { title: 'DynamoDB / Cassandra', side: 'left', groupTitle: 'NoSQL Engines', gridCols: 2, rec: 'alternative' },
          { title: 'Elasticsearch', side: 'left', groupTitle: 'NoSQL Engines', gridCols: 2, crossLinkSlug: 'elasticsearch' },

          { title: 'Replication & Sharding', side: 'right', groupTitle: 'Building for Scale' },
          { title: 'Rate Limiting & Backpressure', side: 'right', groupTitle: 'Building for Scale' },
          { title: 'Circuit Breakers & Telemetry', side: 'right', groupTitle: 'Building for Scale' },
        ],
      },
    ]),
    faqs: [
      {
        question: 'Which backend language should I start with?',
        answer: 'Node.js/TypeScript or Python are fastest to pick up; Go and Java shine for high-concurrency and enterprise backends. Pick ONE and go deep.',
      },
    ],
  },
];
