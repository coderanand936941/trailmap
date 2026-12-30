import fs from 'node:fs';
import path from 'node:path';
import { WEB_FRONTEND_SPECS } from './knowledge/part1-web-frontend.mjs';
import { BACKEND_DB_ARCH_SPECS } from './knowledge/part2-backend-db-arch.mjs';
import { DEVOPS_CLOUD_SEC_SPECS } from './knowledge/part3-devops-cloud-sec.mjs';
import { AI_AGENTS_DATA_SPECS } from './knowledge/part4-ai-agents-data.mjs';
import { MOBILE_GAME_PRODUCT_CS_SPECS } from './knowledge/part5-mobile-game-product-cs.mjs';

const ROOT = process.cwd();
const cms = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/cms-seed.json'), 'utf8'));
const youtubeCatalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/verified-youtube.json'), 'utf8'));

const ALL_SPECS = [
  ...WEB_FRONTEND_SPECS,
  ...BACKEND_DB_ARCH_SPECS,
  ...DEVOPS_CLOUD_SEC_SPECS,
  ...AI_AGENTS_DATA_SPECS,
  ...MOBILE_GAME_PRODUCT_CS_SPECS,
];

// Clean micro-snippets tailored to granular subtopics so every topic gets concrete code/CLI examples
const NODE_SNIPPET_OVERRIDES = [
  { match: /dns|domain/i, lang: 'bash', code: `dig +short A example.com\ndig +short MX example.com\nnslookup -type=TXT example.com` },
  { match: /http|rest|api endpoint|status code/i, lang: 'bash', code: `curl -i -X GET "https://api.example.com/v1/items?limit=10" \\\n  -H "Accept: application/json" \\\n  -H "Authorization: Bearer $TOKEN"` },
  { match: /flexbox/i, lang: 'css', code: `.nav-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 1rem;\n  flex-wrap: wrap;\n}` },
  { match: /css grid/i, lang: 'css', code: `.bento-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n  gap: 1.25rem;\n}` },
  { match: /tailwind/i, lang: 'html', code: `<button class="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-yellow-300 hover:bg-slate-800">\n  Launch Trail\n</button>` },
  { match: /closure|scope|hoisting/i, lang: 'js', code: `function createCounter(start = 0) {\n  let count = start; // captured safely inside closure\n  return {\n    inc: () => ++count,\n    value: () => count,\n  };\n}\nconst c = createCounter(5);\nconsole.log(c.inc(), c.inc()); // 6, 7` },
  { match: /promise|async|event loop/i, lang: 'ts', code: `const [user, posts] = await Promise.all([\n  fetch('/api/me').then((r) => r.json()),\n  fetch('/api/posts').then((r) => r.json()),\n]);` },
  { match: /hooks|useeffect|usestate/i, lang: 'tsx', code: `useEffect(() => {\n  const ctrl = new AbortController();\n  fetch('/api/topics', { signal: ctrl.signal })\n    .then((r) => r.json())\n    .then(setTopics)\n    .catch(() => {});\n  return () => ctrl.abort();\n}, []);` },
  { match: /jwt|auth|password|bcrypt|argon|hashing/i, lang: 'ts', code: `// Store ONLY salted slow password hashes (Argon2/bcrypt), never plaintext\nimport bcrypt from 'bcryptjs';\nconst hash = await bcrypt.hash(plainPassword, 12);\nconst valid = await bcrypt.compare(submittedPassword, hash);` },
  { match: /docker|container/i, lang: 'bash', code: `docker build -t trailmap-api:1.0 .\ndocker run --rm -p 3000:3000 --env-file .env trailmap-api:1.0\ndocker compose up -d --build` },
  { match: /kubernetes|k8s|pod|helm|ingress/i, lang: 'bash', code: `kubectl get pods -n prod\nkubectl logs -f deploy/api-server --tail=100\nkubectl rollout status deploy/api-server\nkubectl rollout undo deploy/api-server` },
  { match: /terraform/i, lang: 'hcl', code: `terraform init\nterraform fmt -check\nterraform plan -out=tfplan\nterraform apply tfplan` },
  { match: /linux|bash|shell|systemd|ssh|permissions/i, lang: 'bash', code: `chmod 600 ~/.ssh/id_ed25519\nss -tulpn | grep 3000\njournalctl -u nginx -n 50 --no-pager` },
  { match: /sql|postgres|join|cte|window|mvcc|vacuum/i, lang: 'sql', code: `SELECT d.name, COUNT(u.id) AS learners,\n       RANK() OVER (ORDER BY COUNT(u.id) DESC) AS rank\nFROM tracks d\nLEFT JOIN enrollments u ON u.track_id = d.id\nGROUP BY d.name;` },
  { match: /redis|cach/i, lang: 'ts', code: `const key = \`trail:\${slug}\`;\nconst cached = await redis.get(key);\nif (cached) return JSON.parse(cached);\nconst fresh = await loadFromDb(slug);\nawait redis.set(key, JSON.stringify(fresh), 'EX', 300 + Math.floor(Math.random() * 45));` },
  { match: /kafka/i, lang: 'bash', code: `kafka-topics.sh --create --topic order-events --partitions 6 --replication-factor 3\nkafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group billing` },
  { match: /graphql/i, lang: 'graphql', code: `query GetTrack($slug: ID!) {\n  roadmap(slug: $slug) {\n    title\n    nodes { id title difficulty }\n  }\n}` },
  { match: /mcp|model context protocol/i, lang: 'json', code: `{\n  "mcpServers": {\n    "trailmap-docs": {\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./docs"]\n    }\n  }\n}` },
  { match: /codex|claude code|agents\.md|claude\.md|worktree/i, lang: 'bash', code: `# Isolate parallel agent task safely inside a fresh Git worktree\ngit worktree add ../feat-auth -b feat/auth\ncodex --approval-mode suggest "Add validation & unit tests for signup"` },
  { match: /rag|embedding|vector|chunk|rerank|hybrid/i, lang: 'python', code: `# Cosine + BM25 Hybrid candidate retrieval\ndense_hits = vec_db.query(embed(query), top_k=25)\nsparse_hits = bm25.search(query, top_k=25)\nfinal_chunks = reranker.score(query, dedup(dense_hits + sparse_hits))[:5]` },
  { match: /eval|judge|guardrail|red team|prompt injection/i, lang: 'python', code: `# Golden dataset eval assertion\nfor case in eval_cases:\n    pred = run_pipeline(case["input"])\n    assert case["expected_fact"] in pred["answer"]\n    assert pred["grounded_citations"] >= 1` },
  { match: /kv cache|inference|quantization|ttft|vllm/i, lang: 'bash', code: `# Serve quantized open model with Continuous Batching + PagedAttention\nvllm serve Qwen/Qwen2.5-7B-Instruct --quantization awq --max-model-len 8192` },
  { match: /rust|ownership|borrowing/i, lang: 'rust', code: `fn summarize(text: &str) -> usize {\n    text.split_whitespace().count()\n}\nfn main() {\n    let note = String::from("Learn ownership safely");\n    println!("Words: {}", summarize(&note)); // immutable borrow, no copy\n}` },
  { match: /playwright/i, lang: 'ts', code: `import { test, expect } from '@playwright/test';\ntest('roadmap search works', async ({ page }) => {\n  await page.goto('/roadmaps');\n  await page.getByPlaceholder('Search').fill('ai-engineer');\n  await expect(page.getByText('AI Engineer')).toBeVisible();\n});` },
  { match: /nginx|reverse proxy|caddy/i, lang: 'nginx', code: `server {\n  listen 443 ssl http2;\n  server_name api.example.com;\n  location / {\n    proxy_pass http://127.0.0.1:3000;\n    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n  }\n}` },
  { match: /solidity|blockchain|evm|web3/i, lang: 'solidity', code: `// SPDX-License-Identifier: MIT\npragma solidity ^0.8.24;\ncontract Counter {\n    uint256 public count;\n    function increment() external { unchecked { count += 1; } }\n}` },
];

// Bilingual term dictionary for crisp natural Hindi titles/subtitles on nodes & guides
const HI_GLOSSARY = [
  ['Introduction', 'परिचय (Introduction)'],
  ['What is', 'क्या है'],
  ['How does', 'कैसे काम करता है'],
  ['How to', 'कैसे इस्तेमाल करें'],
  ['Roles and Responsibilities', 'भूमिकाएं और जिम्मेदारियां'],
  ['Internet', 'इंटरनेट (Internet)'],
  ['DNS', 'डीएनएस (DNS)'],
  ['HTTP', 'HTTP प्रोटोकॉल'],
  ['Hosting', 'होस्टिंग (Hosting)'],
  ['Browsers', 'वेब ब्राउज़र'],
  ['HTML', 'HTML (वेब संरचना)'],
  ['CSS', 'CSS (स्टाइलिंग व लेआउट)'],
  ['JavaScript', 'JavaScript (इंटरैक्टिविटी)'],
  ['TypeScript', 'TypeScript (टाइप सुरक्षा)'],
  ['React', 'React (UI लाइब्रेरी)'],
  ['Next.js', 'Next.js फ्रेमवर्क'],
  ['Node.js', 'Node.js बैकएंड'],
  ['Database', 'डेटाबेस'],
  ['PostgreSQL', 'PostgreSQL डेटाबेस'],
  ['Security', 'सुरक्षा (Security)'],
  ['Authentication', 'ऑथेंटिकेशन (पहचान जांच)'],
  ['Testing', 'टेस्टिंग (QA)'],
  ['Docker', 'Docker कंटेनराइज़ेशन'],
  ['Kubernetes', 'Kubernetes ऑर्केस्ट्रेशन'],
  ['System Design', 'सिस्टम डिज़ाइन'],
  ['Caching', 'कैशिंग (Redis/CDN)'],
  ['Prompt Engineering', 'प्रॉम्प्ट इंजीनियरिंग'],
  ['Embeddings', 'एम्बेडिंग्स (Vectors)'],
  ['AI Agents', 'AI एजेंट्स'],
  ['Best Practices', 'सर्वोत्तम अभ्यास (Best Practices)'],
  ['Architecture', 'आर्किटेक्चर'],
  ['Performance', 'परफॉर्मेंस व स्पीड'],
  ['Deployment', 'प्रोडक्शन डिप्लॉयमेंट'],
];

function buildHindiTitle(title) {
  let out = title;
  for (const [enTerm, hiTerm] of HI_GLOSSARY) {
    const re = new RegExp(`\\b${enTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    out = out.replace(re, hiTerm);
  }
  if (out === title) return `${title} — हिंदी गाइड`;
  return out;
}

function selectSpecForNode(roadmap, node) {
  const hay = `${roadmap.slug} ${roadmap.category} ${roadmap.title} ${node.title} ${node.description} ${node.groupTitle || ''} ${node.subGroup || ''}`.toLowerCase();
  let best = ALL_SPECS[0];
  let bestScore = -1;
  for (const spec of ALL_SPECS) {
    let score = 0;
    for (const k of spec.keys) {
      if (hay.includes(k)) score += k.length + (node.title.toLowerCase().includes(k) ? 12 : 3);
    }
    if (score > bestScore) {
      bestScore = score;
      best = spec;
    }
  }
  return best;
}

function selectYouTubeForNode(roadmap, node) {
  const nodeWords = `${node.title} ${node.groupTitle || ''} ${node.subGroup || ''}`
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !['and', 'the', 'what', 'how', 'with', 'for', 'into', 'from', 'does', 'your'].includes(w));

  const scored = youtubeCatalog.map((v) => {
    let score = 0;
    const vHay = `${v.title} ${v.channel} ${v.tags.join(' ')}`.toLowerCase();
    if (v.tags.includes(roadmap.slug)) score += 25;
    if (v.tags.includes(roadmap.category.toLowerCase())) score += 6;
    for (const w of nodeWords) {
      if (v.title.toLowerCase().includes(w)) score += 16;
      else if (v.tags.some((t) => t.includes(w) || w.includes(t))) score += 10;
      else if (vHay.includes(w)) score += 4;
    }
    // Boost high-clarity foundational matches
    if (node.title.toLowerCase().includes('react') && v.tags.includes('react')) score += 15;
    if (node.title.toLowerCase().includes('mcp') && v.title.toLowerCase().includes('mcp')) score += 30;
    if (node.title.toLowerCase().includes('codex') && v.title.toLowerCase().includes('codex')) score += 30;
    if (node.title.toLowerCase().includes('claude') && v.title.toLowerCase().includes('claude')) score += 30;
    if (node.title.toLowerCase().includes('docker') && v.title.toLowerCase().includes('docker')) score += 25;
    if (node.title.toLowerCase().includes('kubernetes') && v.title.toLowerCase().includes('kubernetes')) score += 25;
    if (node.title.toLowerCase().includes('graphql') && v.title.toLowerCase().includes('graphql')) score += 25;
    if (node.title.toLowerCase().includes('redis') && v.title.toLowerCase().includes('redis')) score += 25;
    if (node.title.toLowerCase().includes('kafka') && v.title.toLowerCase().includes('kafka')) score += 25;
    if (node.title.toLowerCase().includes('sql') && v.title.toLowerCase().includes('sql')) score += 20;
    if (node.title.toLowerCase().includes('git') && v.title.toLowerCase().includes('git')) score += 22;
    if (node.title.toLowerCase().includes('linux') && v.title.toLowerCase().includes('linux')) score += 22;
    if (node.title.toLowerCase().includes('http') && v.title.toLowerCase().includes('http')) score += 22;
    if (node.title.toLowerCase().includes('tailwind') && v.title.toLowerCase().includes('tailwind')) score += 25;
    if (node.title.toLowerCase().includes('typescript') && v.title.toLowerCase().includes('typescript')) score += 25;
    if (node.title.toLowerCase().includes('rag') && v.title.toLowerCase().includes('rag')) score += 28;
    if (node.title.toLowerCase().includes('inference') && v.title.toLowerCase().includes('inference')) score += 28;
    return { v, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const enPicks = scored.filter((x) => x.v.lang === 'en').slice(0, 2).map((x) => x.v);
  const hiPicks = scored.filter((x) => x.v.lang === 'hi').slice(0, 2).map((x) => x.v);

  // Keep top EN + top HI guaranteed, plus up to 1 bonus high-relevance video
  const picks = [];
  const used = new Set();
  if (enPicks[0]) { used.add(enPicks[0].videoId); picks.push(enPicks[0]); }
  if (hiPicks[0]) { used.add(hiPicks[0].videoId); picks.push(hiPicks[0]); }
  const bonus = scored.find((x) => !used.has(x.v.videoId) && x.score >= 16)?.v;
  if (bonus) { used.add(bonus.videoId); picks.push(bonus); }

  return picks.map((item) => ({
    videoId: item.videoId,
    url: item.url,
    embedUrl: item.embedUrl,
    title: item.title,
    channel: item.channel,
    lang: item.lang,
  }));
}

function polishNodeDescription(roadmap, node) {
  const raw = (node.description || '').trim();
  const isGenericBoilerplate = /^Master .+ as part of .+ trail\.?$/i.test(raw);
  const ctx = node.groupTitle || node.subGroup || node.phaseLabel || roadmap.category;
  if (!raw || isGenericBoilerplate) {
    return {
      en: `Practical deep dive into **${node.title}** within **${ctx}**, covering core mechanics, setup workflows, production tradeoffs, and real engineering examples.`,
      hi: `**${ctx}** के अंतर्गत **${node.title}** का व्यावहारिक और विस्तृत अध्ययन—जिसमें इसके काम करने का तरीका, स्टेप-बाय-स्टेप सेटअप, असली उदाहरण और प्रोडक्शन टिप्स शामिल हैं।`,
    };
  }
  return {
    en: raw,
    hi: `${raw} — यह मॉड्यूल **${ctx}** के अंदर प्रैक्टिकल समझ और प्रोडक्शन उपयोग के लिए डिज़ाइन किया गया है।`,
  };
}

function buildTopicArticle(roadmap, node) {
  const spec = selectSpecForNode(roadmap, node);
  const titleHi = buildHindiTitle(node.title);
  const ctxSection = node.groupTitle || node.phaseLabel || roadmap.title;
  const cleanDesc = polishNodeDescription(roadmap, node);

  let code = spec.en.code;
  let codeLang = spec.codeLang;
  if (node.snippet && node.snippet.trim()) {
    code = node.snippet;
  } else {
    for (const ov of NODE_SNIPPET_OVERRIDES) {
      if (ov.match.test(`${node.title} ${node.description}`)) {
        code = ov.code;
        codeLang = ov.lang;
        break;
      }
    }
  }

  const introEn = [
    `**${node.title}** is an essential building block in the **${roadmap.title}** track${ctxSection ? ` (milestone: **${ctxSection}**)` : ''}. ${cleanDesc.en}`,
    spec.en.intro,
    node.recommendation === 'recommended'
      ? `In real production engineering, mastering **${node.title}** directly prepares you for downstream topics and real-world system debugging across ${roadmap.category}.`
      : `Within ${roadmap.title}, **${node.title}** is marked *${node.recommendation || 'core'}*, giving you flexibility when comparing architectures.`,
  ].join('\n\n');

  const introHi = [
    `**${titleHi}** — **${roadmap.title}** रोडमैप${ctxSection ? ` (सेक्शन: **${ctxSection}**)` : ''} का एक अत्यंत महत्वपूर्ण टॉपिक है। ${cleanDesc.hi}`,
    spec.hi.intro,
    `प्रैक्टिकल सॉफ्टवेयर और सिस्टम डेवलपमेंट में **${node.title}** को गहराई से समझना आपको ${roadmap.category} के असली प्रोजेक्ट्स, इंटरव्यू और डिबगिंग में मजबूत बढ़त देता है।`,
  ].join('\n\n');

  const howItWorksEn = `### Mechanics & Architecture of ${node.title}\n\n${spec.en.howItWorks}\n\nWhen applying **${node.title}** inside **${ctxSection}**, engineers connect clear inputs, validation/execution boundaries, and observable outputs so failures surface cleanly instead of failing silently.`;
  const howItWorksHi = `### ${node.title} अंदर से कैसे काम करता है (Mechanics & Flow)\n\n${spec.hi.howItWorks}\n\n**${roadmap.title}** के **${ctxSection}** चरण में इसे लागू करते समय हमेशा साफ इनपुट वैलिडेशन, सही बाउंड्री और लॉगिंग/मॉनिटरिंग जोड़ी जाती है ताकि कोई भी समस्या तुरंत पकड़ी जा सके।`;

  const stepsEn = [
    `Review where **${node.title}** connects inside **${roadmap.title}** (${ctxSection}) and confirm prerequisites.`,
    ...spec.en.steps,
  ];
  const stepsHi = [
    `सबसे पहले देखें कि **${node.title}** पूरे **${roadmap.title}** रोडमैप (${ctxSection}) में कहाँ जुड़ता है और इसके प्री-रिक्विज़िट क्या हैं।`,
    ...spec.hi.steps,
  ];

  // Combine node flashcards + spec interview QAs
  const qaList = [
    ...(node.flashcards || []).slice(0, 2).map((fc) => ({
      q: {
        en: fc.question,
        hi: `प्रैक्टिकल सवाल (${node.title}): ${fc.question}`,
      },
      a: {
        en: fc.answer,
        hi: `सटीक उत्तर: ${fc.answer}`,
      },
    })),
    ...spec.en.interviewQa.map((qa, idx) => ({
      q: {
        en: qa.q,
        hi: spec.hi.interviewQa[idx]?.q || qa.q,
      },
      a: {
        en: qa.a,
        hi: spec.hi.interviewQa[idx]?.a || qa.a,
      },
    })),
  ];

  return {
    roadmapSlug: roadmap.slug,
    nodeId: node.id,
    title: { en: node.title, hi: titleHi },
    readTimeMinutes: Math.max(6, Math.min(12, Math.round((node.estimatedHours || 2) + 5))),
    difficulty: node.beginnerFriendly ? 'Beginner' : spec.difficulty,
    introduction: { en: introEn, hi: introHi },
    howItWorks: { en: howItWorksEn, hi: howItWorksHi },
    howToUseSteps: { en: stepsEn, hi: stepsHi },
    codeExample: {
      title: {
        en: `${node.title} — ${spec.en.codeTitle}`,
        hi: `${node.title} — ${spec.hi.codeTitle}`,
      },
      lang: codeLang,
      code,
      explanation: {
        en: spec.en.codeExplanation,
        hi: spec.hi.codeExplanation,
      },
    },
    useCases: {
      en: spec.en.useCases,
      hi: spec.hi.useCases,
    },
    pitfalls: {
      en: spec.en.pitfalls,
      hi: spec.hi.pitfalls,
    },
    cheatsheet: spec.en.cheatsheet.map((row) => ({
      commandOrConcept: row.commandOrConcept,
      meaning: { en: row.meaningEn, hi: row.meaningHi },
    })),
    miniChallenge: {
      en: `Applied Practice for **${node.title}**: ${spec.en.miniChallenge}`,
      hi: `**${node.title}** के लिए प्रैक्टिकल अभ्यास: ${spec.hi.miniChallenge}`,
    },
    interviewQa: qaList,
    youtubeVideos: selectYouTubeForNode(roadmap, node),
  };
}

// 1. Write 113 per-roadmap bilingual topic packs to public/data/topics/<slug>.json
const topicsOutDir = path.join(ROOT, 'public/data/topics');
fs.mkdirSync(topicsOutDir, { recursive: true });

let totalArticles = 0;
let totalVideosAttached = 0;
const manifest = {};

for (const roadmap of cms.roadmaps) {
  const pack = {};
  for (const node of roadmap.nodes) {
    const article = buildTopicArticle(roadmap, node);
    pack[node.id] = article;
    totalArticles++;
    totalVideosAttached += article.youtubeVideos.length;
  }
  fs.writeFileSync(path.join(topicsOutDir, `${roadmap.slug}.json`), JSON.stringify(pack));
  manifest[roadmap.slug] = {
    count: roadmap.nodes.length,
    updatedAt: new Date().toISOString(),
  };
}
fs.writeFileSync(path.join(ROOT, 'public/data/topics-manifest.json'), JSON.stringify(manifest, null, 2));

// 2. Write bilingual Guides companion (public/data/guides-bilingual.json)
const guidesBilingual = {};
for (const g of cms.guides) {
  const spec = selectSpecForNode({ slug: g.category.toLowerCase(), category: g.category, title: g.title }, {
    title: g.title,
    description: g.summary,
  });
  const videos = selectYouTubeForNode({ slug: g.category.toLowerCase(), category: g.category, title: g.title }, {
    title: g.title,
    groupTitle: g.category,
  });
  guidesBilingual[g.slug] = {
    titleHi: buildHindiTitle(g.title),
    summaryHi: `${g.summary} — इस गाइड में **${g.title}** को आसान भाषा में, असली प्रोडक्शन उदाहरणों, आर्किटेक्चर फ्लो और हिंदी-इंग्लिश नोट्स के साथ विस्तार से समझाया गया है।`,
    deepDiveIntroHi: spec.hi.intro,
    howItWorksHi: spec.hi.howItWorks,
    stepsHi: spec.hi.steps,
    pitfallsHi: spec.hi.pitfalls,
    interviewQa: spec.en.interviewQa.map((q, i) => ({
      q: { en: q.q, hi: spec.hi.interviewQa[i]?.q || q.q },
      a: { en: q.a, hi: spec.hi.interviewQa[i]?.a || q.a },
    })),
    youtubeVideos: videos,
  };
}
fs.writeFileSync(path.join(ROOT, 'public/data/guides-bilingual.json'), JSON.stringify(guidesBilingual, null, 2));

// 3. Write bilingual Projects companion (public/data/projects-bilingual.json)
const projectsBilingual = {};
for (const p of cms.projects) {
  const spec = selectSpecForNode({ slug: p.roadmapSlug, category: p.roadmapSlug, title: p.title }, {
    title: p.title,
    description: p.summary,
  });
  const videos = selectYouTubeForNode({ slug: p.roadmapSlug, category: p.roadmapSlug, title: p.title }, {
    title: p.title,
    groupTitle: p.skills.join(' '),
  });
  projectsBilingual[p.slug] = {
    titleHi: buildHindiTitle(p.title),
    summaryHi: `${p.summary} — यह हैंड्स-ऑन प्रोजेक्ट (${p.difficulty}, ~${p.estimatedHours} घंटे) आपको असली काम का अनुभव और पोर्टफोलियो बिल्ड देने के लिए तैयार किया गया है।`,
    architectureHintHi: `आर्किटेक्चर सलाह: ${p.architectureHint} | मुख्य कौशल: ${p.skills.join(', ')}।`,
    howToBuildStepsHi: spec.hi.steps,
    pitfallsHi: spec.hi.pitfalls,
    youtubeVideos: videos,
  };
}
fs.writeFileSync(path.join(ROOT, 'public/data/projects-bilingual.json'), JSON.stringify(projectsBilingual, null, 2));

// 4. Write bilingual Courses & Lesson Packs companion (public/data/courses-bilingual.json)
const coursesMeta = [
  {
    slug: 'system-design-foundations',
    title: 'System Design Foundations',
    category: 'system-design',
    lessons: [
      { slug: 'what-is-system-design', title: 'What is System Design & Trade-Off Thinking', keywords: 'system design scalability' },
      { slug: 'vertical-vs-horizontal-scaling', title: 'Vertical vs Horizontal Scaling & Load Balancers', keywords: 'load balancer nginx reverse proxy' },
      { slug: 'redis-cache-aside-patterns', title: 'Redis Cache-Aside, TTL Jitter & Stampede Prevention', keywords: 'redis caching' },
      { slug: 'replication-and-sharding', title: 'Read Replicas, Sharding Keys & CAP Theorem', keywords: 'postgresql replication sharding' },
    ],
  },
  {
    slug: 'sql-mastery',
    title: 'SQL & PostgreSQL Mastery',
    category: 'sql',
    lessons: [
      { slug: 'query-foundations', title: 'Query Execution Order, Joins & Null Safety', keywords: 'sql postgresql joins' },
      { slug: 'joins-ctes-and-window-functions', title: 'CTEs & Window Functions for Analytics', keywords: 'sql postgresql window functions' },
      { slug: 'composite-indexes-and-explain', title: 'B-Tree Indexes & EXPLAIN ANALYZE Tuning', keywords: 'postgresql explain analyze index' },
    ],
  },
  {
    slug: 'ai-agents-and-codex-engineering',
    title: 'AI Agents, Codex & MCP Engineering',
    category: 'ai-agents',
    lessons: [
      { slug: 'ai-engineer-architecture', title: 'Modern AI Engineering Stack, RAG & Evals', keywords: 'ai engineer rag llm' },
      { slug: 'codex-and-claude-code-workflows', title: 'Agentic Coding with Codex, Claude Code & MCP', keywords: 'codex claude code mcp' },
    ],
  },
  {
    slug: 'javascript-foundations',
    title: 'JavaScript Event Loop, Async & Closures',
    category: 'javascript',
    lessons: [
      { slug: 'event-loop-and-microtasks', title: 'Call Stack, Microtasks & Event Loop', keywords: 'javascript event loop async' },
      { slug: 'closures-and-scope', title: 'Lexical Scope & Closures in Practice', keywords: 'javascript closures' },
    ],
  },
  {
    slug: 'git-mastery-pack',
    title: 'Git & GitHub Mastery Pack',
    category: 'git-github',
    lessons: [
      { slug: 'branches-rebase-reflog', title: 'Branches, Rebase & Rescue with Reflog', keywords: 'git github rebase reflog' },
    ],
  },
  {
    slug: 'fullstack-typescript-pack',
    title: 'Full Stack TypeScript & Zod Pack',
    category: 'typescript',
    lessons: [
      { slug: 'shared-zod-contracts', title: 'Sharing Zod Schemas Across Frontend & Backend', keywords: 'typescript zod react node' },
    ],
  },
];

const coursesBilingual = {};
for (const c of coursesMeta) {
  const cSpec = selectSpecForNode({ slug: c.category, category: c.category, title: c.title }, { title: c.title, description: '' });
  const lessonsMap = {};
  for (const ls of c.lessons) {
    const lsSpec = selectSpecForNode({ slug: c.category, category: c.category, title: ls.title }, { title: ls.title, description: ls.keywords });
    const vids = selectYouTubeForNode({ slug: c.category, category: c.category, title: c.title }, { title: ls.title, groupTitle: ls.keywords });
    lessonsMap[ls.slug] = {
      titleHi: buildHindiTitle(ls.title),
      introEn: lsSpec.en.intro,
      introHi: lsSpec.hi.intro,
      howItWorksEn: lsSpec.en.howItWorks,
      howItWorksHi: lsSpec.hi.howItWorks,
      stepsEn: lsSpec.en.steps,
      stepsHi: lsSpec.hi.steps,
      pitfallsEn: lsSpec.en.pitfalls,
      pitfallsHi: lsSpec.hi.pitfalls,
      youtubeVideos: vids,
    };
  }
  coursesBilingual[c.slug] = {
    titleHi: buildHindiTitle(c.title),
    descriptionHi: cSpec.hi.intro,
    lessons: lessonsMap,
  };
}
fs.writeFileSync(path.join(ROOT, 'public/data/courses-bilingual.json'), JSON.stringify(coursesBilingual, null, 2));

console.log(JSON.stringify({
  roadmaps: cms.roadmaps.length,
  totalArticles,
  totalVideosAttached,
  guidesBilingual: Object.keys(guidesBilingual).length,
  projectsBilingual: Object.keys(projectsBilingual).length,
  coursesBilingual: Object.keys(coursesBilingual).length,
  verifiedYouTubePool: youtubeCatalog.length,
}, null, 2));
