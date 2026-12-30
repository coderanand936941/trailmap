export const BACKEND_DB_ARCH_SPECS = [
  {
    keys: ['node', 'express', 'backend', 'middleware', 'rest', 'api design', 'openapi', 'swagger', 'cors', 'workers', 'streams', 'fastapi', 'django', 'spring', 'laravel', 'aspnet', 'rails', 'php', 'ruby'],
    difficulty: 'Intermediate',
    readTimeMinutes: 8,
    codeLang: 'ts',
    en: {
      intro:
        'Backend services expose secure business logic, validate untrusted client input, talk to databases, and return predictable contracts (REST + OpenAPI or GraphQL). Whether running in Node.js (non-blocking Event Loop + libuv), Python (FastAPI/Django), Go, or Java Spring Boot, well-engineered APIs prioritize schema validation at the boundary, stateless auth, structured error envelopes, and graceful connection draining.',
      howItWorks:
        'An incoming HTTP request hits your reverse proxy (Nginx/Cloudflare), passes middleware layers (request ID logging, CORS, rate limiting, JWT/session auth, schema validation via Zod/Pydantic), runs controller/service logic against a pooled DB connection, and emits a standardized JSON status response (`200/201/400/401/403/404/429/500`).',
      steps: [
        'Validate every request `body`, `params`, and `query` at the API boundary with Zod/Pydantic—never pass raw `req.body` straight into DB queries.',
        'Return consistent HTTP status codes and clean error envelopes (`{ error: { code, message, requestId } }`) without leaking stack traces in production.',
        'Use proper pagination (`cursor`/`keyset` on large tables rather than slow deep `OFFSET`) and enforce max `limit` bounds.',
        'Add `Idempotency-Key` headers on payment/create POST mutations and structured JSON logs with correlation IDs.',
        'Document endpoints with an OpenAPI 3.1 spec so frontend SDKs, QA suites, and Postman collections stay in sync automatically.',
      ],
      codeTitle: 'Production Express / REST Endpoint with Validation & Safe Errors',
      code: `import express from 'express';
const app = express();
app.use(express.json({ limit: '100kb' }));

app.post('/api/v1/notes', async (req, res) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (title.length < 3 || title.length > 120) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Title must be 3-120 chars' } });
  }
  const saved = { id: crypto.randomUUID(), title, createdAt: new Date().toISOString() };
  return res.status(201).json({ data: saved });
});`,
      codeExplanation:
        'Caps JSON payload size (`100kb`), trims and bounds user input cleanly, and returns standard `400`/`201` REST envelopes.',
      useCases: [
        'Exposing mobile + web SaaS REST APIs backed by PostgreSQL/MongoDB.',
        'Designing idempotent webhook receivers for Stripe, GitHub, or Razorpay events.',
        'Streaming large exports or files in Node.js (`stream.pipeline`) without spiking RAM.',
        'Enforcing role-based access control (RBAC) and per-tenant rate limiting in middleware.',
      ],
      pitfalls: [
        'Blindly doing `Model.create(req.body)` (Mass Assignment vulnerability letting attackers set `role: "admin"`).',
        'Blocking Node.js single event loop thread with giant synchronous JSON parsing or heavy CPU crypto loops.',
        'Returning `200 OK` on failures (`{ success: false }`), breaking standard HTTP clients and monitors.',
        'Missing request payload size limits or database query timeouts under traffic spikes.',
      ],
      cheatsheet: [
        { commandOrConcept: '201 / 204 / 400 / 409', meaningEn: 'Created / No Content / Bad Input / Conflict (Duplicate)', meaningHi: 'नया रिकॉर्ड बना / खाली उत्तर / गलत इनपुट / डेटा टकराव (Conflict)' },
        { commandOrConcept: 'Idempotency-Key', meaningEn: 'Safely retries POST payments/orders without double charging', meaningHi: 'नेटवर्क फेल होने पर दोबारा रीक्वेस्ट से डबल पेमेंट रोकता है' },
        { commandOrConcept: 'Keyset Pagination', meaningEn: '`WHERE id > last_id LIMIT 20` — O(1) fast at page 10,000', meaningHi: 'बड़े डेटाबेस में लाखों रिकॉर्ड्स पर भी तेज़ पेजिनेशन' },
        { commandOrConcept: 'Graceful Shutdown', meaningEn: 'On SIGTERM, finish active requests & close DB pool cleanly', meaningHi: 'सर्वर बंद होने से पहले चल रही रिक्वेस्ट पूरी करके DB बंद करना' },
      ],
      miniChallenge:
        'Build a `/api/v1/tasks` route supporting cursor pagination (`?cursor=...&limit=10`), strict input validation, and an `Idempotency-Key` in-memory map for POST requests.',
      interviewQa: [
        {
          q: 'How is `PUT` different from `PATCH` in REST APIs?',
          a: '`PUT` replaces the entire target resource idempotently (omitted fields reset), while `PATCH` applies partial updates only to supplied fields.',
        },
        {
          q: 'Why does Keyset (Cursor) pagination beat `OFFSET` pagination at scale?',
          a: '`OFFSET 100000` still forces the DB engine to scan and discard 100,000 rows first; Keyset seeks directly via an indexed `WHERE (created_at, id) < (...)` in O(log N).',
        },
      ],
    },
    hi: {
      intro:
        'बैकएंड सर्विसेज आपके पूरे एप्लिकेशन का दिमाग होती हैं—ये क्लाइंट से आने वाले अनट्रस्टेड इनपुट को वैलिडेट करती हैं, बिज़नेस नियम चलाती हैं, डेटाबेस से बात करती हैं और तय REST या GraphQL फॉर्मेट में उत्तर देती हैं। चाहे Node.js हो, FastAPI/Django, Go या Spring Boot—एक मजबूत API हमेशा इनपुट सुरक्षा, कनेक्शन पूलिंग और साफ एरर हैंडलिंग पर टिकती है।',
      howItWorks:
        'क्लाइंट की HTTP रिक्वेस्ट पहले रिवर्स प्रॉक्सी (Nginx/Cloudflare) से होकर मिडलवेयर लेयर्स (लॉगिंग, CORS, रेट-लिमिट, JWT ऑथ और स्कीमा वैलिडेशन) में जाती है। इसके बाद कंट्रोलर डेटाबेस पूल से डेटा पढ़कर/लिखकर स्टैंडर्ड स्टेटस कोड (`200/201/400/401/404/500`) के साथ JSON रिस्पॉन्स भेजता है।',
      steps: [
        'हर आने वाले `req.body`, `params` और `query` को एंट्री पर ही Zod या Pydantic से जांचें—कभी भी कच्चा डेटा सीधे डेटाबेस में न डालें।',
        'हमेशा सही HTTP स्टेटस कोड और साफ JSON एरर स्ट्रक्चर (`{ error: { code, message } }`) भेजें और प्रोडक्शन में stack trace छुपाएँ।',
        'बड़ी टेबल्स में `OFFSET` की बजाय Cursor/Keyset पेजिनेशन और अधिकतम `limit` (जैसे 100) लागू करें।',
        'पेमेंट या ऑर्डर बनाने वाली `POST` APIs में `Idempotency-Key` हेडर सपोर्ट जोड़ें।',
        'OpenAPI / Swagger से API डॉक्यूमेंटेशन और ऑटोमैटिक टेस्टिंग एक साथ अपडेट रखें।',
      ],
      codeTitle: 'पेलोड लिमिट और सेफ वैलिडेशन वाला प्रोडक्शन REST API एंडपॉइंट',
      codeExplanation:
        'यह कोड आने वाले JSON का आकार `100kb` तक सीमित रखता है, टाइटल को ट्रिम करके चेक करता है और सही `400` या `201` उत्तर भेजता है।',
      useCases: [
        'वेब और मोबाइल ऐप के लिए PostgreSQL/MongoDB आधारित REST APIs बनाना।',
        'Stripe या Razorpay जैसे पेमेंट गेटवे के लिए idempotent वेबहुक रिसीवर तैयार करना।',
        'Node.js Streams से कम RAM में बड़ी CSV/PDF फाइलें डाउनलोड कराना।',
        'रोल-आधारित अनुमतियाँ (RBAC) और रेट-लिमिटिंग मिडलवेयर लागू करना।',
      ],
      pitfalls: [
        'सीधे `User.create(req.body)` चलाने से Mass Assignment बग—अटैकर `role: "admin"` भेज सकता है।',
        'Node.js के सिंगल थ्रेड को बड़े सिंक्रोनस लूप या भारी कैलकुलेशन से जाम कर देना।',
        'गलती होने पर भी `200 OK` के साथ `{ error: true }` भेजना।',
        'डेटाबेस क्वेरी पर टाइमआउट न लगाना जिससे धीमी क्वेरी पूरा सर्वर रोक दे।',
      ],
      miniChallenge:
        'एक `/api/v1/tasks` API बनाएँ जिसमें Cursor पेजिनेशन (`?cursor=...&limit=10`), इनपुट वैलिडेशन और `POST` पर `Idempotency-Key` चेक हो।',
      interviewQa: [
        {
          q: 'REST API में `PUT` और `PATCH` में क्या अंतर है?',
          a: '`PUT` पूरे रिसोर्स को नई वैल्यू से बदलता है (छोड़े गए फील्ड्स हट जाते हैं), जबकि `PATCH` सिर्फ भेजे गए कुछ फील्ड्स को आंशिक रूप से अपडेट करता है।',
        },
        {
          q: 'बड़े डेटा पर `OFFSET` पेजिनेशन से Cursor पेजिनेशन क्यों बेहतर है?',
          a: '`OFFSET 100000` पर डेटाबेस को पहले 1 लाख रो स्कैन करके फेंकनी पड़ती हैं; Cursor सीधे इंडेक्स (`WHERE id > last_id`) से मिलीसेकंड में अगली लिस्ट निकाल लेता है।',
        },
      ],
    },
  },

  {
    keys: ['sql', 'postgresql', 'mvcc', 'vacuum', 'explain analyze', 'index', 'mongodb', 'redis', 'kafka', 'elasticsearch', 'graphql', 'n+1'],
    difficulty: 'Intermediate',
    readTimeMinutes: 9,
    codeLang: 'sql',
    en: {
      intro:
        'Data infrastructure turns raw records into millisecond queries and reliable event streams: PostgreSQL gives ACID transactions, MVCC snapshot isolation, CTEs, window functions, and B-Tree/GIN/HNSW indexes; Redis powers sub-millisecond in-memory caching & rate limits; MongoDB excels at flexible JSON documents; and Apache Kafka decouples high-throughput event pipelines with durable partitioned logs.',
      howItWorks:
        'Relational engines like Postgres write every mutation to a Write-Ahead Log (WAL) before updating heap pages, keeping old row versions (tuples) alive via MVCC so readers never block writers (cleaned later by Autovacuum). Indexes build sorted B-Tree or inverted lookup structures that eliminate O(N) Sequential Scans when verified via `EXPLAIN ANALYZE`.',
      steps: [
        'Inspect slow SQL queries with `EXPLAIN (ANALYZE, BUFFERS)` first—never guess why a query lags.',
        'Create composite B-Tree indexes matching equality columns first (`tenant_id`) and range/sort columns second (`created_at DESC`).',
        'Avoid N+1 query explosions in ORMs and GraphQL resolvers by eager-loading joins or batching with DataLoader.',
        'For Redis caching (`cache-aside`), always pair TTLs with small random jitter (`300s + random`) to prevent stampedes.',
        'Always handle database pool limits (PgBouncer/max pool size) and wrap multi-step balance mutations inside ACID `BEGIN ... COMMIT` transactions.',
      ],
      codeTitle: 'PostgreSQL Composite Index, Window Function & EXPLAIN ANALYZE',
      code: `-- 1. Composite partial index covering hot tenant queries
CREATE INDEX CONCURRENTLY idx_orders_tenant_recent
  ON orders (tenant_id, created_at DESC)
  WHERE status = 'paid';

-- 2. Analytical Window Function (running revenue per user without GROUP BY collapse)
SELECT user_id, created_at, amount,
       SUM(amount) OVER (PARTITION BY user_id ORDER BY created_at) AS running_total
FROM orders;

-- 3. Verify Index Scan instead of Seq Scan
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, amount FROM orders WHERE tenant_id = 42 AND status = 'paid' ORDER BY created_at DESC LIMIT 20;`,
      codeExplanation:
        'Shows how a targeted `CONCURRENTLY` index supports fast keyset/top-20 queries without locking writes, plus `SUM() OVER` analytics and `EXPLAIN ANALYZE` diagnostics.',
      useCases: [
        'Powering low-latency leaderboards, rate limiters, and session caches in Redis.',
        'Running financial ledgers & strict transactional integrity in PostgreSQL.',
        'Streaming clickstreams, notifications, and audit pipelines across microservices with Kafka.',
        'Eliminating slow ORM N+1 waterfalls in GraphQL & REST backends.',
      ],
      pitfalls: [
        'Adding an index to every column indiscriminately, slowing down `INSERT`/`UPDATE` writes and bloating RAM.',
        'Using `CREATE INDEX` without `CONCURRENTLY` on huge live tables, locking production writes.',
        'Ignoring GraphQL query depth limits & DataLoader batching, allowing nested DoS queries.',
        'Treating Redis as primary durable storage without persistence (RDB/AOF) or fallback logic.',
      ],
      cheatsheet: [
        { commandOrConcept: 'EXPLAIN ANALYZE', meaningEn: 'Executes query and reveals actual scan type, rows & timings', meaningHi: 'क्वेरी चलाकर असली टाइम और Seq vs Index Scan दिखाता है' },
        { commandOrConcept: 'MVCC & VACUUM', meaningEn: 'Postgres multiversion reads + cleanup of dead row tuples', meaningHi: 'रीडर्स को ब्लॉक किए बिना ट्रांजैक्शन और पुराने टपल्स की सफाई' },
        { commandOrConcept: 'Cache-Aside + Jitter', meaningEn: 'Read cache -> miss -> DB -> cache with randomized TTL', meaningHi: 'कैश मिस पर DB से लाकर अलग-अलग TTL के साथ कैश भरना' },
        { commandOrConcept: 'Kafka Consumer Group', meaningEn: 'Balances topic partitions horizontally across worker instances', meaningHi: 'एक टॉपिक के अलग-अलग पार्टिशन को कई वर्कर्स में बाँटना' },
      ],
      miniChallenge:
        'Write a SQL `EXPLAIN ANALYZE` comparison on a 50k+ row table before and after adding a composite index `(category, created_at DESC)` and measure the buffer/ms speedup.',
      interviewQa: [
        {
          q: 'What is the N+1 query problem and how do you solve it?',
          a: 'Fetching 50 parent records in 1 query and then running 50 separate child queries inside a loop. Solve it with SQL `JOIN`, `WHERE id IN (...)` batching, ORM `.include()`, or GraphQL DataLoader.',
        },
        {
          q: 'How does column order inside a multi-column B-Tree index `(a, b)` affect queries?',
          a: 'Leftmost-prefix rule: `(a, b)` speeds up queries filtering by `(a)` or `(a AND b)`, but usually cannot efficiently serve queries filtering on `(b)` alone.',
        },
      ],
    },
    hi: {
      intro:
        'डेटाबेस और स्ट्रीमिंग सिस्टम हर स्केलेबल ऐप का आधार हैं: PostgreSQL मजबूत ACID ट्रांजैक्शन, MVCC, Window Functions और B-Tree/GIN इंडेक्स देता है; Redis मिलीसेकंड से भी कम समय में कैशिंग और रेट-लिमिटिंग संभालता है; MongoDB लचीले JSON डॉक्यूमेंट्स रखता है; और Apache Kafka इवेंट डेटा को तेज़ी से माइक्रोसर्विसेज में प्रवाहित करता है।',
      howItWorks:
        'PostgreSQL जैसा रिलेशनल इंजन हर बदलाव को पहले Write-Ahead Log (WAL) में लिखता है और MVCC तकनीक से पुराने रो वर्ज़न सुरक्षित रखकर बिना लॉक किए रीडिंग होने देता है (जिसे बाद में Autovacuum साफ करता है)। सही इंडेक्स O(N) पूरे टेबल स्कैन को बदलकर O(log N) इंडेक्स स्कैन बना देते हैं।',
      steps: [
        'किसी भी धीमी SQL क्वेरी पर अंदाज़ा लगाने की बजाय सबसे पहले `EXPLAIN (ANALYZE, BUFFERS)` चलाकर प्लान देखें।',
        'Composite Index में पहले बराबर तुलना (`tenant_id = ?`) और बाद में रेंज/सॉर्ट (`created_at DESC`) कॉलम रखें।',
        'ORM लूप्स या GraphQL रिज़ॉल्वर में N+1 क्वेरी समस्या से बचने के लिए `JOIN`, `IN (...)` या DataLoader इस्तेमाल करें।',
        'Redis कैश में हर बार TTL के साथ थोड़ा रैंडम जिटर (jitter) जोड़ें ताकि एक साथ हज़ारों कीज़ एक्सपायर न हों।',
        'पैसे या स्टॉक जैसे संवेदनशील बदलाव हमेशा `BEGIN ... COMMIT` ट्रांजैक्शन के अंदर करें।',
      ],
      codeTitle: 'PostgreSQL Composite Index, Window Function और EXPLAIN ANALYZE जांच',
      codeExplanation:
        '`CONCURRENTLY` बिना टेबल लॉक किए लाइव प्रोडक्शन पर इंडेक्स बनाता है और Window Function बिना डेटा समेटे हर पंक्ति के साथ कुल जोड़ दिखाता है।',
      useCases: [
        'Redis से तेज़ लीडरबोर्ड, सेशन स्टोर और API रेट-लिमिटिंग बनाना।',
        'PostgreSQL में फाइनेंशियल लेजर और जटिल रिपोर्टिंग क्वेरी चलाना।',
        'Kafka टॉपिक्स से ईमेल, एनालिटिक्स और नोटिफिकेशन पाइपलाइन को अलग (decouple) करना।',
        'GraphQL व APIs में DataLoader से डेटाबेस लोड 10 गुना कम करना।',
      ],
      pitfalls: [
        'हर कॉलम पर अंधाधुंध इंडेक्स बनाना, जिससे `INSERT`/`UPDATE` धीमे हो जाते हैं।',
        'लाइव भारी टेबल पर `CONCURRENTLY` के बिना इंडेक्स बनाकर पूरा डेटाबेस लॉक कर देना।',
        'GraphQL में क्वेरी डेप्थ लिमिट न रखने से नेस्टेड DoS अटैक का खतरा होना।',
        'Redis को बिना बैकअप या फॉलबैक के मुख्य स्थायी डेटाबेस मान लेना।',
      ],
      miniChallenge:
        'एक सैंपल टेबल पर बिना इंडेक्स और `(category, created_at DESC)` इंडेक्स लगाने के बाद `EXPLAIN ANALYZE` चलाकर समय (ms) की तुलना करें।',
      interviewQa: [
        {
          q: 'N+1 क्वेरी समस्या क्या है और इसे कैसे ठीक करें?',
          a: '1 क्वेरी से 50 आइटम लाकर फिर लूप में हर आइटम के लिए 50 अलग-अलग क्वेरी चलाना। इसे SQL `JOIN`, `IN (...)` बैचिंग या GraphQL DataLoader से 2 क्वेरी में हल किया जाता है।',
        },
        {
          q: 'Composite Index `(a, b)` में कॉलम के क्रम से क्या फर्क पड़ता है?',
          a: 'Leftmost-prefix नियम से यह इंडेक्स `a` या `(a और b)` की क्वेरी को बहुत तेज़ करता है, लेकिन सिर्फ `b` पर फ़िल्टर करने पर काम नहीं आता।',
        },
      ],
    },
  },

  {
    keys: ['system design', 'software architect', 'scalability', 'load balancer', 'rate limiting', 'sharding', 'replication', 'caching', 'case studies', 'cap'],
    difficulty: 'Advanced',
    readTimeMinutes: 9,
    codeLang: 'ts',
    en: {
      intro:
        'System Design is the art of trading latency, consistency, availability, fault tolerance, and engineering complexity under real traffic constraints. Before drawing microservices boxes, great engineers quantify QPS, storage growth, read/write ratios, and failure modes—choosing the simplest architecture (modular monolith + cache + read replica) until scale demands partitioning or event queues.',
      howItWorks:
        'Horizontal scale places stateless API servers behind L4/L7 Load Balancers using health checks and consistent hashing where sticky routing helps; hot reads sit in CDNs and Redis caches; writes scale via asynchronous queues (Kafka/SQS), database read replicas, and eventually horizontal sharding (`hash(tenant_id) % N`) while balancing CAP/PACELC guarantees.',
      steps: [
        'Clarify functional features AND non-functional targets upfront (DAU, avg/peak QPS, p99 latency, 99.9% vs 99.99% SLA, data retention).',
        'Run quick back-of-the-envelope capacity estimates (`1M DAU * 10 reqs / 86,400 ≈ 115 avg QPS`, peak ≈ 3x–5x) to justify caching or partitioning.',
        'Start from a single clean architecture (Client -> CDN/LB -> Stateless App -> Primary DB), then introduce Redis, async queues, or shards strictly at measured bottlenecks.',
        'Protect upstream services with Token Bucket / Sliding Window rate limiters, circuit breakers, timeouts, and exponential backoff + jitter.',
        'Design observability from step 1: Golden Signals (Latency, Traffic, Errors, Saturation) + distributed trace IDs.',
      ],
      codeTitle: 'Sliding-Window / Token-Bucket Rate Limiter Logic',
      code: `// Minimal Token Bucket in-memory / Redis concept
interface Bucket { tokens: number; lastRefill: number; }
const buckets = new Map<string, Bucket>();

export function allowRequest(key: string, capacity = 10, refillPerSec = 2): boolean {
  const now = Date.now();
  const b = buckets.get(key) ?? { tokens: capacity, lastRefill: now };
  const elapsed = (now - b.lastRefill) / 1000;
  b.tokens = Math.min(capacity, b.tokens + elapsed * refillPerSec);
  b.lastRefill = now;
  if (b.tokens < 1) { buckets.set(key, b); return false; }
  b.tokens -= 1;
  buckets.set(key, b);
  return true;
}`,
      codeExplanation:
        'Models smooth burst tolerance (`capacity`) paired with steady sustained throughput (`refillPerSec`)—easily ported to a Redis Lua script in distributed clusters.',
      useCases: [
        'Architecting URL shorteners, real-time chat feeds, notification pipelines, and rate-limited gateways.',
        'Handling viral traffic spikes cleanly with CDN caching + queue backpressure.',
        'Eliminating single points of failure (SPOFs) via multi-AZ failover and read replicas.',
        'Writing clear Architecture Decision Records (ADRs) explaining why a simpler stack won.',
      ],
      pitfalls: [
        'Jumping straight to 12 microservices and Kubernetes on day 1 for a 100-user MVP ("resume-driven design").',
        'Retrying failed downstream requests immediately without exponential backoff + random jitter, amplifying outages into retry storms.',
        'Sharding on monotonic auto-increment IDs or low-cardinality booleans, creating hot shards.',
        'Forgetting replication lag—reading stale data right after a user updates their own profile.',
      ],
      cheatsheet: [
        { commandOrConcept: '86,400 sec / day', meaningEn: '~100k sec/day shortcut makes QPS capacity math effortless', meaningHi: 'लगभग 1 लाख सेकंड मानकर QPS अनुमान लगाना बहुत आसान होता है' },
        { commandOrConcept: 'Consistent Hashing', meaningEn: 'Minimizes cache/shard key remapping when nodes join or leave', meaningHi: 'नया सर्वर जुड़ने या हटने पर बहुत कम डेटा को शिफ्ट करना पड़ता है' },
        { commandOrConcept: 'Backoff + Jitter', meaningEn: 'Wait `2^n + random` ms before retry to avoid synchronized floods', meaningHi: 'रिट्राई के समय में थोड़ा रैंडम अंतर ताकि सर्वर पर एक साथ भीड़ न लगे' },
        { commandOrConcept: 'Read-Your-Writes', meaningEn: 'Route user reads briefly to primary DB right after a mutation', meaningHi: 'अपडेट के तुरंत बाद यूज़र को प्राइमरी DB से ताज़ा डेटा दिखाना' },
      ],
      miniChallenge:
        'Draw and capacity-estimate a URL Shortener serving 50M redirects/day and 500k new links/day: compute avg/peak QPS, 5-year storage size, and Redis cache sizing for the hot 20% links.',
      interviewQa: [
        {
          q: 'When should you shard a database vs adding read replicas or caching?',
          a: 'Add caching and indexes first, then read replicas for read-heavy scale, then vertical scaling/partitioning. Only shard horizontally when single-node write throughput or storage limit is genuinely exhausted.',
        },
        {
          q: 'How does CAP theorem behave in real cloud networks?',
          a: 'Network partitions (`P`) eventually happen in distributed systems, so architectures actually choose between Consistency (`CP`, reject writes when split) and Availability (`AP`, accept writes and reconcile later via CRDTs/timestamps).',
        },
      ],
    },
    hi: {
      intro:
        'System Design का मतलब असली ट्रैफ़िक और बजट सीमाओं के अंदर Latency, Consistency, Availability और सरलता के बीच सही संतुलन बनाना है। बड़े सिस्टम में सीधे माइक्रोसर्विस के बॉक्स बनाने से पहले अनुभवी इंजीनियर QPS, स्टोरेज, रीड/राइट अनुपात और फेलियर पॉइंट्स का गणित निकालते हैं—और हमेशा सबसे सरल मजबूत आर्किटेक्चर से शुरुआत करते हैं।',
      howItWorks:
        'हॉरिजॉन्टल स्केलिंग में स्टेटलेस ऐप सर्वर्स को Load Balancer के पीछे चलाया जाता है, हॉट रीड डेटा को CDN और Redis कैश में रखा जाता है, भारी बैकग्राउंड काम Kafka/SQS क्यू पर भेजे जाते हैं, और बहुत बड़े पैमाने पर डेटाबेस Read Replicas व Sharding (`hash(tenant_id) % N`) जोड़े जाते हैं।',
      steps: [
        'शुरुआत में ही Functional फीचर्स और Non-Functional टारगेट्स (DAU, QPS, p99 लेटेंसी, 99.9% उपलब्धता) तय करें।',
        'तुरंत अनुमानित गणित लगाएँ (`10 लाख DAU * 10 reqs / 86,400 ≈ 115 औसत QPS`, पीक ~3x–5x) ताकि हर डिज़ाइन निर्णय आंकड़ों पर आधारित हो।',
        'पहले सरल मॉड्यूल (Client -> LB -> Server -> DB) बनाएँ और फिर मापे गए बॉटलनेक पर ही Redis, क्यू या शार्डिंग जोड़ें।',
        'सिस्टम को ओवरलोड से बचाने के लिए Token Bucket रेट-लिमिटर, टाइमआउट, सर्किट ब्रेकर और Exponential Backoff + Jitter लगाएँ।',
        'पहले दिन से 4 Golden Signals (Latency, Traffic, Errors, Saturation) की मॉनिटरिंग जोड़ें।',
      ],
      codeTitle: 'Token-Bucket रेट लिमिटर (बर्स्ट ट्रैफिक कंट्रोल एल्गोरिद्म)',
      codeExplanation:
        'यह एल्गोरिद्म छोटे ट्रैफ़िक बर्स्ट (`capacity`) को स्वीकार करते हुए लगातार दर (`refillPerSec`) को नियंत्रित रखता है; डिस्ट्रिब्यूटेड सिस्टम में यही लॉजिक Redis Lua स्क्रिप्ट से चलता है।',
      useCases: [
        'URL शॉर्टनर, रियल-टाइम चैट, नोटिफिकेशन सिस्टम और API गेटवे डिज़ाइन करना।',
        'वायरल ट्रैफिक आने पर CDN कैशिंग और मैसेज क्यू से सर्वर क्रैश बचाना।',
        'Multi-AZ फेलओवर और Read Replicas से सिंगल पॉइंट ऑफ फेलियर (SPOF) खत्म करना।',
        'इंजीनियरिंग टीम के लिए साफ ADR (Architecture Decision Records) तैयार करना।',
      ],
      pitfalls: [
        'शुरुआती 100 यूज़र्स वाले प्रोजेक्ट में ही बिना ज़रूरत 10 माइक्रोसर्विस और Kafka जोड़ लेना।',
        'फेल हुई रिक्वेस्ट को बिना इंतज़ार/जिटर के तुरंत बार-बार रीट्राई करके Retry Storm खड़ा कर देना।',
        'गलत शार्ड की चुनने से किसी एक डेटाबेस सर्वर पर 90% लोड (Hot Shard) आ जाना।',
        'रीड रेप्लिका के लैग को नज़रअंदाज़ करना जिससे यूज़र को खुद का अपडेट तुरंत न दिखे।',
      ],
      miniChallenge:
        '5 करोड़ रीडायरेक्ट और 5 लाख नए लिंक्स प्रतिदिन वाले URL शॉर्टनर का QPS, 5 साल का स्टोरेज और टॉप 20% हॉट लिंक्स के लिए Redis कैश साइज कैलकुलेट करें।',
      interviewQa: [
        {
          q: 'डेटाबेस में Sharding कब करनी चाहिए बनाम Read Replicas या कैशिंग?',
          a: 'पहले इंडेक्स और Redis कैश लगाएँ, फिर रीड ट्रैफिक के लिए Read Replicas जोड़ें। Sharding तभी करें जब एक प्राइमरी नोड की राइट (write) क्षमता या स्टोरेज सचमुच भर जाए।',
        },
        {
          q: 'CAP थ्योरम असली नेटवर्क में कैसे लागू होता है?',
          a: 'बड़े नेटवर्क में Partition (`P`) कभी न कभी आता ही है, इसलिए सिस्टम को `CP` (नेटवर्क टूटने पर राइट रोककर डेटा शुद्ध रखना) या `AP` (सदैव रिस्पॉन्स देना और बाद में डेटा सिंक करना) चुनना होता है।',
        },
      ],
    },
  },

  {
    keys: ['golang', 'rust', 'python', 'java', 'cpp', 'c ', 'kotlin', 'swift', 'csharp', 'oop', 'collections', 'ownership', 'goroutines'],
    difficulty: 'Intermediate',
    readTimeMinutes: 8,
    codeLang: 'go',
    en: {
      intro:
        'Choosing the right systems or application language hinges on concurrency model, memory management, and type guarantees: Python maximizes AI/scripting iteration speed, Go simplifies high-concurrency networked services via lightweight goroutines + channels, Rust guarantees memory & thread safety without garbage collection via compile-time ownership/borrowing, while Java/Kotlin/C++ power high-throughput enterprise and performance-critical engines.',
      howItWorks:
        'Languages split broadly into Garbage-Collected runtimes (Python, Go, JVM, .NET, JS) that automate heap reclamation at the cost of periodic GC work, versus Manual / Compile-Time Ownership models (C, C++ RAII, Rust borrow checker) that bind memory lifetimes strictly to lexical scope for deterministic zero-pause execution.',
      steps: [
        'Use language-native virtual environments/toolchains properly (`uv`/`venv` in Python, `go mod`, Cargo workspaces in Rust, Maven/Gradle in Java).',
        'Handle errors explicitly at function boundaries—no silent swallowed `except: pass` or unchecked nil/Result unwraps in production.',
        'Prefer composition via small focused interfaces/traits over deep fragile multi-level inheritance hierarchies.',
        'Learn the language’s concurrency primitive cleanly (`asyncio.gather` in Python, `goroutines + errgroup + context.Context` in Go, `tokio` tasks/channels in Rust).',
        'Pair unit tests, race detectors (`go test -race`, Rust compiler checks), and linters (`ruff`, `clippy`, `golangci-lint`) into CI.',
      ],
      codeTitle: 'Idiomatic Go Concurrent Worker with Context Cancellation',
      code: `package main

import (
  "context"
  "fmt"
  "time"
)

func fetchWithTimeout(ctx context.Context, target string) error {
  ctx, cancel := context.WithTimeout(ctx, 2*time.Second)
  defer cancel()
  select {
  case <-time.After(150 * time.Millisecond):
    fmt.Println("Fetched:", target)
    return nil
  case <-ctx.Done():
    return ctx.Err()
  }
}`,
      codeExplanation:
        'Demonstrates explicit `context.WithTimeout`, guaranteed `defer cancel()` resource cleanup, and non-blocking `select` channel multiplexing.',
      useCases: [
        'Building low-footprint APIs, CLI tools, and proxies in Go or Rust.',
        'Writing data pipelines, automation scripts, and LLM/ML backends in Python.',
        'Developing multi-threaded JVM Spring Boot microservices or Android Kotlin apps.',
        'Achieving sub-millisecond memory determinism in game engines, compilers, and audio/video tools with C++/Rust.',
      ],
      pitfalls: [
        'Spawning unbounded goroutines/threads without `context` timeouts or worker pools, causing OOM leaks.',
        'Catching broad exceptions (`catch (Exception)` / bare `except:`) and hiding critical bugs.',
        'In Python: forgetting mutable default arguments (`def add(x, items=[])`) that persist across calls.',
        'In Rust/C++: fighting ownership instead of passing references (`&T`) or clear smart pointers.',
      ],
      cheatsheet: [
        { commandOrConcept: 'RAII / defer', meaningEn: 'Guarantees cleanup (files, locks, sockets) when scope exits', meaningHi: 'फ़ंक्शन खत्म होते ही फाइल/कनेक्शन अपने आप सेफ तरीके से बंद करना' },
        { commandOrConcept: 'Ownership (Rust)', meaningEn: '1 owner per value, many &T readers OR 1 &mut T writer at compile time', meaningHi: 'मेमोरी लीक और डेटा रेस रोकने का कंपाइल-टाइम सुरक्षित नियम' },
        { commandOrConcept: 'Goroutines + Channel', meaningEn: 'Tiny ~2KB green threads communicating safely via typed channels', meaningHi: 'बहुत हल्के थ्रेड्स जो चैनल्स से सुरक्षित डेटा साझा करते हैं' },
        { commandOrConcept: 'Type Hints + Dataclass', meaningEn: 'Modern structured Python models validated by mypy/Pydantic', meaningHi: 'Python में साफ टाइप-चेकिंग और स्ट्रक्चर्ड डेटा मॉडल्स' },
      ],
      miniChallenge:
        'Write a tiny concurrent URL health-checker in your target language that tests 5 endpoints concurrently with a 2-second timeout and outputs latency + status code cleanly.',
      interviewQa: [
        {
          q: 'How does Rust achieve memory safety without a Garbage Collector?',
          a: 'Every value has a single lexical owner; when the owner goes out of scope, memory drops deterministically. The borrow checker enforces either multiple immutable references (`&T`) or a single mutable reference (`&mut T`), preventing dangling pointers and data races at compile time.',
        },
        {
          q: 'Why does Go encourage "Do not communicate by sharing memory; share memory by communicating"?',
          a: 'Passing ownership of messages across channels makes concurrency flow explicit and avoids subtle mutex deadlocks compared to dozens of threads mutating shared globals.',
        },
      ],
    },
    hi: {
      intro:
        'सही प्रोग्रामिंग भाषा चुनना काम की ज़रूरत—जैसे स्पीड, मेमोरी कंट्रोल, टाइप सेफ्टी और कंकरेंसी—पर निर्भर करता है: Python AI और डेटा ऑटोमेशन में सबसे तेज़ है, Go अपने हल्के Goroutines और Channels से नेटवर्क सर्विसेज को बेहद आसान बनाता है, Rust बिना Garbage Collector के मेमोरी सेफ्टी देता है, और Java/C++ बड़े एंटरप्राइज़ व हाई-परफॉर्मेंस सिस्टम चलाते हैं।',
      howItWorks:
        'भाषाएँ मुख्य रूप से दो तरह से मेमोरी संभालती हैं: Garbage-Collected (Python, Go, Java, JS) जो बैकग्राउंड में बेकार मेमोरी खुद साफ करती हैं, बनाम Compile-time/RAII (Rust, C++) जहाँ हर वेरिएबल का जीवनकाल स्कोप से बंधा होता है जिससे बिना किसी रुकावट (zero-pause) के अधिकतम स्पीड मिलती है।',
      steps: [
        'हमेशा प्रोजेक्ट-लेवल टूलचेन सही रखें: Python में `uv`/`venv`, Go में `go mod`, Rust में `Cargo`, या Java में Gradle/Maven।',
        'हर फ़ंक्शन बाउंड्री पर एरर को साफ हैंडल करें—प्रोडक्शन में चुपचाप `except: pass` लिखने से बचें।',
        'गहरी कॉम्प्लेक्स क्लास इनहेरिटेंस की जगह छोटे इंटरफेस या ट्रेट्स से कंपोज़िशन अपनाएँ।',
        'भाषा की सही कंकरेंसी तकनीक सीखें: Python `asyncio.gather`, Go `goroutines + context`, या Rust `tokio`।',
        'CI पाइपलाइन में लिंटर्स और रेस-डिटेक्टर (`go test -race`, `clippy`, `ruff`) जरूर जोड़ें।',
      ],
      codeTitle: 'Context Timeout के साथ सुरक्षित Concurrent Go वर्कर उदाहरण',
      codeExplanation:
        'यहाँ `context.WithTimeout` और `defer cancel()` का इस्तेमाल हुआ है ताकि कोई भी नेटवर्क टास्क अनंत काल तक लटका न रहे और मेमोरी लीक न हो।',
      useCases: [
        'Go या Rust में बेहद तेज़ CLI टूल्स, API गेटवे और माइक्रोसर्विसेज बनाना।',
        'Python से AI एजेंट्स, ऑटोमेशन स्क्रिप्ट्स और डेटा पाइपलाइंस लिखना।',
        'Java Spring Boot और Kotlin से बड़े एंटरप्राइज़ व Android ऐप्स बनाना।',
        'C++/Rust में गेम इंजन, कंपाइलर और ऑडियो/वीडियो प्रोसेसिंग सॉफ्टवेयर तैयार करना।',
      ],
      pitfalls: [
        'बिना वर्कर-पूल या टाइमआउट के अनगिनत थ्रेड्स/गो-रूटीन्स स्पॉन कर देना जिससे RAM भर जाए।',
        'Python में फ़ंक्शन पैरामीटर में म्यूटेबल डिफ़ॉल्ट (`items=[]`) इस्तेमाल करने का क्लासिक बग।',
        'हर एरर को दबा देने वाले खाली `catch` ब्लॉक लिखना।',
        'Rust या C++ में वैल्यू कॉपी करने की बजाय रेफरेंस (`&T`) का सही उपयोग न करना।',
      ],
      miniChallenge:
        'अपनी चुनी हुई भाषा में एक छोटा प्रोग्राम लिखें जो 5 वेबसाइट्स का HTTP स्टेटस और रेस्पॉन्स टाइम 2 सेकंड के टाइमआउट के साथ समानांतर (concurrently) चेक करे।',
      interviewQa: [
        {
          q: 'Rust बिना Garbage Collector के मेमोरी सेफ्टी कैसे सुनिश्चित करता है?',
          a: 'Ownership और Borrowing नियमों से: हर डेटा का एक मालिक होता है और स्कोप से बाहर जाते ही मेमोरी तुरंत मुक्त हो जाती है। कंपाइल टाइम पर या तो कई रीडर्स (`&T`) होंगे या केवल एक राइटर (`&mut T`), जिससे डेटा रेस असंभव हो जाती है।',
        },
        {
          q: 'Python में `GIL (Global Interpreter Lock)` क्या है और कब मायने रखता है?',
          a: 'CPython में GIL एक समय पर एक ही थ्रेड को बाइटकोड चलाने देता है। यह नेटवर्क/फाइल I/O को ज़्यादा धीमा नहीं करता लेकिन भारी CPU काम के लिए `multiprocessing` या C-एक्सटेंशन की ज़रूरत पड़ती है।',
        },
      ],
    },
  },
];
