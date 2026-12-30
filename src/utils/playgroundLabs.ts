export interface PlaygroundLab {
  id: string;
  title: string;
  titleHi: string;
  mode: 'web' | 'js';
  roadmapSlug: string;
  roadmapLabel: string;
  description: string;
  code: string;
}

export const PLAYGROUND_DRAFT_KEY = 'trailmap_playground_draft_v1';

export interface PlaygroundDraft {
  title: string;
  roadmapSlug?: string;
  mode: 'web' | 'js';
  code: string;
}

export function savePlaygroundDraft(draft: PlaygroundDraft) {
  try {
    sessionStorage.setItem(PLAYGROUND_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // ignore storage errors
  }
}

export function consumePlaygroundDraft(): PlaygroundDraft | null {
  try {
    const raw = sessionStorage.getItem(PLAYGROUND_DRAFT_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(PLAYGROUND_DRAFT_KEY);
    return JSON.parse(raw) as PlaygroundDraft;
  } catch {
    return null;
  }
}

export function inferPlaygroundMode(lang?: string, code?: string): 'web' | 'js' {
  const l = (lang || '').toLowerCase();
  const c = (code || '').trim().toLowerCase();
  if (l === 'html' || l === 'css' || c.startsWith('<!doctype') || c.startsWith('<html') || c.startsWith('<div') || c.startsWith('<style')) {
    return 'web';
  }
  return 'js';
}

export const PLAYGROUND_LABS: PlaygroundLab[] = [
  {
    id: 'frontend-bento-ui',
    title: 'Responsive CSS Grid Bento UI',
    titleHi: 'रिस्पॉन्सिव CSS ग्रिड बेंटो कार्ड',
    mode: 'web',
    roadmapSlug: 'frontend',
    roadmapLabel: 'Frontend Developer',
    description: 'Live HTML + CSS Grid + Interactive JS theme switcher running inside a sandboxed preview.',
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      margin: 0; padding: 24px;
      font-family: system-ui, sans-serif;
      background: #0f172a; color: #f8fafc;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 14px;
    }
    .card {
      background: linear-gradient(145deg, #1e293b, #0f172a);
      border: 1px solid #334155;
      border-radius: 16px;
      padding: 16px;
      transition: transform .18s ease, border-color .18s ease;
    }
    .card:hover { transform: translateY(-3px); border-color: #fde047; }
    .badge {
      display: inline-block; font-size: 11px; font-weight: 800;
      padding: 3px 9px; border-radius: 999px;
      background: #fde047; color: #0f172a; margin-bottom: 8px;
    }
    button {
      margin-top: 10px; background: #3b82f6; color: white; border: 0;
      padding: 8px 12px; border-radius: 10px; font-weight: 700; cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="grid">
    <div class="card">
      <span class="badge">CSS GRID</span>
      <h3>Auto-Fit Layout</h3>
      <p style="font-size:13px;color:#94a3b8;">Adapts automatically across mobile and wide viewports.</p>
      <button onclick="bump(this)">Clicks: 0</button>
    </div>
    <div class="card">
      <span class="badge" style="background:#34d399;">DOM STATE</span>
      <h3>Zero-Framework UI</h3>
      <p style="font-size:13px;color:#94a3b8;">Edit colors or grid columns and click Run Preview.</p>
    </div>
  </div>
  <script>
    let count = 0;
    function bump(btn) {
      count++;
      btn.textContent = 'Clicks: ' + count;
      console.log('Button clicked count =', count);
    }
  </script>
</body>
</html>`,
  },
  {
    id: 'system-rate-limiter',
    title: 'Token Bucket Rate Limiter',
    titleHi: 'टोकन बकेट रेट लिमिटर (सिस्टम डिज़ाइन)',
    mode: 'js',
    roadmapSlug: 'system-design',
    roadmapLabel: 'System Design',
    description: 'Simulates API traffic bursts against a token-bucket rate limiter used in API gateways.',
    code: `class TokenBucket {
  constructor(capacity, refillPerSec) {
    this.capacity = capacity;
    this.tokens = capacity;
    this.refillPerSec = refillPerSec;
    this.lastRefill = Date.now();
  }

  allowRequest(cost = 1) {
    const now = Date.now();
    const elapsedSec = (now - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsedSec * this.refillPerSec);
    this.lastRefill = now;

    if (this.tokens >= cost) {
      this.tokens -= cost;
      return { allowed: true, remaining: Number(this.tokens.toFixed(2)) };
    }
    return { allowed: false, remaining: Number(this.tokens.toFixed(2)) };
  }
}

const limiter = new TokenBucket(4, 1); // Max burst 4 requests, refill 1/sec
for (let req = 1; req <= 6; req++) {
  const verdict = limiter.allowRequest();
  console.log(\`Request #\${req} ->\`, verdict.allowed ? '200 OK' : '429 TOO MANY REQUESTS', \`(tokens left: \${verdict.remaining})\`);
}`,
  },
  {
    id: 'dsa-binary-search',
    title: 'Binary Search Trace & Steps',
    titleHi: 'बाइनरी सर्च स्टेप-बाय-स्टेप ट्रेस',
    mode: 'js',
    roadmapSlug: 'dsa',
    roadmapLabel: 'Data Structures & Algorithms',
    description: 'Inspect O(log n) mid-point splits vs linear scan steps.',
    code: `function binarySearchTrace(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  let step = 0;

  while (left <= right) {
    step++;
    const mid = Math.floor((left + right) / 2);
    console.log(\`Step \${step}: left=\${left}, right=\${right}, mid=\${mid} -> val=\${nums[mid]}\`);
    if (nums[mid] === target) {
      return { index: mid, steps: step };
    }
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return { index: -1, steps: step };
}

const sortedIds = [102, 114, 128, 155, 190, 212, 245, 310, 405, 512, 680];
const result = binarySearchTrace(sortedIds, 310);
console.log('Result:', result);`,
  },
  {
    id: 'security-jwt-inspector',
    title: 'JWT Claims Decoder & Audit',
    titleHi: 'JWT टोकन डिकोडर और सिक्योरिटी ऑडिट',
    mode: 'js',
    roadmapSlug: 'api-security',
    roadmapLabel: 'API Security',
    description: 'Decodes Base64URL JWT header & payload and verifies expiration claims.',
    code: `function decodeBase64Url(segment) {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  return JSON.parse(atob(padded));
}

const sampleJwt =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
  'eyJzdWIiOiJ1c2VyXzkwOSIsInJvbGUiOiJsZWFybmVyIiwiZXhwIjoyNTAwMDAwMDAwfQ.' +
  'signature_placeholder';

const [hdrB64, payloadB64] = sampleJwt.split('.');
const header = decodeBase64Url(hdrB64);
const payload = decodeBase64Url(payloadB64);

console.log('Algorithm:', header.alg, '| Type:', header.typ);
console.log('Claims:', payload);
console.log('Expired?', payload.exp * 1000 < Date.now());`,
  },
  {
    id: 'js-async-retry',
    title: 'Async Fetch with Retry Backoff',
    titleHi: 'एसिंक रिट्राई बैकऑफ पैटर्न',
    mode: 'js',
    roadmapSlug: 'javascript',
    roadmapLabel: 'JavaScript',
    description: 'Simulates flaky network calls recovering automatically on attempt #3.',
    code: `async function retryWithBackoff(task, maxAttempts = 3) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const value = await task(attempt);
      console.log(\`Succeeded on attempt #\${attempt}:\`, value);
      return value;
    } catch (err) {
      console.warn(\`Attempt #\${attempt} failed -> \${err.message}\`);
      if (attempt === maxAttempts) throw err;
    }
  }
}

await retryWithBackoff(async (attempt) => {
  if (attempt < 3) throw new Error('503 Upstream Busy');
  return { status: 200, cached: false, latencyMs: 42 };
});`,
  },
  {
    id: 'react-mini-store',
    title: 'Tiny Pub-Sub Store Engine',
    titleHi: 'मिनी पब-सब स्टेट मैनेजमेंट इंजन',
    mode: 'js',
    roadmapSlug: 'react',
    roadmapLabel: 'React Developer',
    description: 'Build a minimal reactive state store similar to Zustand in 15 lines of JS.',
    code: `function createStore(initialState) {
  let state = { ...initialState };
  const listeners = new Set();

  return {
    getState: () => state,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    setState: (partial) => {
      state = { ...state, ...(typeof partial === 'function' ? partial(state) : partial) };
      listeners.forEach((fn) => fn(state));
    },
  };
}

const studyStore = createStore({ topic: 'React Hooks', xp: 50 });
const unsub = studyStore.subscribe((next) => console.log('Subscriber saw update:', next));

studyStore.setState((prev) => ({ xp: prev.xp + 25, topic: 'Custom Hooks' }));
studyStore.setState({ xp: 100 });
unsub();`,
  },
  {
    id: 'regex-validation-lab',
    title: 'Input Regex Validation Lab',
    titleHi: 'इनपुट Regex वैलिडेशन लैब',
    mode: 'js',
    roadmapSlug: 'backend',
    roadmapLabel: 'Backend Developer',
    description: 'Test strict slug, email, and strong-password regex patterns cleanly.',
    code: `const patterns = {
  slug: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  email: /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/,
  strongPwd: /^(?=.*[A-Z])(?=.*\\d).{8,}$/,
};

const samples = [
  ['slug', 'ai-engineer-2026', 'AI Engineer!'],
  ['email', 'dev@trailmap.dev', 'bad-email@localhost'],
  ['strongPwd', 'TrailMap2026', 'weak'],
];

for (const [rule, validSample, invalidSample] of samples) {
  const rx = patterns[rule];
  console.log(rule, '| valid ->', rx.test(validSample), '| invalid ->', rx.test(invalidSample));
}`,
  },
  {
    id: 'interactive-checklist-web',
    title: 'Interactive Topic Sprint Widget',
    titleHi: 'इंटरैक्टिव स्टडी स्प्रिंट विजेट',
    mode: 'web',
    roadmapSlug: 'fullstack',
    roadmapLabel: 'Full Stack Developer',
    description: 'Full mini checklist web app rendered live with CSS progress bar.',
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: system-ui, sans-serif; background: #f8fafc; color: #0f172a; padding: 20px; }
    .box { max-width: 420px; margin: auto; background: #fff; border: 2px solid #0f172a; border-radius: 16px; padding: 18px; box-shadow: 4px 4px 0 #0f172a; }
    .bar { height: 10px; background: #e2e8f0; border-radius: 999px; overflow: hidden; margin: 12px 0; }
    .fill { height: 100%; width: 0%; background: #10b981; transition: width .2s ease; }
    label { display: flex; gap: 8px; padding: 6px 0; font-size: 14px; font-weight: 600; cursor: pointer; }
  </style>
</head>
<body>
  <div class="box">
    <h3 style="margin:0;">Mini Deployment Checklist</h3>
    <div class="bar"><div id="fill" class="fill"></div></div>
    <div id="pct" style="font-size:12px;font-weight:800;color:#475569;">0% complete</div>
    <hr style="border:0;border-top:1px solid #e2e8f0;margin:12px 0;">
    <label><input type="checkbox" onchange="recalc()"> Run TypeScript check</label>
    <label><input type="checkbox" onchange="recalc()"> Validate environment secrets</label>
    <label><input type="checkbox" onchange="recalc()"> Smoke test live endpoints</label>
  </div>
  <script>
    function recalc() {
      const boxes = [...document.querySelectorAll('input[type=checkbox]')];
      const done = boxes.filter(b => b.checked).length;
      const pct = Math.round((done / boxes.length) * 100);
      document.getElementById('fill').style.width = pct + '%';
      document.getElementById('pct').textContent = pct + '% complete';
      console.log('Checklist progress:', pct + '%');
    }
  </script>
</body>
</html>`,
  },
];
