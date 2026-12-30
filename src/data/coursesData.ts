import type { CourseItem } from '../types/trailmap';

export const COURSES_AND_PACKS: CourseItem[] = [
  {
    slug: 'system-design-foundations',
    title: 'System Design Foundations',
    type: 'video-course',
    category: 'Architecture',
    description:
      'Go from a single server + database to load balancers, caching, read replicas, message queues, sharding, and resilient distributed systems.',
    author: 'TrailMap Core Team',
    authorRole: 'Systems & Infrastructure',
    durationLabel: '3h 20m',
    level: 'Intermediate',
    isNew: true,
    whatYouWillLearn: [
      'Estimate traffic capacity, QPS, and storage bottlenecks cleanly',
      'Apply Redis cache-aside without thundering-herd stampedes',
      'Decouple slow background work with Kafka & RabbitMQ queues',
      'Design URL shorteners, chat feeds, and rate limiters end-to-end',
    ],
    chapters: [
      {
        slug: 'how-systems-work',
        title: 'How Systems Work',
        lessons: [
          {
            slug: 'what-is-system-design',
            title: 'What is System Design & Trade-Off Thinking',
            duration: '7:55',
            videoSlotId: 'vid-course-sysdesign',
            free: true,
            summary:
              'Every architecture choice trades consistency, latency, cost, or simplicity. Learn how to frame constraints before drawing boxes.',
            keyTakeaways: [
              'Start with functional + non-functional requirements (p99 latency, availability, consistency).',
              'Never add microservices or Kafka unless scale or team topology justifies the complexity.',
              'Measure bottlenecks with real metrics before optimizing.',
            ],
            codeSnippet: '// Back-of-the-envelope QPS math\nconst dau = 1_000_000;\nconst avgQps = (dau * 10) / 86_400; // ~115 QPS\nconst peakQps = avgQps * 3;         // ~345 QPS',
          },
          {
            slug: 'vertical-vs-horizontal-scaling',
            title: 'Vertical vs Horizontal Scaling & Load Balancers',
            duration: '6:40',
            free: true,
            summary:
              'When to buy a bigger machine vs running stateless replicas behind an L4/L7 load balancer.',
            keyTakeaways: [
              'Keep application servers stateless so any instance can serve any request.',
              'Terminate TLS at the load balancer and use health checks to drain failing nodes.',
            ],
          },
        ],
      },
      {
        slug: 'caching-and-databases',
        title: 'Caching & Databases at Scale',
        lessons: [
          {
            slug: 'redis-cache-aside-patterns',
            title: 'Redis Cache-Aside, TTL Jitter & Stampede Prevention',
            duration: '7:35',
            videoSlotId: 'vid-be-caching',
            free: true,
            summary:
              'Speed up read-heavy endpoints 20x while avoiding stale cache bugs and thundering herds.',
            keyTakeaways: [
              'Always add small random jitter to cache TTLs so thousands of keys never expire simultaneously.',
              'Scope cache keys per tenant/user ID whenever payloads are personalized.',
            ],
            codeSnippet: 'const ttl = 300 + Math.floor(Math.random() * 45);\nawait redis.set(`user:${id}`, JSON.stringify(data), "EX", ttl);',
          },
          {
            slug: 'replication-and-sharding',
            title: 'Read Replicas, Sharding Keys & CAP Theorem',
            duration: '8:10',
            summary:
              'Split read traffic across followers and pick partition keys that prevent hot shards.',
            keyTakeaways: [
              'Handle replication lag cleanly—read-your-own-writes from primary right after mutations.',
              'Pick high-cardinality shard keys such as `tenant_id` or `user_id`.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'sql-mastery',
    title: 'SQL & PostgreSQL Mastery',
    type: 'video-course',
    category: 'Databases',
    description:
      'Master joins, CTEs, window functions, B-Tree & GIN indexes, transactions, and query plan tuning in PostgreSQL.',
    author: 'TrailMap Data Team',
    authorRole: 'Database Engineering',
    durationLabel: '2h 45m',
    level: 'Beginner',
    isNew: true,
    whatYouWillLearn: [
      'Write clean multi-step analytical queries with CTEs and Window Functions',
      'Design normalized schemas with foreign keys and constraints',
      'Read EXPLAIN ANALYZE output and eliminate slow sequential scans',
    ],
    chapters: [
      {
        slug: 'query-foundations',
        title: 'Query Foundations & Analytical SQL',
        lessons: [
          {
            slug: 'joins-ctes-and-window-functions',
            title: 'Joins, CTEs & Window Functions in Plain English',
            duration: '7:40',
            videoSlotId: 'vid-course-sql',
            free: true,
            summary:
              'Rank rows, compute running totals, and compare consecutive events without collapsing rows via GROUP BY.',
            keyTakeaways: [
              'Use `WITH` CTEs to break unreadable nested subqueries into clear named steps.',
              'Use `DENSE_RANK() OVER (PARTITION BY user_id ORDER BY total DESC)` for top-N per group.',
            ],
            codeSnippet: 'WITH ranked AS (\n  SELECT user_id, id, total,\n    DENSE_RANK() OVER (PARTITION BY user_id ORDER BY total DESC) AS rnk\n  FROM orders\n)\nSELECT * FROM ranked WHERE rnk <= 3;',
          },
        ],
      },
      {
        slug: 'indexing-and-tuning',
        title: 'Indexes, Transactions & Tuning',
        lessons: [
          {
            slug: 'composite-indexes-and-explain',
            title: 'Composite Indexes & Reading EXPLAIN ANALYZE',
            duration: '6:50',
            free: true,
            summary:
              'Order composite index columns by equality first, range second, and verify index scans.',
            keyTakeaways: [
              'Use `CREATE INDEX CONCURRENTLY` on live production Postgres tables to avoid blocking writes.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'ai-agents-and-codex-engineering',
    title: 'AI Agents, Codex & MCP Engineering',
    type: 'video-course',
    category: 'AI & Agents',
    description:
      'Build grounded RAG pipelines, Model Context Protocol (MCP) servers, structured outputs, evals, and agentic terminal coding workflows.',
    author: 'TrailMap AI Lab',
    authorRole: 'Applied AI Engineering',
    durationLabel: '3h 10m',
    level: 'Intermediate',
    isNew: true,
    whatYouWillLearn: [
      'Architect bounded ReAct & Planner-Executor agent loops safely',
      'Expose tools & resources cleanly using Model Context Protocol (MCP)',
      'Configure AGENTS.md and CLAUDE.md for predictable coding agent diffs',
      'Defend agents against indirect prompt injection and unsafe tool calls',
    ],
    chapters: [
      {
        slug: 'ai-engineering-core',
        title: 'LLM Foundations & Agents',
        lessons: [
          {
            slug: 'ai-engineer-architecture',
            title: 'The Modern AI Engineer Stack: RAG, Tools & Evals',
            duration: '7:55',
            videoSlotId: 'vid-ai-engineer',
            free: true,
            summary:
              'Connect structured LLM outputs, hybrid retrieval, tool calls, and regression evals into a reliable product.',
            keyTakeaways: [
              'Always validate LLM tool arguments strictly on the server with Zod/JSON Schema.',
              'Keep golden eval suites running in CI before swapping prompts or models.',
            ],
          },
          {
            slug: 'codex-and-claude-code-workflows',
            title: 'Codex & Claude Code Terminal Workflows',
            duration: '7:45',
            videoSlotId: 'vid-codex',
            free: true,
            summary:
              'Use AGENTS.md, git worktrees, and automated test verification to review clean diffs calmly.',
            keyTakeaways: [
              'Scope one task per branch/worktree and require passing builds before merging.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'javascript-foundations',
    title: 'JavaScript Foundations Pack',
    type: 'lesson-pack',
    category: 'Languages',
    description:
      '15 bite-sized interactive lessons & mini challenges covering closures, the event loop, async/await, and DOM patterns.',
    author: 'TrailMap Frontend Team',
    authorRole: 'Web Platform',
    durationLabel: '2h read',
    level: 'Beginner',
    projectsCount: 6,
    whatYouWillLearn: [
      'Predict call stack, microtask queue, and timer execution order every time',
      'Master closures, lexical scope, and immutable array/object transforms',
      'Handle Fetch errors and AbortController cancellations cleanly',
    ],
    chapters: [
      {
        slug: 'core-mechanics',
        title: 'Core JavaScript Mechanics',
        lessons: [
          {
            slug: 'event-loop-and-microtasks',
            title: 'Call Stack, Microtasks & Event Loop',
            duration: '10 min',
            videoSlotId: 'vid-skill-js-eventloop',
            free: true,
            summary: 'Why Promise callbacks always run before setTimeout(0).',
            keyTakeaways: ['Microtasks drain completely after every synchronous turn before the next macrotask runs.'],
          },
          {
            slug: 'closures-and-scope',
            title: 'Lexical Scope & Closures in Practice',
            duration: '8 min',
            free: true,
            summary: 'Build debouncers, private counters, and memoizers effortlessly.',
            keyTakeaways: ['Inner functions retain live bindings to outer scope variables.'],
          },
        ],
      },
    ],
  },
  {
    slug: 'git-mastery-pack',
    title: 'Git & GitHub Mastery Pack',
    type: 'lesson-pack',
    category: 'Developer Fundamentals',
    description:
      'Hands-on scenarios for branching, interactive rebase, resolving merge conflicts, and rescuing commits with reflog.',
    author: 'TrailMap DevOps Team',
    authorRole: 'Developer Tooling',
    durationLabel: '1h 30m',
    level: 'Beginner',
    projectsCount: 4,
    whatYouWillLearn: [
      'Navigate commits, branches, and detached HEAD without panic',
      'Rebase feature branches cleanly and recover mistakes via reflog',
    ],
    chapters: [
      {
        slug: 'git-essentials',
        title: 'Branching & Rescue Workflows',
        lessons: [
          {
            slug: 'branches-rebase-reflog',
            title: 'Branches, Rebase & Rescue with Reflog',
            duration: '7:30',
            videoSlotId: 'vid-skill-git',
            free: true,
            summary: 'Understand Git snapshots and undo local resets safely.',
            keyTakeaways: ['Never rewrite pushed history on shared `main`; use `git revert` on public commits.'],
          },
        ],
      },
    ],
  },
  {
    slug: 'fullstack-typescript-pack',
    title: 'Full Stack TypeScript & Zod Pack',
    type: 'lesson-pack',
    category: 'Web Development',
    description:
      'Share runtime validation schemas and strict TypeScript contracts seamlessly between React frontends and Node/Postgres APIs.',
    author: 'TrailMap Core Team',
    authorRole: 'Full Stack',
    durationLabel: '2h 15m',
    level: 'Intermediate',
    projectsCount: 5,
    whatYouWillLearn: [
      'Use Discriminated Unions to make impossible UI states unrepresentable',
      'Infer static TS types from runtime Zod schemas across API boundaries',
    ],
    chapters: [
      {
        slug: 'contracts-and-types',
        title: 'Shared Contracts & Narrowing',
        lessons: [
          {
            slug: 'shared-zod-contracts',
            title: 'Sharing Zod Schemas Across Frontend & Backend',
            duration: '7:50',
            videoSlotId: 'vid-course-ts-fullstack',
            free: true,
            summary: 'Single source of truth for validation and TypeScript autocomplete.',
            keyTakeaways: ['Parse untrusted JSON at API boundaries rather than casting with `as`.'],
          },
        ],
      },
    ],
  },
];
