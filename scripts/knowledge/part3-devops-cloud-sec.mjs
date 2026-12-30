export const DEVOPS_CLOUD_SEC_SPECS = [
  {
    keys: ['git', 'github', 'branch', 'rebase', 'cherry-pick', 'pull request', 'version control', 'code review', 'trunk-based', 'conventional commits'],
    difficulty: 'Beginner',
    readTimeMinutes: 7,
    codeLang: 'bash',
    en: {
      intro:
        'Git is a distributed content-addressable snapshot system—every commit hashes the entire working tree state (via blobs, trees, and commit objects) so branching is instant and history recovery stays safe via the Reflog. Combined with GitHub Pull Requests, Conventional Commits, and branch protection, Git enables teams to collaborate safely without overwriting each other’s changes.',
      howItWorks:
        'Your files move across three local areas: Working Directory -> Staging Index (`git add`) -> Local Repository (`git commit`), stored under `.git/objects` by SHA-1/SHA-256 hash. Every `checkout`, `reset`, or `rebase` updates `HEAD` and records previous commit pointers inside `git reflog` for 30+ days so almost nothing committed can ever truly vanish.',
      steps: [
        'Keep commits small, logical, and self-contained using Conventional Commits (`feat:`, `fix:`, `docs:`) and stage selectively with `git add -p`.',
        'Branch off an up-to-date `main` before new work (`git switch -c feat/topic-search`), and commit often locally.',
        'Use `git switch` / `git restore` cleanly; undo shared public commits with `git revert <hash>` instead of rewriting history with `push --force`.',
        'Only use `git rebase` on local unpushed feature branches (or `--force-with-lease` on solo PRs) to keep linear history.',
        'Enable pre-commit hooks or `.gitignore` templates so `.env`, API keys, and `node_modules` are never committed.',
      ],
      codeTitle: 'Safe Everyday Git Branching, Undo & Recovery Workflow',
      code: `# 1. Start a clean feature branch from latest main
git switch main && git pull --ff-only
git switch -c feat/bilingual-reader

# 2. Undo a staged file WITHOUT losing edits
git restore --staged secret.config.json

# 3. Safely undo a commit already pushed to main (creates inverse commit)
git revert HEAD --no-edit

# 4. Recover after an accidental git reset --hard
git reflog -n 5
git switch -c recovery-branch HEAD@{1}`,
      codeExplanation:
        'Separates safe shared-branch rollbacks (`git revert`) from emergency local recovery (`git reflog`), preventing team force-push disasters.',
      useCases: [
        'Collaborating across feature branches and GitHub Pull Requests without merge chaos.',
        'Isolating buggy commits cleanly in seconds via `git bisect` binary search.',
        'Keeping PR reviews fast (< 300 lines per PR) with automated CI checks and code review checklists.',
        'Automating semantic release notes directly from Conventional Commit titles.',
      ],
      pitfalls: [
        'Running `git push --force` blindly on `main` or shared branches—wipes teammates’ commits.',
        'Committing `.env`, private keys, or huge binary `.mp4`/build folders into Git history.',
        'Letting feature branches drift for 3 weeks until resolving merge conflicts takes hours.',
        'Mixing unrelated formatting rewrites with functional bugfixes in the same PR.',
      ],
      cheatsheet: [
        { commandOrConcept: 'git switch -c <branch>', meaningEn: 'Creates and switches cleanly to a new branch', meaningHi: 'तुरंत नई ब्रांच बनाकर उस पर स्विच करने का आधुनिक कमांड' },
        { commandOrConcept: 'git revert vs reset', meaningEn: 'Revert adds safe undo commit (public OK); reset rewrites history (local only)', meaningHi: 'Revert सुरक्षित नया कमिट जोड़ता है (पब्लिक OK); Reset इतिहास बदलता है' },
        { commandOrConcept: 'git reflog', meaningEn: 'Local chronological safety log recovering dropped commits', meaningHi: 'गलती से डिलीट हुए कमिट्स वापस लाने का 30-दिन का सेफ्टी लॉग' },
        { commandOrConcept: 'git cherry-pick <sha>', meaningEn: 'Applies one specific bugfix commit onto another branch', meaningHi: 'सिर्फ एक खास बग-फिक्स कमिट को दूसरी ब्रांच पर कॉपी करना' },
      ],
      miniChallenge:
        'Practice intentional rollback: create a test branch, make 2 commits, run `git reset --hard HEAD~1` to drop commit #2, then inspect `git reflog` and recover commit #2 intact.',
      interviewQa: [
        {
          q: 'When should you use `git merge`, `git rebase`, and `git revert`?',
          a: '`git merge` integrates shared branches faithfully with a merge commit; `git rebase` replays local unpushed commits cleanly onto latest `main` for linear history; `git revert` creates a new inverse commit to safely undo broken commits already pushed publicly.',
        },
        {
          q: 'If someone accidentally commits an API secret to a public repo, is deleting the file in a new commit enough?',
          a: 'No! The secret remains readable forever in prior Git history objects. You must rotate/revoke the exposed secret immediately, and optionally scrub history with `git filter-repo`.',
        },
      ],
    },
    hi: {
      intro:
        'Git सिर्फ फाइल बैकअप टूल नहीं बल्कि एक कंटेंट-एड्रेसेबल स्नैपशॉट इंजन है—हर कमिट पूरे प्रोजेक्ट की तस्वीर SHA हैश से सहेजता है, इसलिए ब्रांच बनाना पलक झपकते हो जाता है और `git reflog` की मदद से गलती से हटा कोड भी वापस मिल जाता है। GitHub Pull Requests और Conventional Commits के साथ यह टीम को सुरक्षित रूप से साथ काम करने की ताकत देता है।',
      howItWorks:
        'आपका कोड तीन लोकल स्टेज से गुजरता है: Working Directory -> Staging Area (`git add`) -> Local Repo (`git commit`), जो `.git/objects` में सुरक्षित रहते हैं। हर `checkout`, `rebase` या `reset` पर `HEAD` का पुराना रिकॉर्ड `git reflog` में दर्ज रहता है, जिससे लगभग कोई भी कमिटेड कोड खोता नहीं है।',
      steps: [
        'कमिट हमेशा छोटे और साफ रखें (`feat:`, `fix:`, `docs:`) और `git add -p` से सिर्फ ज़रूरी बदलाव स्टेज करें।',
        'नया फीचर हमेशा अपडेटेड `main` ब्रांच से अलग ब्रांच (`git switch -c feat/...`) बनाकर शुरू करें।',
        'पब्लिक ब्रांच पर गया गलत कमिट हटाने के लिए `push --force` की जगह हमेशा सुरक्षित `git revert <hash>` चलाएँ।',
        '`git rebase` का उपयोग केवल अपनी अनपुश्ड लोकल ब्रांच को साफ रखने के लिए करें।',
        '`.gitignore` और pre-commit चेक से सुनिश्चित करें कि `.env`, पासवर्ड या भारी वीडियो कभी पुश न हों।',
      ],
      codeTitle: 'सुरक्षित Git ब्रांचिंग, Undo और Reflog रिकवरी वर्कफ़्लो',
      codeExplanation:
        'यहाँ बताया गया है कि कैसे पब्लिक ब्रांच पर सुरक्षित `git revert` करना है और गलती से `reset --hard` होने पर `git reflog` से कमिट वापस लाना है।',
      useCases: [
        'GitHub PR रिव्यू के ज़रिए मल्टी-डेवलपर टीम में बिना टकराव कोड मर्ज करना।',
        '`git bisect` बाइनरी सर्च से सेकंडों में यह खोजना कि किस कमिट से बग आया।',
        'GitHub Actions और Branch Protection से टेस्ट पास हुए बिना मर्ज रोकना।',
        'Conventional Commits से ऑटोमैटिक चेंजलॉग व वर्ज़न रिलीज़ बनाना।',
      ],
      pitfalls: [
        '`main` या टीम ब्रांच पर `git push --force` चलाकर साथियों का कोड मिटा देना।',
        '`.env` या प्राइवेट API कीज़ को रिपॉज़िटरी में कमिट कर देना।',
        'हफ्तों तक ब्रांच मर्ज न करने से बड़े Merge Conflicts फँसना।',
        'एक ही PR में कोड फॉर्मेटिंग और असली लॉजिक बदलाव मिला देना जिससे रिव्यू मुश्किल हो।',
      ],
      miniChallenge:
        'एक टेस्ट ब्रांच पर 2 कमिट बनाएँ, `git reset --hard HEAD~1` से दूसरा कमिट गायब करें, और फिर `git reflog` की मदद से उसे वापस रिकवर करके दिखाएँ।',
      interviewQa: [
        {
          q: '`git merge`, `git rebase` और `git revert` में क्या फर्क है और किसे कब यूज़ करें?',
          a: '`merge` पब्लिक ब्रांच का इतिहास सुरक्षित रखते हुए जोड़ता है; `rebase` केवल आपकी अनपुश्ड लोकल ब्रांच को साफ सीधी लाइन में लाता है; और `revert` पब्लिक हो चुके गलत कमिट को सुरक्षित उल्टा (undo) कमिट जोड़कर ठीक करता है।',
        },
        {
          q: 'अगर गलती से API Key पब्लिक GitHub पर पुश हो जाए, तो क्या नई कमिट में फाइल डिलीट करना काफी है?',
          a: 'बिल्कुल नहीं! वह चाबी पुराने कमिट इतिहास में हमेशा मौजूद रहेगी। सबसे पहले तुरंत उस API Key को रद्द/रोटेट (revoke) करें और चाहें तो `git filter-repo` से इतिहास साफ करें।',
        },
      ],
    },
  },

  {
    keys: ['docker', 'container', 'kubernetes', 'k8s', 'helm', 'linux', 'bash', 'shell', 'systemd', 'ssh', 'terraform', 'aws', 'cloud', 'cloudflare', 'nginx', 'caddy', 'ci-cd', 'ci/cd', 'github actions', 'blue/green', 'sre', 'slo', 'observability'],
    difficulty: 'Intermediate',
    readTimeMinutes: 9,
    codeLang: 'dockerfile',
    en: {
      intro:
        'Modern Cloud & DevOps engineering guarantees that code running on your laptop runs identically in production: Linux namespaces & cgroups isolate processes inside lightweight Docker containers; Kubernetes orchestrates replicas, rolling updates, and self-healing; Terraform provisions AWS/cloud infrastructure declaratively as code (IaC); Nginx/Cloudflare handle TLS & edge routing; and CI/CD pipelines automate build, security scans, and zero-downtime deploys.',
      howItWorks:
        'A multi-stage `Dockerfile` compiles assets in a heavy builder layer and copies only minimal artifacts into a small non-root runtime image (`node:22-alpine` / `distroless`). In Kubernetes, the Control Plane Scheduler reconciles desired Deployment state (`replicas: 3`, readiness probes, resource limits) continuously across worker nodes, while Terraform tracks cloud resources in a remote locked state file.',
      steps: [
        'Use multi-stage `Dockerfile`s running as a non-root `USER`, pin base image tags, and add `.dockerignore` so `node_modules` / `.git` never leak into build context.',
        'Order Dockerfile instructions from least-frequently changed (`COPY package*.json` -> `npm ci`) to most-frequently changed (`COPY .`) for blazing layer cache hits.',
        'Configure `/healthz` (liveness) and `/readyz` (readiness) HTTP probes plus graceful `SIGTERM` handling for zero-downtime rolling deploys.',
        'Store Terraform state remotely with state locking (S3 + locking or Terraform Cloud) and always inspect `terraform plan` before `apply`.',
        'Lock down Linux hosts & cloud IAM with least-privilege roles, SSH keys (no password root login), UFW firewall rules, and budget alerts.',
      ],
      codeTitle: 'Production Non-Root Multi-Stage Dockerfile',
      code: `# Stage 1: Build cleanly
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Minimal hardened runtime
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY package*.json ./
RUN npm ci --omit=dev && addgroup -S app && adduser -S app -G app
USER app
EXPOSE 3000
CMD ["node", "dist/server.js"]`,
      codeExplanation:
        'Separates build tools from production runtime, keeps cache layers crisp, strips devDependencies, and drops root privileges (`USER app`).',
      useCases: [
        'Eliminating "works on my machine" drift across macOS, Windows, and Linux CI servers.',
        'Shipping zero-downtime Blue/Green and Canary rollouts in GitHub Actions or Kubernetes.',
        'Replicating entire staging/production AWS VPC + RDS environments reliably in minutes via Terraform modules.',
        'Handling HTTPS termination, HTTP caching, and serverless Edge compute on Cloudflare Workers or Nginx.',
      ],
      pitfalls: [
        'Running containers as `root` or shipping `:latest` unpinned base images containing unused compilers & CVEs.',
        'Baking secret `.env` keys into Docker image layers with `COPY . .` (they remain inside image history even if deleted later!).',
        'Missing `resources.requests/limits` or health checks in Kubernetes pods, causing cascading OOMKills.',
        'Making manual console click-ops changes on AWS alongside Terraform, causing state drift.',
      ],
      cheatsheet: [
        { commandOrConcept: 'Multi-Stage Build', meaningEn: 'Builds in large SDK stage, copies tiny binary/dist into runtime', meaningHi: 'बड़े बिल्डर स्टेज में कोड बनाकर छोटे सुरक्षित इमेज में कॉपी करना' },
        { commandOrConcept: 'terraform plan / apply', meaningEn: 'Previews exact infra diff before provisioning cloud resources', meaningHi: 'क्लाउड संसाधन बनाने से पहले बदलाव का सुरक्षित प्रिव्यू देखना' },
        { commandOrConcept: 'Liveness vs Readiness', meaningEn: 'Restarts crashed pod vs stops sending traffic until warm/ready', meaningHi: 'अटके कंटेनर को रीस्टार्ट करना vs तैयार होने तक ट्रैफिक रोकना' },
        { commandOrConcept: 'SLO & Error Budget', meaningEn: 'Quantifies reliability target (99.9%) & acceptable risk pace', meaningHi: 'सटीक विश्वसनीयता लक्ष्य और नए फीचर बनाम स्थिरता का बजट' },
      ],
      miniChallenge:
        'Containerize a small web server using a 2-stage Dockerfile + `compose.yaml` with a Redis service and healthcheck, verifying image size drops below 150 MB via `docker images`.',
      interviewQa: [
        {
          q: 'How is a Docker container different from a Virtual Machine (VM)?',
          a: 'VMs virtualize full hardware and boot a separate guest OS kernel per instance (GBs, seconds to start). Containers share the host Linux kernel and use Linux namespaces + cgroups for isolation (MBs, milliseconds to start).',
        },
        {
          q: 'Why must readiness probes be separate from liveness probes in Kubernetes?',
          a: 'If a pod temporarily warms a cache or hits downstream DB saturation, failing readiness simply removes it from Service load-balancing traffic; failing liveness would needlessly kill & restart it in a crash loop.',
        },
      ],
    },
    hi: {
      intro:
        'आधुनिक Cloud और DevOps इंजीनियरिंग यह पक्का करती है कि आपके लैपटॉप पर चलने वाला कोड प्रोडक्शन में भी ठीक वैसे ही चले: Linux और Docker कंटेनर कोड को अलग आइसोलेटेड वातावरण में पैक करते हैं; Kubernetes ऑटो-हीलिंग और स्केलिंग संभालता है; Terraform क्लाउड इन्फ्रा को कोड (IaC) के रूप में बनाता है; Nginx/Cloudflare ट्रैफिक व HTTPS संभालते हैं; और CI/CD हर पुश पर टेस्ट व डिप्लॉयमेंट ऑटोमेट करता है।',
      howItWorks:
        'एक Multi-stage `Dockerfile` पहले स्टेज में कोड बिल्ड करता है और दूसरे छोटे Non-root कंटेनर में सिर्फ ज़रूरी रनटाइम कॉपी करता है। Kubernetes कंट्रोल प्लेन आपकी तय संख्या (replicas) और हेल्थ-प्रोब्स की लगातार निगरानी करता है, वहीं Terraform क्लाउड संसाधनों का स्टेट ट्रैक करके सही बदलाव लागू करता है।',
      steps: [
        'हमेशा 2-स्टेज (Multi-stage) `Dockerfile` बनाएँ, `USER` नॉन-रूट रखें और `.dockerignore` से `node_modules`/`.git` बाहर रखें।',
        'Docker लेयर कैश तेज रखने के लिए `COPY package*.json` और `npm ci` को कोड कॉपी से ऊपर रखें।',
        'Zero-downtime रोलआउट के लिए `/healthz` व `/readyz` प्रोब्स और सही `SIGTERM` शटडाउन हैंडल करें।',
        'Terraform स्टेट को रिमोट लॉकिंग के साथ रखें और `apply` से पहले हमेशा `terraform plan` ध्यान से पढ़ें।',
        'AWS/Linux में हमेशा Least-Privilege IAM रोल्स, SSH कीज़ और बजट/बिलिंग अलर्ट लगाएँ।',
      ],
      codeTitle: 'प्रोडक्शन-रेडी Non-Root Multi-Stage Dockerfile उदाहरण',
      codeExplanation:
        'यह Dockerfile बिल्ड टूलिंग को फाइनल रनटाइम से अलग रखता है, इमेज का आकार छोटा करता है और सुरक्षा के लिए कंटेनर को बिना root यूज़र (`USER app`) चलाता है।',
      useCases: [
        '"मेरे लैपटॉप पर चल रहा था, सर्वर पर फेल हो गया" समस्या को हमेशा के लिए खत्म करना।',
        'GitHub Actions और Kubernetes से बिना डाउनटाइम Blue/Green या Canary डिप्लॉयमेंट करना।',
        'Terraform से कुछ ही मिनटों में पूरा AWS VPC, सर्वर और डेटाबेस कोड से खड़ा करना।',
        'Nginx या Cloudflare Workers पर तेज़ रिवर्स-प्रॉक्सी, कैशिंग और SSL सुरक्षा लागू करना।',
      ],
      pitfalls: [
        'कंटेनर को `root` यूज़र से चलाना या इमेज के अंदर `.env`/API सीक्रेट कॉपी कर देना।',
        'Kubernetes में Memory/CPU Limits न लगाने से पूरे नोड का क्रैश (OOMKill) होना।',
        'Terraform के साथ-साथ क्लाउड कंसोल में हाथ से सेटिंग बदलकर State Drift पैदा करना।',
        'लॉग्स और अलर्ट्स सेट किए बिना प्रोडक्शन में ऐप लाइव कर देना।',
      ],
      miniChallenge:
        'किसी छोटे वेब सर्वर के लिए 2-स्टेज `Dockerfile` और Redis वाला `compose.yaml` बनाएँ तथा `docker images` से देखें कि फाइनल इमेज साइज 150 MB से कम रहे।',
      interviewQa: [
        {
          q: 'Docker कंटेनर और Virtual Machine (VM) में मुख्य अंतर क्या है?',
          a: 'VM पूरा हार्डवेयर वर्चुअलाइज़ करके हर बार अलग गेस्ट OS चलाता है (GB साइज, धीमा स्टार्ट)। कंटेनर होस्ट Linux कर्नेल को शेयर करते हैं और Namespaces/Cgroups से आइसोलेशन देते हैं (MB साइज, मिलीसेकंड में स्टार्ट)।',
        },
        {
          q: 'Kubernetes में Liveness Probe और Readiness Probe अलग क्यों होते हैं?',
          a: 'Readiness फेल होने पर सर्विस उस पॉड को ट्रैफिक भेजना रोकती है (जैसे डेटाबेस कनेक्शन या वार्मअप के समय); जबकि Liveness फेल होने पर पॉड को डेड मानकर रीस्टार्ट किया जाता है।',
        },
      ],
    },
  },

  {
    keys: ['security', 'owasp', 'bola', 'auth', 'jwt', 'hashing', 'bcrypt', 'argon2', 'devsecops', 'sast', 'dast', 'sbom', 'playwright', 'qa', 'testing', 'e2e'],
    difficulty: 'Intermediate',
    readTimeMinutes: 8,
    codeLang: 'ts',
    en: {
      intro:
        'Security and automated Quality Assurance transform software from "demo-ware" into dependable production systems: OWASP & API Security guard against Broken Object-Level Authorization (BOLA/IDOR), Mass Assignment, Injection, and weak credentials (always hash passwords with Argon2id/bcrypt and use parameterized SQL); DevSecOps automates SAST, dependency SBOM audits, and secret scanning in CI; and Playwright provides resilient cross-browser E2E test suites.',
      howItWorks:
        'BOLA happens when an endpoint accepts `?id=105` and verifies ONLY authentication (`req.user`) instead of verifying ownership (`WHERE id = $1 AND owner_id = $2`). Meanwhile, Playwright drives real Chromium/Firefox/WebKit browsers out-of-process, auto-waiting for element actionability via accessible ARIA roles (`getByRole`, `getByLabel`) and saving full Trace Viewer time-travel snapshots on failures.',
      steps: [
        'Enforce both Authentication (who you are) AND Object-Level Authorization (`ownerId === req.user.id`) inside every database read/update query.',
        'Hash passwords exclusively with Argon2id or bcrypt (cost >= 12); never roll custom hashing or fast SHA-256 for user passwords.',
        'Prevent SQL/XSS/Command injection using parameterized prepared statements (`db.query($1, [id])`), CSP headers, and escaping.',
        'Run `npm audit` / Trivy / Gitleaks secret scanning on every Pull Request as non-bypassable CI gates.',
        'Write Playwright E2E tests using semantic accessible locators (`page.getByRole("button", { name: "Sign In" })`)—never brittle CSS/XPath chains.',
      ],
      codeTitle: 'BOLA-Safe DB Query + Resilient Playwright E2E Test',
      code: `// 1. Server: Always scope resource queries by authenticated ownerId (prevents BOLA)
// SELECT * FROM invoices WHERE id = $1 AND owner_id = $2 LIMIT 1;

// 2. Playwright E2E: Role-based locators with built-in auto-wait
import { test, expect } from '@playwright/test';

test('user updates profile handle safely', async ({ page }) => {
  await page.goto('/account/update-profile');
  await page.getByLabel('Public Handle').fill('anand_dev');
  await page.getByRole('button', { name: 'Save Profile' }).click();
  await expect(page.getByText('Skill profile saved!')).toBeVisible();
});`,
      codeExplanation:
        'Pairs object-ownership SQL scoping (`AND owner_id = $2`) on the backend with flaky-resistant ARIA role locators in Playwright.',
      useCases: [
        'Hardening multi-tenant SaaS APIs so User A can never read User B’s documents or invoices.',
        'Automating critical smoke paths (Signup, Checkout, Admin CMS, Search) in Playwright CI.',
        'Enforcing HTTP security headers (`Content-Security-Policy`, `HttpOnly`, `SameSite=Lax` cookies).',
        'Generating Software Bills of Materials (SBOM) and scanning container CVEs before production deploy.',
      ],
      pitfalls: [
        'Checking `if (!req.user)` cleanly in middleware, then forgetting to verify `resource.ownerId === req.user.id`.',
        'Storing sensitive JWT/admin tokens in `localStorage` if XSS is possible, or returning verbose DB stack errors to clients.',
        'Using `page.waitForTimeout(3000)` sleeps in Playwright instead of assertion auto-retries (`expect(...).toBeVisible()`).',
        'Disabling CORS/TLS verification or committing `skipLibCheck`/bypassed auth checks into prod.',
      ],
      cheatsheet: [
        { commandOrConcept: 'BOLA / IDOR (#1 API Risk)', meaningEn: 'Always scope reads/writes by ownerUid/tenantId in DB/Rules', meaningHi: 'डेटाबेस में हर रिक्वेस्ट पर `owner_id` चेक करना ताकि दूसरा यूज़र डेटा न पढ़े' },
        { commandOrConcept: 'Argon2id / bcrypt', meaningEn: 'Slow salted password hashing defeating GPU brute-force attacks', meaningHi: 'पासवर्ड सुरक्षित रखने के लिए स्लो, सॉल्टेड हैशिंग एल्गोरिद्म' },
        { commandOrConcept: 'SAST / DAST / SBOM', meaningEn: 'Static source scan / Runtime pentest / Dependency inventory', meaningHi: 'कोड स्कैन (SAST), लाइव टेस्ट (DAST) और पैकेज सूची (SBOM)' },
        { commandOrConcept: 'Playwright Trace Viewer', meaningEn: 'Time-travel DOM, network & console replay on failing CI tests', meaningHi: 'फेल हुए टेस्ट का पूरा वीडियो, नेटवर्क और DOM टाइमलाइन रिप्ले देखना' },
      ],
      miniChallenge:
        'Audit one existing CRUD route for BOLA + Mass Assignment risks, lock it down via explicit field allowlisting & ownership scoping, and write one Playwright test verifying the forbidden 403 path.',
      interviewQa: [
        {
          q: 'What is BOLA (Broken Object-Level Authorization) and how do you eliminate it systematically?',
          a: 'BOLA occurs when an authenticated user accesses another user’s record simply by changing an ID in the URL/payload (`/api/orders/102`). Prevent it at the data/query layer (`WHERE id = ? AND user_id = ?`) and Firestore/RLS security rules.',
        },
        {
          q: 'Why does Playwright prefer `getByRole` / `getByLabel` over `.btn-primary:nth-child(2)`?',
          a: 'Role/label locators test real accessibility simultaneously and survive Tailwind class refactors cleanly, whereas structural CSS chains break constantly on harmless layout edits.',
        },
      ],
    },
    hi: {
      intro:
        'सिक्योरिटी और ऑटोमेटेड QA किसी भी प्रोजेक्ट को "डेमो" से भरोसेमंद प्रोडक्शन सॉफ्टवेयर में बदलते हैं: OWASP और API Security सिस्टम को BOLA (दूसरे का डेटा चुराने), SQL Injection और कमजोर पासवर्ड से बचाती हैं; DevSecOps CI में ही SAST, SBOM और सीक्रेट स्कैनिंग ऑटोमेट करता है; और Playwright असली ब्राउज़र में बिना फ्लैकीनेस के एंड-टू-एंड (E2E) टेस्ट चलाता है।',
      howItWorks:
        'BOLA बग तब आता है जब सर्वर सिर्फ "क्या यूज़र लॉग-इन है?" चेक करता है, न कि "क्या यह रिकॉर्ड इसी यूज़र का है (`WHERE id = $1 AND owner_id = $2`)?"। दूसरी ओर Playwright रियल Chromium/Firefox चलाकर ARIA रोल्स (`getByRole`, `getByLabel`) से तत्व ढूंढता है और एरर आने पर पूरा Trace रिप्ले रिकॉर्ड करता है।',
      steps: [
        'हर API रूट और डेटाबेस क्वेरी में लॉग-इन चेक के साथ-साथ मालिकाना हक (`ownerId === req.user.id`) जरूर जांचें।',
        'पासवर्ड हैश करने के लिए हमेशा Argon2id या bcrypt का उपयोग करें—कभी भी सादा SHA-256 या प्लेन टेक्स्ट पासवर्ड न रखें।',
        'SQL/NoSQL Injection रोकने के लिए हमेशा Parameterized Queries (`$1`, `$2`) और सख्त स्कीमा वैलिडेशन लगाएँ।',
        'हर Pull Request पर Gitleaks / `npm audit` / SAST स्कैनर चलाएँ ताकि कोई लीक कीज़ मर्ज न हो।',
        'Playwright टेस्ट में CSS क्लास या `sleep(3000)` की जगह `getByRole()` और ऑटो-रीट्राई असर्शन इस्तेमाल करें।',
      ],
      codeTitle: 'BOLA-सुरक्षित SQL क्वेरी और स्टेबल Playwright E2E टेस्ट',
      codeExplanation:
        'बैकएंड पर हर क्वेरी में `AND owner_id = $2` सुरक्षित सीमा बनाता है और Playwright का `getByLabel`/`getByRole` एक्सेसिबिलिटी और भरोसेमंद टेस्ट दोनों देता है।',
      useCases: [
        'मल्टी-यूज़र SaaS डैशबोर्ड में पक्का करना कि यूज़र A कभी यूज़र B का इनवॉइस या नोट्स न देख सके।',
        'Signup, Login, Checkout और Admin फ्लो पर Playwright से ऑटोमेटेड रिग्रेशन टेस्ट चलाना।',
        '`Content-Security-Policy` और `HttpOnly` कुकीज़ से XSS व टोकन चोरी रोकना।',
        'कंटेनर्स और लाइब्रेरीज़ में पुराने CVE सुरक्षा बग्स CI में ही ब्लॉक करना।',
      ],
      pitfalls: [
        'सिर्फ Auth मिडलवेयर लगाकर यह भूल जाना कि रिकॉर्ड की ओनरशिप भी चेक करनी है (BOLA बग)।',
        'टेस्ट में `waitForTimeout(3000)` स्लीप डालना जिससे टेस्ट धीमे और अस्थिर बनते हैं।',
        'क्लाइंट को डेटाबेस के पूरे एरर/टेबल नाम प्रिंट करके वापस भेजना।',
        'फेल होते सिक्योरिटी या टाइप चेक्स को `--force` या इग्नोर करके प्रोडक्शन में भेजना।',
      ],
      miniChallenge:
        'किसी एक CRUD एंडपॉइंट में चेक करें कि क्या दूसरा यूज़र ID बदलकर डेटा पढ़ सकता है? उसे `owner_id` चेक से लॉक करें और Playwright से 403 केस टेस्ट करें।',
      interviewQa: [
        {
          q: 'BOLA (Broken Object-Level Authorization) क्या है और इसे जड़ से कैसे रोकें?',
          a: 'जब लॉग-इन यूज़र URL में ID बदलकर (`/invoices/102`) किसी और का डेटा पढ़ या डिलीट कर ले। इसे रोकने का पक्का तरीका डेटा-लेयर पर ही `WHERE id = ? AND owner_id = auth.uid` या Firestore Security Rules लगाना है।',
        },
        {
          q: 'Playwright में `.btn-blue > span` की बजाय `getByRole` बेहतर क्यों माना जाता है?',
          a: '`getByRole` और `getByLabel` एक साथ Accessibility की भी जांच करते हैं और UI स्टाइल/Tailwind क्लास बदलने पर भी टेस्ट नहीं टूटते।',
        },
      ],
    },
  },
];
