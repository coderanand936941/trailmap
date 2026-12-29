import type { Roadmap, RoadmapKind, RoadmapNode, ResourceLink, TopicFlashcard } from '../types/trailmap';
import { EXTRA_ROADMAPS } from './extraRoadmapsData';
import { FLAGSHIP_ROADMAPS } from './flagshipRoadmapsData';

type SeedTopicTuple = [
  id: string,
  title: string,
  description: string,
  tier: 'primary' | 'subtopic',
  sectionOrder: number,
  branchSide?: 'left' | 'right',
  recommendation?: 'recommended' | 'alternative' | 'optional',
  beginnerFriendly?: boolean,
  snippet?: string,
  docsUrl?: string,
  hours?: number,
];

function buildNodes(slug: string, tuples: SeedTopicTuple[]): RoadmapNode[] {
  return tuples.map(([id, title, description, tier, sectionOrder, branchSide, recommendation = 'recommended', beginnerFriendly = true, snippet, docsUrl, hours = 3]) => {
    const cleanQuery = encodeURIComponent(`${title} developer guide`);
    const resources: ResourceLink[] = [
      docsUrl
        ? { title: `${title} — Official Reference`, url: docsUrl, type: 'docs', free: true }
        : { title: `${title} — MDN / Official Search`, url: `https://developer.mozilla.org/en-US/search?q=${cleanQuery}`, type: 'docs', free: true },
      { title: `Deep Dive: ${title}`, url: `https://web.dev/search?q=${cleanQuery}`, type: 'article', free: true },
      { title: `Interactive Practice: ${title}`, url: `https://exercism.org`, type: 'interactive', free: true },
    ];
    const flashcards: TopicFlashcard[] = [
      {
        question: `Why does "${title}" matter in ${slug.replace(/-/g, ' ')}?`,
        answer: description,
        codeSnippet: snippet,
      },
      {
        question: `What is one common pitfall when applying ${title} in production?`,
        answer: `Skipping foundational mental models around ${title} leads to brittle code, poor debugging speed, and hard-to-scale architecture. Practice by building a tiny standalone example first.`,
      },
    ];
    return {
      id,
      title,
      description,
      tier,
      sectionOrder,
      branchSide,
      recommendation,
      beginnerFriendly,
      estimatedHours: hours,
      snippet,
      resources,
      flashcards,
    };
  });
}

function makeRichSpecRoadmap(
  slug: string,
  title: string,
  kind: RoadmapKind,
  category: string,
  tagline: string,
  milestones: { title: string; desc: string; subs: [string, string, ('recommended' | 'alternative' | 'optional')?][]; beginner?: boolean; snippet?: string; url?: string }[],
  relatedSlugs: string[],
  opts?: { isNew?: boolean; isPopular?: boolean; weeks?: number }
): Roadmap {
  const tuples: SeedTopicTuple[] = [];
  milestones.forEach((m, idx) => {
    const sec = idx + 1;
    const pId = `${slug}-m${sec}`;
    tuples.push([
      pId,
      m.title,
      m.desc,
      'primary',
      sec,
      undefined,
      'recommended',
      m.beginner ?? idx < 5,
      m.snippet,
      m.url,
      4,
    ]);
    m.subs.forEach(([st, sd, rec], sIdx) => {
      tuples.push([
        `${pId}-s${sIdx + 1}`,
        st,
        sd,
        'subtopic',
        sec,
        sIdx % 2 === 0 ? 'left' : 'right',
        rec ?? 'recommended',
        m.beginner ?? idx < 5,
        undefined,
        m.url,
        2,
      ]);
    });
  });

  return {
    slug,
    title,
    kind,
    category,
    tagline,
    description: `${tagline} Follow this step-by-step interactive trail, track every topic status, save personal notes, and test yourself with built-in flashcards.`,
    isNew: opts?.isNew,
    isPopular: opts?.isPopular,
    hasBeginnerTrack: true,
    estimatedWeeks: opts?.weeks ?? Math.max(4, milestones.length * 2),
    relatedSlugs,
    nodes: buildNodes(slug, tuples),
    faqs: [
      {
        question: `How long does it take to learn ${title}?`,
        answer: `With consistent daily practice (1.5–2 hours/day), most learners cover the core beginner track in ${Math.max(3, milestones.length)} to ${Math.max(6, milestones.length * 2)} weeks and reinforce everything by shipping 2–3 real projects.`,
      },
      {
        question: `Do I have to memorize every green or gray box?`,
        answer: `No! Purple badges mark recommended essentials, green badges are solid alternatives (pick one, not all), and gray badges can be learned whenever your project needs them.`,
      },
      {
        question: `What should I build alongside the ${title} trail?`,
        answer: `Pair every 2–3 primary milestones with a small hands-on build from the Projects tab—practical muscle memory beats passive reading every time.`,
      },
    ],
  };
}

export const BASE_ROADMAPS: Roadmap[] = [
  // 1. FRONTEND DEVELOPER (Flagship deep roadmap)
  {
    slug: 'frontend',
    title: 'Frontend Developer',
    shortTitle: 'Frontend',
    kind: 'role',
    category: 'Web Development',
    tagline: 'Step-by-step trail to becoming a modern Frontend Developer in 2026.',
    description: 'Everything from how browsers and the internet work to semantic HTML, modern CSS, TypeScript, React, testing, performance, and production shipping.',
    isPopular: true,
    hasBeginnerTrack: true,
    estimatedWeeks: 18,
    relatedSlugs: ['react', 'javascript', 'typescript', 'css', 'backend', 'fullstack'],
    nodes: buildNodes('frontend', [
      ['fe-internet', 'Internet Fundamentals', 'Understand the request-response cycle between browsers, DNS servers, TCP/IP, TLS encryption, and web hosting.', 'primary', 1, undefined, 'recommended', true, 'dig +short example.com\ncurl -I https://example.com', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work', 4],
      ['fe-http', 'How HTTP & HTTPS Work', 'Methods (GET, POST, PUT, DELETE), status codes (2xx, 3xx, 4xx, 5xx), headers, caching, and TLS handshakes.', 'subtopic', 1, 'left', 'recommended', true, undefined, 'https://developer.mozilla.org/en-US/docs/Web/HTTP', 2],
      ['fe-dns', 'DNS, Domains & Hosting', 'How human domain names resolve to IP addresses via recursive resolvers, A/CNAME records, and edge CDNs.', 'subtopic', 1, 'right', 'recommended', true, undefined, 'https://www.cloudflare.com/learning/dns/what-is-dns/', 2],
      ['fe-browsers', 'How Browsers Render Pages', 'Critical rendering path: HTML -> DOM, CSS -> CSSOM, Render Tree, Layout, Paint, and Compositing.', 'subtopic', 1, 'left', 'recommended', true, undefined, 'https://web.dev/articles/critical-rendering-path', 2],

      ['fe-html', 'HTML & Semantic Structure', 'Write meaningful markup using landmarks (<header>, <main>, <article>, <nav>), forms, and accessible attributes.', 'primary', 2, undefined, 'recommended', true, '<main>\n  <article aria-labelledby="post-title">\n    <h1 id="post-title">Semantic HTML</h1>\n  </article>\n</main>', 'https://developer.mozilla.org/en-US/docs/Web/HTML', 5],
      ['fe-forms', 'Forms & Native Validation', 'Input types, label binding, autocomplete tokens, required/pattern attributes, and Constraint Validation API.', 'subtopic', 2, 'left', 'recommended', true, undefined, 'https://developer.mozilla.org/en-US/docs/Learn/Forms', 2],
      ['fe-a11y', 'Accessibility (a11y) Basics', 'Keyboard navigation, focus rings, color contrast, screen-reader landmarks, and when (not) to use ARIA.', 'subtopic', 2, 'right', 'recommended', true, undefined, 'https://web.dev/learn/accessibility', 3],
      ['fe-seo', 'SEO & Metadata', 'Clean heading hierarchy, canonical tags, Open Graph cards, sitemaps, and semantic structured data.', 'subtopic', 2, 'left', 'optional', false, undefined, 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide', 2],

      ['fe-css', 'Modern CSS & Layouts', 'Master the box model, cascade & specificity, Flexbox, CSS Grid, custom properties, and responsive design.', 'primary', 3, undefined, 'recommended', true, '.card-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));\n  gap: 1.25rem;\n}', 'https://web.dev/learn/css', 8],
      ['fe-flex-grid', 'Flexbox & CSS Grid', 'Use Flexbox for 1D alignment and Grid for 2D page layouts, subgrid, and fluid card tracks.', 'subtopic', 3, 'left', 'recommended', true, undefined, 'https://css-tricks.com/snippets/css/complete-guide-grid/', 3],
      ['fe-responsive', 'Responsive & Container Queries', 'Mobile-first breakpoints, clamp() fluid typography, viewport units (dvh), and @container queries.', 'subtopic', 3, 'right', 'recommended', true, undefined, 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries', 2],
      ['fe-tailwind', 'Tailwind CSS (Utility-First)', 'Rapid UI styling with design tokens, responsive prefixes, state variants, and zero unused CSS.', 'subtopic', 3, 'right', 'alternative', true, undefined, 'https://tailwindcss.com/docs', 4],

      ['fe-js', 'JavaScript Core', 'Variables, closures, prototypes, DOM manipulation, Fetch API, Promises, async/await, and the Event Loop.', 'primary', 4, undefined, 'recommended', true, 'const loadUser = async (id: string) => {\n  const res = await fetch(`/api/users/${id}`);\n  if (!res.ok) throw new Error("Failed");\n  return res.json();\n};', 'https://javascript.info/', 14],
      ['fe-dom', 'DOM Manipulation & Events', 'querySelector, event delegation, bubbling/capturing, IntersectionObserver, and clean state updates.', 'subtopic', 4, 'left', 'recommended', true, undefined, 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model', 3],
      ['fe-async', 'Async JS, Promises & Event Loop', 'Call stack, microtask queue vs macrotask queue, Promise.all, AbortController, and error boundaries.', 'subtopic', 4, 'right', 'recommended', true, undefined, 'https://javascript.info/async', 4],

      ['fe-git', 'Version Control (Git & GitHub)', 'Commits, branching, rebasing vs merging, pull requests, resolving merge conflicts, and clean commit history.', 'primary', 5, undefined, 'recommended', true, 'git checkout -b feat/navbar\ngit add -p\ngit commit -m "feat: add command palette"', 'https://git-scm.com/doc', 4],
      ['fe-pkg', 'Package Managers & Tooling', 'npm, pnpm, lockfiles, semantic versioning (^ vs ~), npx scripts, ESLint, and Prettier.', 'primary', 6, undefined, 'recommended', true, 'pnpm install\npnpm run dev', 'https://pnpm.io/', 3],
      ['fe-vite', 'Build Tools (Vite & Bundlers)', 'ES modules, tree-shaking, code-splitting, hot module replacement (HMR), and bundle analysis.', 'subtopic', 6, 'left', 'recommended', true, undefined, 'https://vite.dev/guide/', 2],

      ['fe-frameworks', 'Frontend Framework (React)', 'Component trees, state & hooks, derived state, context, routing, and server-state caching.', 'primary', 7, undefined, 'recommended', true, 'function Counter() {\n  const [count, setCount] = useState(0);\n  return <button onClick={() => setCount(c => c + 1)}>{count}</button>;\n}', 'https://react.dev/learn', 16],
      ['fe-vue', 'Vue.js / Svelte (Alternative)', 'Reactive templates, single-file components, Pinia/Runes, and ergonomic fine-grained reactivity.', 'subtopic', 7, 'left', 'alternative', false, undefined, 'https://vuejs.org/guide/introduction.html', 6],
      ['fe-state', 'State & Data Fetching (TanStack Query)', 'Separate UI state from server cache; handle stale-while-revalidate, optimistic updates, and retries.', 'subtopic', 7, 'right', 'recommended', false, undefined, 'https://tanstack.com/query/latest', 4],

      ['fe-ts', 'TypeScript', 'Interfaces vs types, union narrowing, generics, utility types (Pick, Omit, Record), and strict null checks.', 'primary', 8, undefined, 'recommended', false, 'type ApiResult<T> =\n  | { ok: true; data: T }\n  | { ok: false; error: string };', 'https://www.typescriptlang.org/docs/', 10],
      ['fe-testing', 'Testing (Vitest & Playwright)', 'Unit tests for pure logic, component tests with Testing Library, and full browser E2E flows in Playwright.', 'primary', 9, undefined, 'recommended', false, 'test("opens drawer on click", async ({ page }) => {\n  await page.getByText("Internet").click();\n  await expect(page.getByRole("dialog")).toBeVisible();\n});', 'https://playwright.dev/', 6],
      ['fe-perf-sec', 'Web Security & Core Web Vitals', 'Prevent XSS/CSRF, apply CSP headers, optimize LCP/INP/CLS, lazy-load routes, and ship compressed assets.', 'primary', 10, undefined, 'recommended', false, undefined, 'https://web.dev/explore/learn-core-web-vitals', 5],
      ['fe-ssr', 'Meta-Frameworks & SSR (Next.js)', 'Server-side rendering, static generation, streaming, edge caching, and fullstack API routes.', 'primary', 11, undefined, 'optional', false, undefined, 'https://nextjs.org/docs', 8],
    ]),
    faqs: [
      { question: 'Should I learn React or plain JavaScript first?', answer: 'Learn core JavaScript (arrays, objects, closures, async/await, DOM) first. React becomes 5x easier once JS fundamentals click.' },
      { question: 'Is TypeScript mandatory for Frontend jobs?', answer: 'Nearly every modern production codebase uses TypeScript. Learn JS first, then layer TypeScript right alongside your first React project.' },
      { question: 'What is the fastest way to stand out as a Frontend beginner?', answer: 'Ship 3 polished, accessible, responsive projects with clean GitHub READMEs and live deployments—not 20 half-finished tutorial clones.' },
    ],
  },

  // 2. BACKEND DEVELOPER
  makeRichSpecRoadmap(
    'backend',
    'Backend Developer',
    'role',
    'Web Development',
    'Master APIs, databases, caching, authentication, queues, and scalable server systems.',
    [
      {
        title: 'Internet & OS Basics',
        desc: 'Networking, POSIX terminals, processes, threads, memory, I/O blocking vs non-blocking, and SSH.',
        subs: [
          ['TCP/IP, Ports & TLS', 'Understand sockets, handshakes, reverse proxies, and network latency.'],
          ['Linux Terminal & Processes', 'Bash scripting, systemd, permissions, stdin/stdout, and top/htop monitoring.'],
        ],
        snippet: 'ss -tulnp | grep 8080',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics',
      },
      {
        title: 'Pick a Backend Language',
        desc: 'Choose one primary runtime—Node.js/TypeScript, Python, Go, or Java—and learn its concurrency model deeply.',
        subs: [
          ['Node.js / TypeScript', 'Event-driven non-blocking I/O ideal for APIs and real-time services.', 'recommended'],
          ['Go / Python / Rust', 'Compiled speed with Go goroutines or Python productivity with FastAPI.', 'alternative'],
        ],
        snippet: 'app.get("/health", (req, res) => res.json({ status: "ok" }));',
        url: 'https://nodejs.org/en/docs',
      },
      {
        title: 'Relational Databases (PostgreSQL)',
        desc: 'Schemas, normalization, ACID transactions, foreign keys, B-Tree indexes, and EXPLAIN ANALYZE.',
        subs: [
          ['SQL Joins & Aggregations', 'INNER/LEFT joins, CTEs, window functions, and parameterized queries.'],
          ['Indexing & Query Tuning', 'Composite indexes, N+1 query prevention, and connection pooling.'],
        ],
        snippet: 'EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = $1;',
        url: 'https://www.postgresql.org/docs/',
      },
      {
        title: 'NoSQL & Caching (Redis)',
        desc: 'When to use document stores (MongoDB) vs in-memory key-value caches (Redis) and TTL eviction.',
        subs: [
          ['Redis Cache-Aside Pattern', 'Cache hot reads, rate-limiting counters, and pub/sub channels.'],
          ['Document Databases', 'Schema-flexible JSON collections and embedding vs referencing.', 'alternative'],
        ],
        url: 'https://redis.io/docs/',
      },
      {
        title: 'API Design & Auth',
        desc: 'RESTful resources, OpenAPI specs, pagination, idempotency keys, OAuth 2.0, JWTs, and RBAC.',
        subs: [
          ['REST vs GraphQL vs gRPC', 'Pick REST for public web APIs, gRPC for typed internal microservices.', 'recommended'],
          ['JWT, Sessions & OAuth2', 'HttpOnly secure cookies, token rotation, hashing passwords with Argon2/bcrypt.'],
        ],
        url: 'https://oauth.net/2/',
      },
      {
        title: 'Message Brokers & Async Jobs',
        desc: 'Decouple slow work (emails, PDFs, billing webhooks) with BullMQ, RabbitMQ, or Apache Kafka.',
        subs: [
          ['Retries & Dead-Letter Queues', 'Exponential backoff, idempotent workers, and poison-pill handling.'],
          ['WebSockets & SSE', 'Push live events cleanly without hammering your DB via polling.', 'optional'],
        ],
        url: 'https://www.rabbitmq.com/docs',
      },
      {
        title: 'Containers, Testing & Observability',
        desc: 'Dockerize services, write integration tests against real DBs, and emit structured logs & OpenTelemetry traces.',
        subs: [
          ['Docker & Docker Compose', 'Reproducible local DBs and multi-stage slim production containers.'],
          ['Logs, Metrics & Tracing', 'Structured JSON logs, Prometheus metrics, and health/readiness probes.'],
        ],
        url: 'https://docs.docker.com/',
      },
    ],
    ['nodejs', 'python', 'postgresql', 'system-design', 'docker', 'api-security'],
    { isPopular: true, weeks: 20 }
  ),

  // 3. FULL STACK DEVELOPER
  makeRichSpecRoadmap(
    'fullstack',
    'Full Stack Developer',
    'role',
    'Web Development',
    'Ship complete end-to-end products: UI, APIs, databases, auth, CI/CD, and cloud hosting.',
    [
      {
        title: 'HTML, CSS & Responsive UI',
        desc: 'Semantic web structure, Flexbox/Grid, Tailwind CSS, and accessible interactive forms.',
        subs: [
          ['Tailwind & Component Patterns', 'Build reusable design systems quickly with utility tokens.'],
          ['Browser DevTools Mastery', 'Inspect network waterfalls, layout shifts, and storage.', 'optional'],
        ],
      },
      {
        title: 'JavaScript & TypeScript End-to-End',
        desc: 'Share strict types and validation schemas (Zod) across client and server.',
        subs: [
          ['Shared Validation Schemas', 'Validate form inputs and backend payloads from one source of truth.'],
          ['Async Flows & Error Handling', 'Graceful loading states, retries, and optimistic UI.'],
        ],
      },
      {
        title: 'React + Modern Meta-Framework',
        desc: 'Build interactive client SPAs and SSR/fullstack routes with React Router or Next.js.',
        subs: [
          ['Client vs Server State', 'Avoid duplicating API payloads in client state stores.'],
          ['Auth & Protected Routes', 'Session cookies, middleware guards, and role-based UI.'],
        ],
      },
      {
        title: 'Backend APIs & PostgreSQL',
        desc: 'Node.js REST endpoints, database migrations, ORMs (Prisma/Drizzle), and safe transactions.',
        subs: [
          ['Migrations & Seeding', 'Version-control schema changes safely across environments.'],
          ['File Uploads & Object Storage', 'Presigned S3/R2 URLs rather than bloating your app server.'],
        ],
      },
      {
        title: 'Testing, Docker & CI/CD',
        desc: 'Automated lint/typecheck/build pipelines via GitHub Actions and zero-downtime deploys.',
        subs: [
          ['GitHub Actions Workflows', 'Run Vitest + Playwright + build verification on every pull request.'],
          ['Monitoring & Error Tracking', 'Structured logs, uptime pings, and crash alerts.'],
        ],
      },
    ],
    ['frontend', 'backend', 'react', 'typescript', 'nodejs', 'postgresql'],
    { isPopular: true, weeks: 22 }
  ),

  // 4. DEVOPS ENGINEER
  makeRichSpecRoadmap(
    'devops',
    'DevOps Engineer',
    'role',
    'Cloud & Infrastructure',
    'Bridge development and operations with Linux, containers, IaC, CI/CD, and observability.',
    [
      {
        title: 'Linux & Networking Essentials',
        desc: 'Shell scripting, permissions, systemd, DNS, HTTP/TLS, firewalls, and load balancers.',
        subs: [
          ['Bash & Automation Scripting', 'Automate backups, log rotation, and health checks cleanly.'],
          ['Reverse Proxies (Nginx/Caddy)', 'TLS termination, gzip/brotli, rate limiting, and upstream health checks.'],
        ],
      },
      {
        title: 'Git & CI/CD Pipelines',
        desc: 'Automate testing, artifact signing, Docker image builds, and staged rollouts.',
        subs: [
          ['GitHub Actions / GitLab CI', 'Matrix builds, secret management, caching, and OIDC cloud auth.'],
          ['Blue/Green & Canary Deploys', 'Roll out changes safely with instant rollback triggers.'],
        ],
      },
      {
        title: 'Containers & Kubernetes',
        desc: 'Docker multi-stage builds, container security, Pods, Deployments, Services, Ingress, and Helm.',
        subs: [
          ['Docker Best Practices', 'Non-root users, distroless base images, and layer caching.'],
          ['Kubernetes Core Objects', 'Namespaces, ConfigMaps, Secrets, HPA autoscaling, and probes.'],
        ],
      },
      {
        title: 'Infrastructure as Code (Terraform)',
        desc: 'Declaratively provision VPCs, managed DBs, buckets, and IAM roles with remote state locking.',
        subs: [
          ['Modules & State Management', 'Separate dev/staging/prod workspaces and prevent drift.'],
          ['Configuration Management', 'Ansible playbooks for bare-metal or VM bootstrapping.', 'alternative'],
        ],
      },
      {
        title: 'Cloud Platforms & Observability',
        desc: 'AWS/GCP fundamentals, Prometheus, Grafana dashboards, OpenTelemetry tracing, and incident runbooks.',
        subs: [
          ['SLIs, SLOs & Alerting', 'Alert on customer-facing symptoms rather than noisy CPU spikes.'],
          ['Secrets & Zero-Trust IAM', 'Least privilege roles, short-lived tokens, and audit logs.'],
        ],
      },
    ],
    ['docker', 'kubernetes', 'terraform', 'linux', 'aws', 'ci-cd'],
    { isPopular: true, weeks: 20 }
  ),

  // 5. REACT
  makeRichSpecRoadmap(
    'react',
    'React Developer',
    'skill',
    'Frontend Frameworks',
    'Think in components, hooks, rendering behavior, routing, forms, and production React patterns.',
    [
      {
        title: 'JSX, Components & Props',
        desc: 'Pure render functions, composition with children, keys in lists, and unidirectional data flow.',
        subs: [
          ['Composition over Inheritance', 'Keep props clean using slots and custom wrapper components.'],
          ['Reconciliation & Keys', 'Why stable keys prevent subtle state bugs on list reorder.'],
        ],
        snippet: 'items.map(item => <TopicCard key={item.id} item={item} />)',
        url: 'https://react.dev/learn',
      },
      {
        title: 'Hooks & State Architecture',
        desc: 'useState, useReducer, useRef, derived state (avoiding unnecessary effects!), and custom hooks.',
        subs: [
          ['You Might Not Need an Effect', 'Compute derived values during render instead of syncing state in useEffect.'],
          ['Custom Reusable Hooks', 'Extract debounce, localStorage, and keyboard shortcuts cleanly.'],
        ],
      },
      {
        title: 'Routing & Server State',
        desc: 'React Router nested layouts, URL search params as state, TanStack Query caching & mutations.',
        subs: [
          ['URL as Single Source of Truth', 'Store filters, tabs, and pagination in query params so links are shareable.'],
          ['Optimistic UI Updates', 'Instant UI feedback with clean rollback on network error.'],
        ],
      },
      {
        title: 'Performance & Code Splitting',
        desc: 'React.lazy, Suspense boundaries, memoization only where profiled, and virtualizing huge lists.',
        subs: [
          ['React DevTools Profiler', 'Measure commit flamegraphs before micro-optimizing renders.'],
          ['Error Boundaries & Testing', 'Catch runtime crashes gracefully and test user flows with Vitest/RTL.'],
        ],
      },
    ],
    ['frontend', 'typescript', 'javascript', 'nextjs'],
    { isPopular: true, weeks: 10 }
  ),

  // 6. JAVASCRIPT
  makeRichSpecRoadmap(
    'javascript',
    'JavaScript',
    'skill',
    'Languages',
    'Deep understanding of JS syntax, closures, prototypes, async execution, and browser APIs.',
    [
      {
        title: 'Types, Coercion & Scope',
        desc: 'Primitives vs references, let/const temporal dead zone, lexical scope, and strict equality (===).',
        subs: [
          ['Closures & Higher-Order Functions', 'How inner functions retain access to outer lexical environments.'],
          ['Destructuring & Spread', 'Immutable updates on arrays and nested objects.'],
        ],
      },
      {
        title: 'Prototypes, `this` & Classes',
        desc: 'Call-site binding rules for `this`, arrow functions, prototype chain lookup, and ES classes.',
        subs: [
          ['Event Delegation & DOM', 'Attach one listener to a parent container and inspect event.target.'],
          ['ES Modules (import/export)', 'Named vs default exports and static module analysis.'],
        ],
      },
      {
        title: 'Asynchronous JavaScript',
        desc: 'Call stack, Web APIs, Microtask queue (Promises) vs Task queue, async/await, and Fetch.',
        subs: [
          ['Promise Combinators', 'Promise.all, Promise.allSettled, Promise.race, and AbortController.'],
          ['Error Handling Patterns', 'try/catch blocks, typed error wrappers, and unhandledrejection guards.'],
        ],
      },
    ],
    ['typescript', 'frontend', 'nodejs', 'react'],
    { isPopular: true, weeks: 8 }
  ),

  // 7. TYPESCRIPT
  makeRichSpecRoadmap(
    'typescript',
    'TypeScript',
    'skill',
    'Languages',
    'Write self-documenting, refactor-safe JavaScript with strict static types and inference.',
    [
      {
        title: 'Type Inference & Primitives',
        desc: 'Annotate boundaries (function params & API payloads) and let TypeScript infer local expressions.',
        subs: [
          ['Interface vs Type Alias', 'Objects, intersections, declaration merging, and union compositions.'],
          ['Strict Mode Flags', 'strictNullChecks, noUncheckedIndexedAccess, and exactOptionalPropertyTypes.'],
        ],
      },
      {
        title: 'Narrowing & Discriminated Unions',
        desc: 'Eliminate impossible states using tagged unions, typeof/in guards, and exhaustive switch checks.',
        subs: [
          ['Type Predicates & Assertions', 'Custom runtime guards like `isUser(x): x is User`.'],
          ['Runtime Validation with Zod', 'Bridge compile-time types with untrusted API / form inputs.'],
        ],
      },
      {
        title: 'Generics & Utility Types',
        desc: 'Reusable generic helpers, keyof, typeof, Partial, Pick, Omit, Record, and ReturnType.',
        subs: [
          ['Conditional & Mapped Types', 'Transform API response types cleanly without duplicating interfaces.'],
          ['TSConfig for Monorepos & Vite', 'Path aliases, project references, and isolatedModules.'],
        ],
      },
    ],
    ['javascript', 'react', 'nodejs', 'fullstack'],
    { isPopular: true, weeks: 6 }
  ),

  // 8. NODE.JS
  makeRichSpecRoadmap(
    'nodejs',
    'Node.js',
    'skill',
    'Backend & Runtimes',
    'Build fast, resilient backend APIs, CLIs, and streams with Node.js.',
    [
      {
        title: 'Runtime, Event Loop & Modules',
        desc: 'libuv event loop phases, ESM vs CommonJS, process lifecycle, env config, and native test runner.',
        subs: [
          ['Streams & Buffers', 'Process large files and HTTP uploads without loading everything into RAM.'],
          ['Worker Threads & Child Processes', 'Offload CPU-heavy work so the main event loop stays responsive.'],
        ],
      },
      {
        title: 'HTTP APIs & Middleware',
        desc: 'Express / Fastify / Hono routing, validation, rate limiting, CORS, and centralized error handlers.',
        subs: [
          ['Authentication & Security', 'Helmet headers, JWT/Session cookies, CSRF protection, and input sanitization.'],
          ['Database Drivers & ORMs', 'pg pool management, Drizzle/Prisma queries, and graceful shutdown.'],
        ],
      },
    ],
    ['backend', 'typescript', 'postgresql', 'docker'],
    { weeks: 8 }
  ),

  // 9. PYTHON
  makeRichSpecRoadmap(
    'python',
    'Python',
    'skill',
    'Languages',
    'Clean, expressive Python from core data structures to FastAPI backends, automation, and data.',
    [
      {
        title: 'Core Syntax & Pythonic Idioms',
        desc: 'List/dict comprehensions, slicing, unpacking, truthiness, f-strings, and clean functions.',
        subs: [
          ['Virtual Envs & uv / pip', 'Isolate project dependencies cleanly with pyproject.toml and uv.'],
          ['Type Hints & Dataclasses', 'Static checking with mypy/pyright and Pydantic validation models.'],
        ],
      },
      {
        title: 'Iterators, Generators & AsyncIO',
        desc: 'Lazy evaluation with yield, context managers (`with`), decorators, and async/await coroutines.',
        subs: [
          ['Testing with pytest', 'Fixtures, parametrization, mocking, and coverage checks.'],
          ['Web APIs with FastAPI / Django', 'Auto-documented OpenAPI endpoints, dependency injection, and ORM migrations.'],
        ],
      },
    ],
    ['backend', 'ai-data-scientist', 'sql', 'docker'],
    { isPopular: true, weeks: 8 }
  ),

  // 10. SQL & POSTGRESQL
  makeRichSpecRoadmap(
    'sql',
    'SQL & Relational Databases',
    'skill',
    'Databases',
    'Query data confidently, design clean normalized schemas, and tune real-world database performance.',
    [
      {
        title: 'SELECT, Filtering & Joins',
        desc: 'WHERE, ORDER BY, LIMIT, GROUP BY, HAVING, and INNER/LEFT/FULL OUTER joins.',
        subs: [
          ['CTEs & Subqueries', 'Write readable multi-step analytical queries with WITH clauses.'],
          ['Window Functions', 'ROW_NUMBER(), RANK(), LAG(), and running totals without collapsing rows.'],
        ],
      },
      {
        title: 'Schema Design, Constraints & Indexes',
        desc: 'Primary/foreign keys, normal forms, ACID transactions, isolation levels, and B-Tree vs GIN indexes.',
        subs: [
          ['Transactions & Locks', 'BEGIN/COMMIT/ROLLBACK and avoiding deadlocks under concurrency.'],
          ['EXPLAIN ANALYZE', 'Spot sequential scans and optimize slow production queries.'],
        ],
      },
    ],
    ['postgresql', 'backend', 'data-analyst', 'system-design'],
    { isPopular: true, weeks: 6 }
  ),

  // 11. SYSTEM DESIGN
  makeRichSpecRoadmap(
    'system-design',
    'System Design',
    'skill',
    'Architecture',
    'Design scalable distributed systems: load balancing, caching, sharding, queues, and trade-offs.',
    [
      {
        title: 'Scale Fundamentals & Capacity Math',
        desc: 'Latency vs throughput, QPS estimation, vertical vs horizontal scaling, and CAP/PACELC trade-offs.',
        subs: [
          ['DNS, CDNs & Load Balancers', 'L4 vs L7 balancing, consistent hashing, and geo-routing.'],
          ['Rate Limiting Algorithms', 'Token bucket, sliding window log, and distributed Redis counters.'],
        ],
      },
      {
        title: 'Data Partitioning & Replication',
        desc: 'Leader-follower read replicas, multi-region writes, database sharding keys, and hot-key mitigation.',
        subs: [
          ['Caching Strategies', 'Cache-aside, write-through, thundering herd prevention, and CDN invalidation.'],
          ['Async Messaging & Event Streams', 'Kafka partitions, idempotency, outbox pattern, and eventual consistency.'],
        ],
      },
      {
        title: 'Real-World Case Studies',
        desc: 'URL shortener, chat app, news feed fan-out, rate limiter, and real-time notifications.',
        subs: [
          ['Read-Heavy vs Write-Heavy Design', 'Tailor storage engines (B-Tree vs LSM-Tree) to workload patterns.'],
          ['Failure Modes & Circuit Breakers', 'Timeouts, jittered retries, bulkheads, and graceful degradation.'],
        ],
      },
    ],
    ['backend', 'software-architect', 'devops', 'postgresql'],
    { isPopular: true, weeks: 10 }
  ),

  // 12. DOCKER & CONTAINERS
  makeRichSpecRoadmap(
    'docker',
    'Docker & Containers',
    'skill',
    'Cloud & Infrastructure',
    'Package applications reproducibly with clean Dockerfiles, Compose stacks, networking, and security.',
    [
      {
        title: 'Images, Containers & Layers',
        desc: 'Union filesystem layers, Dockerfile instructions, .dockerignore, and multi-stage builds.',
        subs: [
          ['Compose for Local Dev', 'Spin up app + Postgres + Redis with shared networks and healthchecks.'],
          ['Volumes & Persistence', 'Named volumes vs bind mounts so DB state survives container restarts.'],
        ],
      },
      {
        title: 'Production Hardening',
        desc: 'Run as non-root user, pin image digests, scan CVEs, and configure memory/CPU limits.',
        subs: [
          ['Image Registries & Tagging', 'GitHub Container Registry (GHCR), immutable SHA tags, and caching.'],
          ['Moving to Orchestration', 'When single-host Compose hits limits and Kubernetes or managed containers fit.'],
        ],
      },
    ],
    ['kubernetes', 'devops', 'backend', 'linux'],
    { weeks: 4 }
  ),

  // 13. GIT & GITHUB
  makeRichSpecRoadmap(
    'git-github',
    'Git and GitHub',
    'skill',
    'Developer Fundamentals',
    'Collaborate effortlessly with clean branches, interactive rebasing, pull requests, and Actions.',
    [
      {
        title: 'Snapshots, Staging & History',
        desc: 'Working tree vs staging area vs repository, meaningful commit messages, and git diff/log.',
        subs: [
          ['Branching & Merging', 'Feature branches, fast-forward vs 3-way merge, and resolving conflicts calmly.'],
          ['Undo Mistakes Safely', 'git restore, reset (--soft/--hard), revert for shared history, and reflog!'],
        ],
      },
      {
        title: 'GitHub Workflows & Automation',
        desc: 'Forks, pull requests, code review etiquette, branch protection, and GitHub Actions CI/Pages.',
        subs: [
          ['Rebase & Cherry-Pick', 'Keep PR history linear and grab single fixes across branches.', 'optional'],
          ['GitHub Pages & Releases', 'Publish static sites, semantic tags, and release notes automatically.'],
        ],
      },
    ],
    ['frontend', 'backend', 'devops', 'code-review'],
    { isPopular: true, weeks: 3 }
  ),

  // 14. DATA STRUCTURES & ALGORITHMS
  makeRichSpecRoadmap(
    'dsa',
    'Data Structures & Algorithms',
    'skill',
    'Computer Science',
    'Build sharp problem-solving intuition for interviews and real engineering performance.',
    [
      {
        title: 'Big-O & Linear Structures',
        desc: 'Time/space complexity, arrays, hash maps, two pointers, sliding window, stacks, and queues.',
        subs: [
          ['Hash Maps & Sets', 'Trade O(n) memory for O(1) average lookup and frequency counting.'],
          ['Binary Search Patterns', 'Search sorted arrays AND monotonic answer spaces.'],
        ],
      },
      {
        title: 'Trees, Graphs & Recursion',
        desc: 'DFS, BFS, shortest paths (Dijkstra), topological sort, heaps/priority queues, and tries.',
        subs: [
          ['Dynamic Programming', 'Recognize overlapping subproblems: memoization vs bottom-up tabulation.'],
          ['Greedy & Backtracking', 'State-space search for permutations, subsets, and constraint problems.'],
        ],
      },
    ],
    ['computer-science', 'python', 'javascript', 'system-design'],
    { weeks: 12 }
  ),

  // BEST PRACTICES (Visual interactive diagrams!)
  makeRichSpecRoadmap(
    'api-security',
    'API Security Best Practices',
    'best-practice',
    'Best Practices',
    'Actionable checklist to lock down REST & GraphQL APIs against OWASP API Top 10 threats.',
    [
      {
        title: 'Authentication & Token Hygiene',
        desc: 'Short-lived access tokens, rotating refresh tokens, PKCE for SPAs, and never putting secrets in URLs.',
        subs: [
          ['Prevent Broken Object-Level Auth (BOLA)', 'Always verify `record.ownerId === req.user.id` on every endpoint!'],
          ['Password & Secret Hashing', 'Use Argon2id/bcrypt and store API secrets in vault/env managers.'],
        ],
      },
      {
        title: 'Input Validation, Rate Limiting & Headers',
        desc: 'Strict schema validation (allowlists), per-IP & per-user rate limits, CORS allowlists, and TLS 1.3.',
        subs: [
          ['Avoid Mass Assignment', 'Explicitly pick allowed fields before writing request bodies to the database.'],
          ['Audit Logs & Error Masking', 'Never leak SQL stack traces in 500 responses; log correlation IDs internally.'],
        ],
      },
    ],
    ['backend', 'cyber-security', 'frontend-performance'],
    { isPopular: true, weeks: 2 }
  ),
  makeRichSpecRoadmap(
    'frontend-performance',
    'Frontend Performance Best Practices',
    'best-practice',
    'Best Practices',
    'Hit 95+ Lighthouse and crisp Core Web Vitals (LCP, INP, CLS) in real user sessions.',
    [
      {
        title: 'Loading & LCP Optimization',
        desc: 'Preload hero assets, compress images to WebP/AVIF, eliminate render-blocking CSS/JS, and use CDN caching.',
        subs: [
          ['Code Splitting & Tree Shaking', 'Lazy-load heavy charts, modals, and admin routes separately.'],
          ['Font Loading Strategy', 'Subset fonts and apply `font-display: swap` to prevent invisible text.'],
        ],
      },
      {
        title: 'Interactivity (INP) & Stability (CLS)',
        desc: 'Reserve explicit image dimensions, break up long JS tasks (>50ms), and virtualize big tables.',
        subs: [
          ['GPU-Friendly Animations', 'Animate `transform` and `opacity` instead of layout properties like `top/width`.'],
          ['Real-User Monitoring (RUM)', 'Measure p75 metrics from real devices, not just fast developer laptops.'],
        ],
      },
    ],
    ['frontend', 'react', 'backend-performance'],
    { weeks: 2 }
  ),
  makeRichSpecRoadmap(
    'backend-performance',
    'Backend Performance Best Practices',
    'best-practice',
    'Best Practices',
    'Eliminate N+1 queries, tune connection pools, cache smartly, and keep p99 latency predictable.',
    [
      {
        title: 'Database & Query Efficiency',
        desc: 'Add targeted indexes, select only needed columns, batch inserts, and fix N+1 ORM loops.',
        subs: [
          ['Keyset vs Offset Pagination', 'Use cursor pagination (`WHERE id > lastId`) on large tables instead of `OFFSET 100000`.'],
          ['Connection Pooling', 'Use PgBouncer or bounded app pools so spikes do not exhaust DB memory.'],
        ],
      },
      {
        title: 'Caching, Compression & Async Offloading',
        desc: 'Compress payloads (Brotli/Gzip), push heavy jobs to queues, and apply strict HTTP timeouts.',
        subs: [
          ['Prevent Cache Stampedes', 'Use request coalescing or staggered TTL jitter on hot keys.'],
          ['Load Testing Before Launch', 'Benchmark realistic traffic profiles with k6 or Locust.'],
        ],
      },
    ],
    ['backend', 'postgresql', 'system-design'],
    { weeks: 2 }
  ),
  makeRichSpecRoadmap(
    'code-review',
    'Code Review Best Practices',
    'best-practice',
    'Best Practices',
    'Make PR reviews fast, kind, thorough, and high-signal for the entire engineering team.',
    [
      {
        title: 'Before Opening a PR',
        desc: 'Keep PRs small (<300 lines), self-review your diff first, attach screenshots/tests, and explain the "why".',
        subs: [
          ['Automate Style with Linters', 'Let Prettier/ESLint/CI catch formatting so humans review architecture & edge cases.'],
          ['Clear PR Templates', 'Include context, testing steps, and rollback notes.'],
        ],
      },
      {
        title: 'Reviewing with Empathy & Rigor',
        desc: 'Prefix comments (`nit:`, `question:`, `blocker:`), ask open questions, and approve promptly once safe.',
        subs: [
          ['Focus on Correctness & Clarity', 'Check null/error edges, security boundaries, and naming readability.'],
          ['Celebrate Clean Solutions', 'Call out thoughtful tests or clean refactors—reviews build team culture!'],
        ],
      },
    ],
    ['git-github', 'fullstack', 'engineering-manager'],
    { weeks: 1 }
  ),
  makeRichSpecRoadmap(
    'aws-best-practices',
    'AWS Cloud Best Practices',
    'best-practice',
    'Best Practices',
    'Secure, cost-aware AWS architecture across IAM, VPCs, serverless, containers, and backups.',
    [
      {
        title: 'Identity, Billing & Account Hygiene',
        desc: 'Lock root account with MFA, use AWS Organizations + IAM Identity Center, and set zero-surprise billing alerts.',
        subs: [
          ['Least-Privilege IAM Roles', 'Prefer temporary short-lived IAM roles/OIDC over static long-lived access keys.'],
          ['Tag Everything for Cost', 'Track spend by environment, team, and service automatically.'],
        ],
      },
      {
        title: 'Resilience & Encryption',
        desc: 'Multi-AZ for stateful DBs, private subnets for workers, S3 block-public-access, and tested restore drills.',
        subs: [
          ['Automated Backups', 'Verify snapshot restores quarterly—an untested backup is hope, not a plan.'],
          ['CloudTrail & GuardDuty', 'Centralize security audit logs in an immutable account.'],
        ],
      },
    ],
    ['aws', 'devops', 'terraform'],
    { weeks: 2 }
  ),
  makeRichSpecRoadmap(
    'git-workflow',
    'Git Workflow Best Practices',
    'best-practice',
    'Best Practices',
    'Clean branching strategies, atomic commits, conventional messages, and conflict-free collaboration.',
    [
      {
        title: 'Atomic Commits & Trunk-Based Flow',
        desc: 'Commit small logical units, keep `main` always deployable, and integrate branches daily.',
        subs: [
          ['Conventional Commits', 'Use `feat:`, `fix:`, `docs:`, `chore:` for automatic changelogs.'],
          ['Never Commit Secrets', 'Use `.gitignore`, `.env.example`, and pre-commit secret scanning.'],
        ],
      },
    ],
    ['git-github', 'code-review', 'ci-cd'],
    { weeks: 1 }
  ),

  // ADDITIONAL ROLE ROADMAPS (Full directory coverage!)
  makeRichSpecRoadmap('devsecops', 'DevSecOps Engineer', 'role', 'Security & Cloud', 'Embed security scanning, supply-chain checks, and zero-trust posture directly into CI/CD.', [
    { title: 'AppSec & Threat Modeling', desc: 'OWASP Top 10, STRIDE modeling, and secure code defaults.', subs: [['SAST & DAST Scanning', 'Catch vulnerabilities automatically in PRs.'], ['Dependency & SBOM Audits', 'Track CVEs across npm/pip/container layers.']] },
    { title: 'Container & Cloud Hardening', desc: 'Signed container images, Pod security standards, and runtime anomaly detection.', subs: [['Secrets Rotation', 'Short-lived Vault/OIDC credentials everywhere.'], ['Compliance as Code', 'OPA/Gatekeeper policy enforcement.']] },
  ], ['devops', 'cyber-security', 'api-security'], { weeks: 16 }),

  makeRichSpecRoadmap('data-analyst', 'Data Analyst', 'role', 'Data & Analytics', 'Turn raw business data into crisp dashboards, SQL insights, and clear decisions.', [
    { title: 'Spreadsheets & Business Metrics', desc: 'Cohort retention, funnels, KPIs, pivot tables, and clean data hygiene.', subs: [['SQL Analytical Queries', 'Aggregations, CTEs, and window functions.'], ['Statistics Essentials', 'Distributions, confidence intervals, and A/B test pitfalls.']] },
    { title: 'Python / BI Dashboards', desc: 'Pandas data wrangling and storytelling dashboards in Looker, PowerBI, or Tableau.', subs: [['Data Storytelling', 'Design charts people understand in 5 seconds.'], ['Automated Reporting', 'Scheduled clean pipelines with dbt basics.']] },
  ], ['sql', 'python', 'postgresql'], { weeks: 14 }),

  makeRichSpecRoadmap('ai-data-scientist', 'AI and Data Scientist', 'role', 'Data & ML', 'Math foundations, tabular ML, deep learning, evaluation rigor, and production deployment.', [
    { title: 'Math & Python Foundations', desc: 'Linear algebra, probability, NumPy, Pandas, and exploratory visualization.', subs: [['Feature Engineering', 'Handle missing values, leakage, and skewed targets.'], ['Supervised & Unsupervised ML', 'Regression, trees, gradient boosting, and clustering.']] },
    { title: 'Neural Networks & Evaluation', desc: 'PyTorch fundamentals, cross-validation, metrics, and experiment tracking.', subs: [['Model Evaluation & Drift', 'Precision/recall, ROC-AUC, and production monitoring.'], ['Serving Models via APIs', 'FastAPI inference services and batch pipelines.']] },
  ], ['python', 'mlops', 'data-engineer'], { isPopular: true, weeks: 24 }),

  makeRichSpecRoadmap('data-engineer', 'Data Engineer', 'role', 'Data & Analytics', 'Build reliable ETL/ELT pipelines, data warehouses, streaming ingestion, and data quality gates.', [
    { title: 'SQL, Warehouses & Modeling', desc: 'Star schemas, BigQuery/Snowflake/ClickHouse, and partitioning.', subs: [['Batch Pipelines & dbt', 'Modular SQL transformations with automated data tests.'], ['Orchestration (Airflow)', 'DAG scheduling, retries, and backfills.']] },
    { title: 'Distributed Processing & Streaming', desc: 'Apache Spark, Kafka event streams, Parquet/Iceberg lakehouse formats.', subs: [['Data Quality & Observability', 'Schema contracts and freshness SLAs.'], ['Cloud Cost Optimization', 'Clustering, pruning, and storage tiering.']] },
  ], ['sql', 'python', 'kafka', 'aws'], { weeks: 18 }),

  makeRichSpecRoadmap('android', 'Android Developer', 'role', 'Mobile Development', 'Build polished native Android apps using Kotlin, Jetpack Compose, and clean architecture.', [
    { title: 'Kotlin & App Foundations', desc: 'Null safety, coroutines, Flow, Activity/Fragment lifecycles, and Gradle.', subs: [['Jetpack Compose UI', 'Declarative UI, state hoisting, animations, and Material 3.'], ['Navigation & Local Storage', 'Compose Navigation, Room DB, and DataStore.']] },
    { title: 'Networking, DI & Play Release', desc: 'Retrofit/Ktor, Hilt dependency injection, offline sync, and Play Store signing.', subs: [['Compose Previews & Tests', 'UI tests and accessibility labels.'], ['Performance & Battery', 'WorkManager background jobs and memory profiling.']] },
  ], ['flutter', 'ios', 'git-github'], { weeks: 18 }),

  makeRichSpecRoadmap('ios', 'iOS Developer', 'role', 'Mobile Development', 'Craft smooth native iPhone & iPad apps with Swift, SwiftUI, and Apple frameworks.', [
    { title: 'Swift Language & Concurrency', desc: 'Optionals, value types vs classes, protocols, and Swift async/await actors.', subs: [['SwiftUI Declarative Layouts', '@State, @Observable, navigation stacks, and animations.'], ['Persistence & Networking', 'URLSession, Codable, SwiftData/CoreData, and Keychain.']] },
    { title: 'Testing, Profiling & App Store', desc: 'XCTest, Instruments memory checks, TestFlight beta, and App Store guidelines.', subs: [['Accessibility (VoiceOver)', 'Dynamic Type and clean accessibility labels.'], ['UIKit Interop', 'Bridge UIKit views cleanly when custom APIs require it.', 'optional']] },
  ], ['android', 'flutter', 'ux-design'], { weeks: 18 }),

  makeRichSpecRoadmap('postgresql-dba', 'PostgreSQL DBA', 'role', 'Databases', 'Run mission-critical Postgres clusters: vacuuming, replication, backups, and tuning.', [
    { title: 'Internals, MVCC & Vacuum', desc: 'Tuple visibility, autovacuum tuning, bloat prevention, and WAL logs.', subs: [['Indexing Deep Dive', 'B-Tree, GIN, GiST, BRIN, and partial indexes.'], ['Query Plan Diagnostics', 'Reading EXPLAIN (ANALYZE, BUFFERS) output fluently.']] },
    { title: 'High Availability & Backups', desc: 'Streaming replication, pgBackRest point-in-time recovery, and PgBouncer pooling.', subs: [['Zero-Downtime Migrations', 'Expand/contract pattern and concurrent index builds.'], ['Security & Auditing', 'Row-level security (RLS), TLS, and pgaudit.']] },
  ], ['sql', 'postgresql', 'backend'], { weeks: 14 }),

  makeRichSpecRoadmap('blockchain', 'Blockchain Developer', 'role', 'Specialized', 'Smart contracts, EVM internals, cryptographic primitives, security auditing, and dApps.', [
    { title: 'Cryptography & Consensus Basics', desc: 'Hashing, ECDSA signatures, Merkle trees, gas economics, and PoS consensus.', subs: [['Solidity & EVM', 'Storage layout, ABI encoding, events, and Foundry testing.'], ['Security & Audits', 'Prevent reentrancy, integer overflow, and oracle manipulation.']] },
    { title: 'Frontend Integration & L2s', desc: 'viem/wagmi wallet UX, indexing subgraphs, and Rollup scaling.', subs: [['Testnets & Mainnet Forking', 'Simulate transactions locally before signing.'], ['Upgradability Trade-offs', 'Transparent proxies vs immutable deployments.', 'optional']] },
  ], ['typescript', 'backend', 'web-security'], { weeks: 16 }),

  makeRichSpecRoadmap('qa', 'QA & Test Engineer', 'role', 'Quality & Testing', 'Ship reliable software with test strategies, Playwright/Cypress E2E, API suites, and CI quality gates.', [
    { title: 'Testing Mindset & Test Plans', desc: 'Testing pyramid, boundary analysis, exploratory testing, and bug reproduction.', subs: [['API Automation', 'Contract testing, Postman/Supertest, and fixture seeding.'], ['Browser E2E (Playwright)', 'Resilient locators, auto-waiting, trace viewer, and parallel CI.']] },
    { title: 'Performance & Accessibility QA', desc: 'Load testing with k6, visual regression snapshots, and axe-core accessibility audits.', subs: [['Flakiness Elimination', 'Isolate test state and avoid arbitrary `sleep()` calls.'], ['CI/CD Quality Gates', 'Fast smoke suites on PRs and nightly full regression runs.']] },
  ], ['playwright-testing', 'frontend', 'ci-cd'], { weeks: 12 }),

  makeRichSpecRoadmap('software-architect', 'Software Architect', 'role', 'Architecture', 'Make high-leverage technical decisions across modularity, distributed systems, and team alignment.', [
    { title: 'Design Principles & Boundaries', desc: 'Modular monoliths vs microservices, DDD bounded contexts, coupling & cohesion.', subs: [['Architecture Decision Records', 'Document context, trade-offs, and consequences with ADRs.'], ['API & Event Contracts', 'Backward-compatible versioning and schema governance.']] },
    { title: 'Reliability, Cost & Leadership', desc: 'Disaster recovery, multi-region SLAs, build-vs-buy analysis, and mentoring.', subs: [['Non-Functional Requirements', 'Design explicitly for latency, compliance, and operability.'], ['Evolutionary Architecture', 'Keep changes reversible with clean abstraction seams.']] },
  ], ['system-design', 'backend', 'software-design-architecture'], { weeks: 20 }),

  makeRichSpecRoadmap('cyber-security', 'Cyber Security', 'role', 'Security & Cloud', 'Defend networks, applications, and cloud infrastructure—and understand how attackers think.', [
    { title: 'Networking, OS & Threat Basics', desc: 'TCP/UDP packet flow, DNS, Linux permissions, Windows AD, and CIA triad.', subs: [['Web App Security (OWASP)', 'XSS, SQLi, SSRF, CSRF, IDOR, and secure session design.'], ['Cryptography Essentials', 'Symmetric vs asymmetric encryption, TLS, and key management.']] },
    { title: 'Blue Team & Pentesting Labs', desc: 'SIEM logs, incident response, Wireshark analysis, and legal CTF labs.', subs: [['Cloud IAM & Zero Trust', 'Harden S3, VPC routes, and identity federation.'], ['Security Automation', 'Detection rules and automated vulnerability triage.']] },
  ], ['api-security', 'linux', 'devsecops'], { weeks: 20 }),

  makeRichSpecRoadmap('ux-design', 'UX Designer', 'role', 'Design & Product', 'Design intuitive user journeys, wireframes, design systems, and accessible interfaces.', [
    { title: 'User Research & Information Architecture', desc: 'User interviews, jobs-to-be-done, user flows, and clear navigation hierarchies.', subs: [['Wireframing & Prototyping', 'Low-fi sketches to interactive Figma prototypes.'], ['Usability Testing', 'Observe 5 real users early—spot friction before engineering builds it.']] },
    { title: 'Design Systems & Accessibility', desc: 'Typography scale, color contrast (WCAG AA), spacing tokens, and developer handoff.', subs: [['Microcopy & Empty States', 'Guide users clearly when things load, fail, or start empty.'], ['HTML/CSS Fluency', 'Understand constraints like Flexbox, responsive breakpoints, and focus order.']] },
  ], ['frontend', 'css', 'product-manager'], { weeks: 14 }),

  makeRichSpecRoadmap('technical-writer', 'Technical Writer', 'role', 'Product & Docs', 'Write docs developers actually love reading: tutorials, API references, and architecture guides.', [
    { title: 'Docs-as-Code & Structure', desc: 'Markdown/MDX, Diátaxis framework (Tutorials, How-To, Reference, Explanation), and Git workflows.', subs: [['API Documentation (OpenAPI)', 'Clear curl examples, error codes, and quickstart guides.'], ['Clarity & Editing', 'Cut jargon, use active voice, and test every single code snippet!']] },
  ], ['git-github', 'devrel', 'frontend'], { weeks: 8 }),

  makeRichSpecRoadmap('game-developer', 'Game Developer', 'role', 'Game Development', 'Game loops, linear algebra, physics, shaders, asset pipelines, and Godot/Unity/Unreal.', [
    { title: 'Game Math & Engine Core', desc: 'Vectors, dot/cross products, delta-time game loops, collision detection, and input handling.', subs: [['Engine Pick (Godot / Unity)', 'Scene trees, prefabs, physics bodies, and state machines.'], ['Shaders & Lighting', '2D/3D materials, frame budgets (60+ FPS), and object pooling.']] },
    { title: 'Audio, UI & Shipping', desc: 'Game feel (juice), save files, profiling draw calls, and Steam/WebGL builds.', subs: [['Finish Small Games', 'Build Pong -> Platformer -> Mini Roguelite before your dream RPG!'], ['Multiplayer Basics', 'Client prediction and authoritative state.', 'optional']] },
  ], ['cpp', 'server-side-game-developer', 'dsa'], { weeks: 20 }),

  makeRichSpecRoadmap('server-side-game-developer', 'Server Side Game Dev', 'role', 'Game Development', 'Authoritative game servers, UDP/WebRTC netcode, matchmaking, leaderboards, and anti-cheat.', [
    { title: 'Real-Time Netcode & Protocols', desc: 'TCP vs UDP, tick rates, snapshot interpolation, and lag compensation.', subs: [['Matchmaking & Lobbies', 'Redis queues, skill rating (Elo/Glicko), and regional servers.'], ['Anti-Cheat & Economy Integrity', 'Validate every action server-side; never trust client state.']] },
  ], ['game-developer', 'backend', 'system-design'], { weeks: 16 }),

  makeRichSpecRoadmap('mlops', 'MLOps Engineer', 'role', 'Data & ML', 'Automate training pipelines, model registries, GPU serving, and production drift monitoring.', [
    { title: 'Reproducible Training Pipelines', desc: 'Data versioning, MLflow/W&B experiment tracking, Dockerized GPU environments.', subs: [['Model Serving & Quantization', 'ONNX, vLLM/Triton serving, batching, and latency SLAs.'], ['Monitoring & Retraining', 'Detect feature drift and automate safe shadow rollouts.']] },
  ], ['ai-data-scientist', 'devops', 'kubernetes'], { weeks: 16 }),

  makeRichSpecRoadmap('product-manager', 'Product Manager', 'role', 'Product & Docs', 'Discover user pain, prioritize ruthlessly, align engineering & design, and measure outcomes.', [
    { title: 'Discovery & Prioritization', desc: 'Customer interviews, problem framing, RICE/impact scoring, and concise PRDs.', subs: [['Metrics & Experimentation', 'North-star metrics, activation funnels, and A/B test guardrails.'], ['Technical Literacy', 'Understand APIs, data models, and trade-offs without micromanaging.']] },
  ], ['ux-design', 'data-analyst', 'engineering-manager'], { weeks: 10 }),

  makeRichSpecRoadmap('engineering-manager', 'Engineering Manager', 'role', 'Leadership', 'Grow engineers, establish healthy delivery cadence, and align technical strategy with business goals.', [
    { title: 'People, 1:1s & Career Growth', desc: 'Actionable feedback, psychological safety, hiring rubrics, and onboarding.', subs: [['Delivery & Execution', 'Unblock bottlenecks, manage tech debt openly, and scope milestones.'], ['Cross-Functional Alignment', 'Partner closely with Product & Design while protecting focus time.']] },
  ], ['software-architect', 'code-review', 'product-manager'], { weeks: 12 }),

  makeRichSpecRoadmap('devrel', 'Developer Relations', 'role', 'Product & Docs', 'Advocate for developers via tutorials, SDK feedback loops, demos, and vibrant communities.', [
    { title: 'Content, Demos & DX Feedback', desc: 'Write runnable quickstarts, record crisp 7-min walkthroughs, and surface friction back to product teams.', subs: [['Public Speaking & Workshops', 'Live coding calmly, community office hours, and Discord triage.'], ['Measuring DevRel Impact', 'Track activation, time-to-first-hello-world, and community contributions.']] },
  ], ['technical-writer', 'fullstack', 'git-github'], { weeks: 10 }),

  makeRichSpecRoadmap('cloud-architect', 'Cloud Architect', 'role', 'Cloud & Infrastructure', 'Design multi-account cloud foundations, networking, FinOps governance, and disaster recovery.', [
    { title: 'Networking & Multi-Account Setup', desc: 'VPC peering, Transit Gateway, IAM federation, and Landing Zones.', subs: [['Resilience & FinOps', 'RTO/RPO targets, reserved capacity, and serverless vs container economics.'], ['IaC Governance', 'Policy-as-code and automated drift checks.']] },
  ], ['aws', 'terraform', 'devops'], { isNew: true, weeks: 16 }),

  makeRichSpecRoadmap('sre', 'Site Reliability Engineer', 'role', 'Cloud & Infrastructure', 'Keep production fast and reliable via SLO error budgets, incident automation, and chaos testing.', [
    { title: 'SLOs, Error Budgets & Toil Reduction', desc: 'Define availability targets, automate repetitive ops work, and run blameless postmortems.', subs: [['Deep Observability', 'Distributed traces, flamegraphs, and saturation alerts.'], ['Capacity & Chaos Drills', 'Test failover before real traffic forces you to.']] },
  ], ['devops', 'kubernetes', 'linux'], { weeks: 16 }),

  makeRichSpecRoadmap('flutter', 'Flutter Developer', 'role', 'Mobile Development', 'Ship 60/120fps cross-platform iOS, Android, and Web apps from one Dart codebase.', [
    { title: 'Dart & Widget Composition', desc: 'Null safety, async/await, Stateless vs Stateful widgets, and RenderObject layout constraints.', subs: [['State & Routing (Riverpod / GoRouter)', 'Clean reactive state management and deep linking.'], ['Testing & Platform Channels', 'Widget tests, golden snapshots, and native Swift/Kotlin bridges.']] },
  ], ['android', 'ios', 'frontend'], { weeks: 14 }),

  // ADDITIONAL SKILL ROADMAPS
  makeRichSpecRoadmap('html', 'HTML', 'skill', 'Web Fundamentals', 'Semantic markup, accessible forms, media, tables, and modern native browser elements.', [
    { title: 'Document Structure & Semantics', desc: 'DOCTYPE, landmarks, headings hierarchy, lists, links, and native `<dialog>` / `<details>`.', subs: [['Forms & Inputs', 'Native validation, labels, fieldsets, and accessibility attributes.'], ['Media & Meta Tags', 'Responsive `<picture>`, SVG embedding, and Open Graph tags.']] },
  ], ['css', 'frontend', 'javascript'], { weeks: 2 }),

  makeRichSpecRoadmap('css', 'CSS', 'skill', 'Web Fundamentals', 'Layouts, cascade layers, animations, responsive typography, and design systems.', [
    { title: 'Box Model, Specificity & Selectors', desc: 'Margin collapse, box-sizing, `:has()`, `:is()`, and CSS variables.', subs: [['Flexbox & Grid Mastery', 'Build complex responsive layouts without fragile hacks.'], ['Transitions & Modern CSS', '@layer, container queries, scroll-snap, and fluid clamp().']] },
  ], ['html', 'tailwind', 'frontend'], { weeks: 4 }),

  makeRichSpecRoadmap('nextjs', 'Next.js', 'skill', 'Frontend Frameworks', 'App Router, Server Components, streaming SSR, caching, and fullstack deployment.', [
    { title: 'App Router & Server Components', desc: 'File-based layouts, loading/error boundaries, and choosing Server vs Client components.', subs: [['Data Fetching & Caching', 'Revalidation, Server Actions, and metadata SEO APIs.'], ['Middleware & Deployment', 'Auth checks, image optimization, and edge vs Node runtimes.']] },
  ], ['react', 'typescript', 'fullstack'], { isPopular: true, weeks: 6 }),

  makeRichSpecRoadmap('vue', 'Vue.js', 'skill', 'Frontend Frameworks', 'Approachable reactive components with Composition API, Vue Router, and Pinia.', [
    { title: 'Templates & Composition API', desc: 'ref, reactive, computed, watchEffect, props/emits, and `<script setup>`.', subs: [['Pinia & Vue Router', 'Clean modular stores and lazy route chunks.'], ['Nuxt Ecosystem', 'SSR and static generation when SEO matters.', 'optional']] },
  ], ['javascript', 'typescript', 'frontend'], { weeks: 6 }),

  makeRichSpecRoadmap('angular', 'Angular', 'skill', 'Frontend Frameworks', 'Batteries-included enterprise apps with Signals, standalone components, and RxJS.', [
    { title: 'Standalone Components & Signals', desc: 'Template control flow, Signal reactivity, dependency injection, and reactive forms.', subs: [['RxJS & HTTP Interceptors', 'Observables, switchMap, and auth token pipelines.'], ['Angular Router & Guards', 'Lazy feature routes and SSR hydration.']] },
  ], ['typescript', 'frontend', 'fullstack'], { weeks: 8 }),

  makeRichSpecRoadmap('tailwind', 'Tailwind CSS', 'skill', 'Web Fundamentals', 'Build custom UIs rapidly with utility classes, responsive modifiers, and CSS theme tokens.', [
    { title: 'Utility Workflow & Layout', desc: 'Spacing scale, flex/grid utilities, hover/focus states, and dark mode variants.', subs: [['Component Extraction', 'Keep templates clean with React/Vue components rather than giant `@apply` chains.'], ['Design Tokens & v4 CSS', '@theme customization and arbitrary values cleanly.']] },
  ], ['css', 'frontend', 'react'], { isPopular: true, weeks: 2 }),

  makeRichSpecRoadmap('golang', 'Go (Golang)', 'skill', 'Languages', 'Simple, fast compiled services with goroutines, channels, interfaces, and stdlib power.', [
    { title: 'Syntax, Structs & Interfaces', desc: 'Zero-value design, explicit error returns, implicit interfaces, and slices/maps.', subs: [['Goroutines & Channels', 'CSP concurrency, `select`, `sync.WaitGroup`, and `context.Context` cancellation.'], ['HTTP Services & Testing', 'net/http, table-driven tests, and single-binary deployment.']] },
  ], ['backend', 'docker', 'kubernetes'], { isPopular: true, weeks: 8 }),

  makeRichSpecRoadmap('rust', 'Rust', 'skill', 'Languages', 'Memory safety without a garbage collector—ownership, borrowing, traits, and fearless concurrency.', [
    { title: 'Ownership, Borrowing & Lifetimes', desc: 'Move semantics, immutable vs mutable references, and avoiding dangling pointers at compile time.', subs: [['Enums, Result & Pattern Matching', 'Algebraic data types and `?` error propagation.'], ['Traits, Cargo & Async Tokio', 'Zero-cost abstractions, workspace crates, and high-throughput servers.']] },
  ], ['system-design', 'backend', 'cpp'], { weeks: 12 }),

  makeRichSpecRoadmap('java', 'Java', 'skill', 'Languages', 'Strongly typed JVM engineering from core OOP & Streams to Spring Boot microservices.', [
    { title: 'Modern Java (17/21+) & Collections', desc: 'Records, sealed classes, streams, generics, and virtual threads.', subs: [['Spring Boot & JPA', 'Dependency injection, REST controllers, and transaction boundaries.'], ['JVM Tuning & Testing', 'JUnit 5, Mockito, Testcontainers, and GC basics.']] },
  ], ['backend', 'sql', 'software-design-architecture'], { weeks: 12 }),

  makeRichSpecRoadmap('cpp', 'C++', 'skill', 'Languages', 'High-performance systems, RAII memory management, modern C++20 templates, and game/engine code.', [
    { title: 'Memory, Pointers & RAII', desc: 'Stack vs heap, smart pointers (`unique_ptr`, `shared_ptr`), move semantics, and references.', subs: [['STL Containers & Algorithms', 'vector, unordered_map, spans, and ranges.'], ['CMake & Sanitizers', 'Compile cleanly with ASan/UBSan to catch memory bugs instantly.']] },
  ], ['dsa', 'game-developer', 'rust'], { weeks: 14 }),

  makeRichSpecRoadmap('postgresql', 'PostgreSQL', 'skill', 'Databases', 'The world’s most advanced open-source relational DB—JSONB, full-text search, and tuning.', [
    { title: 'PostgreSQL Superpowers', desc: 'JSONB indexing, CTEs, Partial/GIN indexes, pg_stat_statements, and Row-Level Security.', subs: [['Migrations & Connection Pooling', 'Safe lock timeouts and PgBouncer setups.'], ['Replication & Backups', 'Logical vs streaming replication and WAL archiving.']] },
  ], ['sql', 'postgresql-dba', 'backend'], { weeks: 6 }),

  makeRichSpecRoadmap('mongodb', 'MongoDB', 'skill', 'Databases', 'Document modeling, aggregation pipelines, compound indexes, and Atlas scaling.', [
    { title: 'Document Schema Patterns', desc: 'When to embed vs reference, schema validation, and compound ESR indexes.', subs: [['Aggregation Framework', '$match, $group, $lookup, and pagination performance.'], ['Replica Sets & Transactions', 'Write concerns and multi-document ACID trade-offs.']] },
  ], ['nodejs', 'backend', 'sql'], { weeks: 4 }),

  makeRichSpecRoadmap('redis', 'Redis', 'skill', 'Databases', 'Sub-millisecond caching, rate limiters, sorted sets, streams, and pub/sub.', [
    { title: 'Data Structures Beyond Strings', desc: 'Hashes, Sorted Sets (leaderboards!), HyperLogLog, Streams, and Lua atomicity.', subs: [['Eviction Policies & Persistence', 'LRU/LFU eviction, RDB snapshots vs AOF durability.'], ['Distributed Patterns', 'Caching strategies, session stores, and sliding-window rate limits.']] },
  ], ['backend', 'system-design', 'nodejs'], { weeks: 3 }),

  makeRichSpecRoadmap('graphql', 'GraphQL', 'skill', 'APIs & Architecture', 'Typed API schemas, resolvers, DataLoader batching, and client caching.', [
    { title: 'Schema Design & Resolvers', desc: 'Types, queries, mutations, input types, and pagination (Relay connections).', subs: [['Solving the N+1 Problem', 'Use DataLoader per request to batch nested database calls.'], ['Security & Depth Limits', 'Query complexity limits, persisted queries, and auth context.']] },
  ], ['rest-api', 'react', 'nodejs'], { weeks: 4 }),

  makeRichSpecRoadmap('rest-api', 'REST API Design', 'skill', 'APIs & Architecture', 'Clean resource modeling, HTTP semantics, versioning, OpenAPI docs, and backward compatibility.', [
    { title: 'Resources, Status Codes & Pagination', desc: 'Nouns over verbs, idempotency keys, cursor pagination, and consistent problem+json errors.', subs: [['OpenAPI / Swagger Contracts', 'Generate SDKs and interactive docs directly from schemas.'], ['Rate Limiting & Webhooks', 'HMAC signature verification and retry headers.']] },
  ], ['backend', 'api-security', 'graphql'], { weeks: 3 }),

  makeRichSpecRoadmap('kubernetes', 'Kubernetes', 'skill', 'Cloud & Infrastructure', 'Container orchestration: Pods, Services, Ingress, Helm, autoscaling, and debugging.', [
    { title: 'Control Plane & Workloads', desc: 'API Server, etcd, kubelet, Deployments, StatefulSets, and Jobs.', subs: [['Networking & Ingress', 'ClusterIP, LoadBalancer, CoreDNS, and NetworkPolicies.'], ['Observability & Helm', 'Readiness/liveness probes, resource quotas, and GitOps with ArgoCD.']] },
  ], ['docker', 'devops', 'terraform'], { isPopular: true, weeks: 10 }),

  makeRichSpecRoadmap('terraform', 'Terraform', 'skill', 'Cloud & Infrastructure', 'Provision cloud infrastructure reliably with HCL, modules, and remote state.', [
    { title: 'Providers, State & Modules', desc: 'Plan/apply lifecycle, S3+Lock remote state, reusable modules, and data sources.', subs: [['Drift & Environment Parity', 'Workspaces vs directory separation for dev/stage/prod.'], ['CI Automation', 'Automated `terraform plan` comments on pull requests.']] },
  ], ['aws', 'devops', 'cloud-architect'], { weeks: 5 }),

  makeRichSpecRoadmap('linux', 'Linux', 'skill', 'Developer Fundamentals', 'Navigate shells, permissions, processes, networking, systemd services, and SSH.', [
    { title: 'Filesystem, Permissions & CLI', desc: 'chmod/chown, pipes, grep/awk/sed, vim/nano basics, and package managers.', subs: [['Processes, Logs & Systemd', 'journalctl, service unit files, cron timers, and disk/RAM diagnostics.'], ['SSH & Firewall Hardening', 'Ed25519 keys, ufw/iptables, and troubleshooting ports.']] },
  ], ['devops', 'backend', 'cyber-security'], { isPopular: true, weeks: 6 }),

  makeRichSpecRoadmap('aws', 'AWS', 'skill', 'Cloud & Infrastructure', 'Master core AWS building blocks: IAM, VPC, EC2/ECS, S3, RDS, Lambda, and CloudWatch.', [
    { title: 'IAM, VPC & Compute', desc: 'Roles & policies, public vs private subnets, ALB, ECS/Fargate, and Lambda.', subs: [['Storage & Databases', 'S3 lifecycle rules, CloudFront CDN, RDS Postgres, and DynamoDB.'], ['Monitoring & Cost Control', 'CloudWatch alarms, AWS Budgets, and Well-Architected checklists.']] },
  ], ['aws-best-practices', 'devops', 'terraform'], { isPopular: true, weeks: 10 }),

  makeRichSpecRoadmap('computer-science', 'Computer Science', 'skill', 'Computer Science', 'CS fundamentals every self-taught or bootcamp dev benefits from knowing deeply.', [
    { title: 'How Computers Execute Code', desc: 'Binary, CPU caches, memory layout, compilers vs interpreters, and OS scheduling.', subs: [['Algorithms & Complexity', 'Sorting, graphs, hashing, and asymptotic analysis.'], ['Networking & Databases', 'TCP/IP layers, B-Trees, and concurrency primitives.']] },
  ], ['dsa', 'system-design', 'linux'], { weeks: 16 }),

  makeRichSpecRoadmap('software-design-architecture', 'Software Design & Architecture', 'skill', 'Architecture', 'Write maintainable codebases using clean boundaries, SOLID pragmatically, and design patterns.', [
    { title: 'Cohesion, Coupling & SOLID', desc: 'Single responsibility, dependency inversion, composition over inheritance.', subs: [['Practical Patterns', 'Strategy, Adapter, Factory, Observer—use when they simplify, not for buzzwords.'], ['Testing & Refactoring', 'Characterize legacy code and refactor safely in small steps.']] },
  ], ['software-architect', 'code-review', 'typescript'], { weeks: 8 }),

  makeRichSpecRoadmap('playwright-testing', 'Playwright & E2E Testing', 'skill', 'Quality & Testing', 'Fast, zero-flake end-to-end tests across Chromium, Firefox, and WebKit.', [
    { title: 'Locators, Assertions & Trace Viewer', desc: 'Role-based locators (`getByRole`), web-first assertions, and debugging CI traces.', subs: [['Auth Reuse & Network Mocking', 'Save storageState once and intercept flaky third-party APIs.'], ['Visual & Accessibility Checks', 'Snapshot diffs and axe-core sweeps in CI.']] },
  ], ['qa', 'frontend', 'ci-cd'], { isNew: true, weeks: 3 }),

  makeRichSpecRoadmap('ci-cd', 'CI/CD Pipelines', 'skill', 'Cloud & Infrastructure', 'Automate testing, builds, previews, and production releases with confidence.', [
    { title: 'Continuous Integration', desc: 'Fast feedback on PRs: lint, typecheck, unit/E2E tests, and dependency caching.', subs: [['Continuous Deployment', 'Artifact promotion, preview URLs, secret scopes, and instant rollbacks.']] },
  ], ['git-github', 'devops', 'docker'], { weeks: 3 }),

  makeRichSpecRoadmap('web-security', 'Web Security', 'skill', 'Security & Cloud', 'Protect web apps from XSS, CSRF, SSRF, clickjacking, and broken authentication.', [
    { title: 'Browser Defenses & Headers', desc: 'Content-Security-Policy (CSP), SameSite cookies, CORS rules, and output escaping.', subs: [['Server & Auth Defenses', 'Parameterized queries, rate limits, and secure password reset flows.']] },
  ], ['api-security', 'frontend', 'cyber-security'], { weeks: 4 }),

  makeRichSpecRoadmap('nginx', 'Nginx', 'skill', 'Cloud & Infrastructure', 'Reverse proxying, TLS certificates, static caching, gzip/brotli, and load balancing.', [
    { title: 'Server Blocks & Reverse Proxy', desc: 'location matching, proxy_pass headers, HTTP/2, and Let’s Encrypt automation.', subs: [['Caching & Rate Limiting', 'limit_req_zone, upstream health checks, and clean error pages.']] },
  ], ['linux', 'devops', 'backend'], { weeks: 2 }),

  makeRichSpecRoadmap('kafka', 'Apache Kafka', 'skill', 'Databases', 'High-throughput event streaming: topics, partitions, consumer groups, and offsets.', [
    { title: 'Topics, Partitions & Producers', desc: 'Partition keys for ordering, acks=all durability, and retention policies.', subs: [['Consumer Groups & Exactly-Once', 'Rebalancing, dead-letter topics, and schema registries.']] },
  ], ['data-engineer', 'system-design', 'backend'], { weeks: 5 }),
  ...EXTRA_ROADMAPS,
];

const flagshipMap = new Map(FLAGSHIP_ROADMAPS.map((r) => [r.slug, r]));
export const INITIAL_ROADMAPS: Roadmap[] = BASE_ROADMAPS.map((r) => flagshipMap.get(r.slug) ?? r);
