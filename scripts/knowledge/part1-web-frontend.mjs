export const WEB_FRONTEND_SPECS = [
  {
    keys: ['internet', 'how does the internet', 'what is hosting', 'dns', 'domain name', 'http'],
    difficulty: 'Beginner',
    readTimeMinutes: 7,
    codeLang: 'bash',
    en: {
      intro:
        'Every web application rests on a pipeline of networking protocols: DNS translates human-readable domain names like example.com into routable IP addresses, TCP establishes a reliable connection via a 3-way handshake, TLS encrypts traffic over HTTPS, and HTTP/1.1, HTTP/2, or HTTP/3 (QUIC) exchanges headers and payloads between your browser and a server or edge CDN.',
      howItWorks:
        'When you hit Enter in a browser, your OS checks local caches and queries a recursive DNS resolver (.com TLD -> authoritative nameserver). With the IP returned, the browser opens a TCP + TLS 1.3 handshake (often 1-RTT), sends an HTTP GET request with headers (Host, Accept, Cookie, Cache-Control), and streams HTML bytes back so the HTML parser can immediately begin constructing the DOM.',
      steps: [
        'Trace a live DNS resolution locally with `dig +trace example.com` or `nslookup example.com` to observe NS, A, AAAA, and CNAME records.',
        'Inspect a full TCP + TLS + HTTP exchange using `curl -vI https://example.com` to read response headers, TLS protocol version, and cache status.',
        'Configure DNS records (A/ALIAS at apex, CNAME for subdomains) and short TTL values (60–300s) before zero-downtime migrations.',
        'Enforce HTTPS everywhere with HSTS (`Strict-Transport-Security`), HTTP/2 multiplexing, and Brotli compression at your reverse proxy or CDN.',
        'Test latency and waterfall timings in Chrome DevTools -> Network tab, paying close attention to DNS Lookup, Initial Connection, SSL, and TTFB.',
      ],
      codeTitle: 'Inspect DNS Resolution & HTTP/TLS Headers from Terminal',
      code: `# 1. Check authoritative DNS records (A = IPv4, AAAA = IPv6)\ndig +short A example.com\n\n# 2. Inspect TLS handshake, HTTP/2 negotiation & response headers\ncurl -sSI https://example.com | head -n 12\n\n# 3. Measure timing breakdown (DNS, TCP connect, TLS, TTFB)\ncurl -w "dns:%{time_namelookup}s connect:%{time_connect}s ttfb:%{time_starttransfer}s total:%{time_total}s\\n" -o /dev/null -s https://example.com`,
      codeExplanation:
        'Uses standard CLI tools (`dig` and `curl`) to observe every phase of web transport—name resolution, TLS negotiation, response headers, and exact millisecond timing.',
      useCases: [
        'Debugging slow Time to First Byte (TTFB) vs slow DNS lookup in production monitoring.',
        'Setting up custom domains, apex CNAME flattening, and SSL certificates on CDNs (Cloudflare, Vercel, GitHub Pages).',
        'Designing idempotent REST webhooks and cacheable HTTP responses using ETag and Cache-Control headers.',
        'Diagnosing CORS preflight OPTIONS failures between frontend SPAs and backend APIs.',
      ],
      pitfalls: [
        'Setting high DNS TTLs (86400s) right before migrating servers, stranding users on dead IPs for hours.',
        'Assuming HTTP caching works automatically without explicit `Cache-Control` or `ETag` validators.',
        'Serving unencrypted HTTP forms or mixed content (HTTP images on HTTPS pages), causing browser security warnings.',
        'Ignoring DNS propagation delays and negative DNS caching during outages.',
      ],
      cheatsheet: [
        { commandOrConcept: 'DNS A / AAAA Record', meaningEn: 'Maps domain directly to IPv4 / IPv6 address', meaningHi: 'डोमेन को सीधे IPv4 / IPv6 एड्रेस से जोड़ता है' },
        { commandOrConcept: 'TLS 1.3 Handshake', meaningEn: '1-RTT encrypted session key negotiation before HTTP data', meaningHi: 'डेटा भेजने से पहले 1-राउंड-ट्रिप में सुरक्षित एन्क्रिप्टेड कनेक्शन' },
        { commandOrConcept: 'TTFB (Time to First Byte)', meaningEn: 'Time from request start until first server byte arrives', meaningHi: 'रिक्वेस्ट भेजने के बाद सर्वर से पहला बाइट आने का समय' },
        { commandOrConcept: 'HTTP 200 / 304 / 404 / 502', meaningEn: 'OK / Not Modified (Cached) / Not Found / Bad Gateway', meaningHi: 'सफल / कैश वैध (304) / पेज नहीं मिला (404) / गेटवे एरर (502)' },
      ],
      miniChallenge:
        'Run `curl -vI` on two different live websites (e.g. a CDN-backed SPA vs an API endpoint), list their `server`, `cache-control`, and TLS version headers, and explain which one caches at the edge.',
      interviewQa: [
        {
          q: 'What actually happens between typing a URL in the browser and seeing pixels on screen?',
          a: 'Browser checks cache -> DNS resolution -> TCP 3-way handshake -> TLS handshake -> HTTP request/response -> HTML/CSS parsing builds DOM + CSSOM -> Render Tree -> Layout (geometry) -> Paint -> GPU Compositing.',
        },
        {
          q: 'Why is HTTPS mandatory even for public static websites?',
          a: 'HTTPS prevents MITM tampering/ISP script injection, protects SEO rankings, and unlocks modern browser APIs (Service Workers, Clipboard, Geolocation, HTTP/2 & HTTP/3).',
        },
      ],
    },
    hi: {
      intro:
        'हर वेबसाइट और वेब ऐप इंटरनेट प्रोटोकॉल की एक चेन पर चलता है: DNS इंसानों द्वारा पढ़े जाने वाले नाम (जैसे example.com) को सर्वर के IP एड्रेस में बदलता है, TCP 3-way हैंडशेक से विश्वसनीय कनेक्शन बनाता है, TLS पूरे डेटा को HTTPS में एन्क्रिप्ट करता है, और HTTP/1.1, HTTP/2 या HTTP/3 ब्राउज़र और सर्वर के बीच डेटा का आदान-प्रदान करता है।',
      howItWorks:
        'जैसे ही आप ब्राउज़र में URL डालकर Enter दबाते हैं, पहले लोकल DNS कैश चेक होता है फिर Recursive Resolver से IP एड्रेस आता है। इसके बाद TCP + TLS 1.3 हैंडशेक होता है, ब्राउज़र HTTP GET रिक्वेस्ट भेजता है, और सर्वर HTML बाइट्स स्ट्रीम करता है जिससे ब्राउज़र तुरंत DOM बनाना शुरू कर देता है।',
      steps: [
        'टर्मिनल में `dig +trace example.com` या `nslookup example.com` चलाकर लाइव DNS रिकॉर्ड्स (A, AAAA, CNAME) देखें।',
        '`curl -vI https://example.com` से TLS हैंडशेक, HTTP वर्ज़न और Cache-Control हेडर्स की जाँच करें।',
        'किसी भी सर्वर माइग्रेशन से 24 घंटे पहले DNS TTL को कम (60–300 सेकंड) करें ताकि डाउनटाइम न हो।',
        'अपने सर्वर या CDN पर हमेशा HSTS (`Strict-Transport-Security`), HTTP/2 और Brotli कम्प्रेशन चालू रखें।',
        'Chrome DevTools के Network टैब में Timing ब्रेकअप (DNS, Connect, SSL, TTFB) देखकर बॉटलनेक पहचानें।',
      ],
      codeTitle: 'टर्मिनल से DNS, TLS और HTTP Timing चेक करने के कमांड',
      codeExplanation:
        'ये स्टैंडर्ड कमांड (`dig` और `curl`) आपको हर नेटवर्क स्टेप—डोमेन रेज़ोल्यूशन, एन्क्रिप्शन और TTFB समय—को मिलीसेकंड में मापकर दिखाते हैं।',
      useCases: [
        'प्रोडक्शन में यह पता लगाना कि वेबसाइट DNS की वजह से धीमी है या सर्वर के TTFB की वजह से।',
        'Cloudflare, Vercel या GitHub Pages पर कस्टम डोमेन, CNAME और फ्री SSL सर्टिफिकेट सेटअप करना।',
        '`Cache-Control` और `ETag` हेडर से API और स्टैटिक एसेट्स को तेज़ बनाना।',
        'फ्रंटएंड और बैकएंड अलग डोमेन पर होने पर CORS Preflight (`OPTIONS`) एरर्स को डिबग करना।',
      ],
      pitfalls: [
        'सर्वर बदलने से पहले हाई DNS TTL (जैसे 24 घंटे) रखने से यूज़र्स पुराने बंद सर्वर पर अटक जाते हैं।',
        '`Cache-Control` हेडर सेट किए बिना यह मान लेना कि ब्राउज़र अपने आप सही कैशिंग करेगा।',
        'HTTPS साइट पर HTTP इमेज या स्क्रिप्ट लोड करने पर Mixed Content सिक्योरिटी एरर आना।',
        'DNS प्रोपेगेशन और नेगेटिव कैशिंग टाइम को ध्यान में न रखना।',
      ],
      miniChallenge:
        'किन्हीं दो लाइव वेबसाइट्स पर `curl -vI` चलाएँ, उनके `server`, `cache-control` और TLS वर्ज़न नोट करें और लिखें कि कौन-सी साइट एज CDN से कैश सर्व कर रही है।',
      interviewQa: [
        {
          q: 'URL टाइप करने से लेकर स्क्रीन पर पेज दिखने तक असल में क्या होता है?',
          a: 'ब्राउज़र कैश चेक -> DNS लुकअप -> TCP 3-way हैंडशेक -> TLS हैंडशेक -> HTTP रिक्वेस्ट/रिस्पॉन्स -> HTML से DOM व CSS से CSSOM बनना -> Render Tree -> Layout -> Paint और GPU Compositing।',
        },
        {
          q: 'पब्लिक स्टैटिक साइट के लिए भी HTTPS क्यों ज़रूरी है?',
          a: 'HTTPS रास्ते में डेटा से छेड़छाड़ रोकता है, SEO रैंकिंग बढ़ाता है, और Service Workers, HTTP/2 व Clipboard जैसी आधुनिक ब्राउज़र APIs को अनलॉक करता है।',
        },
      ],
    },
  },

  {
    keys: ['html', 'semantic', 'accessibility', 'seo', 'forms', 'dom', 'browsers'],
    difficulty: 'Beginner',
    readTimeMinutes: 7,
    codeLang: 'html',
    en: {
      intro:
        'HTML5 is the semantic skeleton of the web: instead of nesting generic `<div>` soup, semantic tags like `<header>`, `<nav>`, `<main>`, `<article>`, and `<footer>` give browsers, screen readers, and search crawlers an unambiguous document outline. Clean semantic markup directly improves accessibility (a11y), keyboard navigation, and SEO ranking without adding JavaScript.',
      howItWorks:
        'Browsers stream HTML tokens and construct the DOM tree incrementally alongside an Accessibility Tree exposed to assistive technologies (NVDA, VoiceOver). Interactive native elements like `<button>`, `<a>`, `<details>`, and `<label for="...">` automatically wire focus order (`Tab`), Enter/Space activation, and form validation via the browser engine.',
      steps: [
        'Wrap primary page landmarks cleanly: one `<main>` per page, `<header>`, `<nav aria-label="...">`, and `<footer>`.',
        'Use native `<button type="button">` for actions and `<a href="...">` exclusively for navigation—never click handlers on plain `<div>`s.',
        'Pair every `<input>`, `<select>`, and `<textarea>` with an explicit `<label for="id">` and native constraint attributes (`required`, `type="email"`).',
        'Include essential `<head>` SEO metadata: `<title>`, `<meta name="description">`, `rel="canonical"`, OpenGraph tags, and explicit `width`/`height` on `<img>` to eliminate layout shift (CLS).',
        'Audit your finished page with Lighthouse Accessibility + keyboard-only `Tab` traversal.',
      ],
      codeTitle: 'Accessible Semantic HTML5 Form & SEO Page Shell',
      code: `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TrailMap — Semantic Form &amp; SEO Guide</title>
  <meta name="description" content="Accessible HTML5 landmark layout and validated form controls." />
</head>
<body>
  <header><nav aria-label="Primary"><a href="/">Home</a></nav></header>
  <main>
    <article>
      <h1>Subscribe to Weekly Engineering Trails</h1>
      <form action="/subscribe" method="post">
        <label for="user-email">Email Address</label>
        <input id="user-email" name="email" type="email" autocomplete="email" required />
        <button type="submit">Join Free</button>
      </form>
    </article>
  </main>
</body>
</html>`,
      codeExplanation:
        'Demonstrates proper `<html lang>`, viewport meta, `<main>` landmark, explicit label-input pairing, and native form validation that works even before JS hydrates.',
      useCases: [
        'Building WCAG 2.1 AA compliant SaaS forms, dashboards, and checkout flows.',
        'Structuring documentation, blogs, and landing pages for top Core Web Vitals & SEO.',
        'Creating zero-JS native UI components (`<dialog>`, `<details>/<summary>`, `<datalist>`).',
        'Providing clean DOM targets for Playwright E2E locators (`getByRole`, `getByLabel`).',
      ],
      pitfalls: [
        'Using clickable `<div>` or `<span>` elements instead of `<button>`, breaking keyboard & screen-reader users.',
        'Skipping heading levels (`<h1>` -> `<h4>`) or putting multiple `<h1>` elements arbitrarily.',
        'Using placeholder text in place of `<label>`, which disappears the moment the user types.',
        'Omitting `alt=""` attributes on `<img>` elements or forgetting explicit image dimensions (causing CLS).',
      ],
      cheatsheet: [
        { commandOrConcept: '<main>, <nav>, <aside>', meaningEn: 'HTML5 landmark regions for page structure & screen readers', meaningHi: 'पेज की संरचना और स्क्रीन रीडर के लिए मुख्य लैंडमार्क टैग्स' },
        { commandOrConcept: '<label for="id">', meaningEn: 'Binds visible label text to form input ID for click & focus', meaningHi: 'फॉर्म इनपुट को लेबल से जोड़ता है (क्लिक और एक्सेसिबिलिटी के लिए)' },
        { commandOrConcept: 'tabindex="0" vs -1', meaningEn: 'Adds to natural Tab order (0) or programmatic focus only (-1)', meaningHi: 'कीबोर्ड Tab नेविगेशन में जोड़ने (0) या कोड से फोकस करने (-1) के लिए' },
        { commandOrConcept: '<dialog> element', meaningEn: 'Native accessible modal with built-in Esc key & backdrop', meaningHi: 'Esc सपोर्ट और बैकड्रॉप के साथ ब्राउज़र का नेटिव मॉडल डायलॉग' },
      ],
      miniChallenge:
        'Convert a card list and signup modal written purely in `<div>`s into semantic HTML5 using `<section>`, `<article>`, `<button>`, `<label>`, and `<dialog>`—then navigate the entire UI using only `Tab`, `Enter`, and `Esc`.',
      interviewQa: [
        {
          q: 'Why does `<button>` outperform `<div onClick>` even if CSS makes them look identical?',
          a: '`<button>` receives keyboard focus (`Tab`), triggers on `Enter`/`Space`, supports `disabled`, exposes the `button` ARIA role automatically, and participates natively in form submission.',
        },
        {
          q: 'How do `alt` attributes differ for informational images vs purely decorative icons?',
          a: 'Informational images get concise descriptive `alt` text; purely decorative images use empty `alt=""` so screen readers skip them instead of reading messy filenames.',
        },
      ],
    },
    hi: {
      intro:
        'HTML5 वेब का ढांचा है: हर जगह बेतरतीब `<div>` लगाने के बजाय `<header>`, `<nav>`, `<main>`, `<article>` और `<footer>` जैसे Semantic टैग्स ब्राउज़र, स्क्रीन रीडर और Google जैसे सर्च इंजन को पेज का सही मतलब समझाते हैं। साफ Semantic HTML बिना अतिरिक्त JavaScript लिखे Accessibility (a11y) और SEO दोनों को तुरंत बेहतर बनाता है।',
      howItWorks:
        'ब्राउज़र HTML कोड पढ़ते हुए DOM Tree के साथ-साथ एक Accessibility Tree भी तैयार करता है। `<button>`, `<a>`, `<label>` और `<dialog>` जैसे नेटिव एलिमेंट्स अपने आप कीबोर्ड `Tab` फोकस, Enter/Space क्लिक और फॉर्म वैलिडेशन को संभाल लेते हैं।',
      steps: [
        'हर पेज पर मुख्य लैंडमार्क का सही उपयोग करें: एक `<main>`, नेविगेशन के लिए `<nav>`, और ऊपरी/निचले हिस्से के लिए `<header>` व `<footer>`।',
        'एक्शन के लिए हमेशा `<button type="button">` और लिंक नेविगेशन के लिए `<a href="...">` इस्तेमाल करें—`<div>` पर `onClick` लगाने से बचें।',
        'हर `<input>` के साथ `for="id"` वाला `<label>` जोड़ें और `required`, `type="email"` जैसे नेटिव एट्रिब्यूट्स का उपयोग करें।',
        '`<head>` में सही `<title>`, `meta description`, `canonical` लिंक और हर `<img>` पर `width`/`height` दें ताकि लेआउट हिले नहीं (कम CLS)।',
        'बने हुए पेज को केवल कीबोर्ड की `Tab` की और Chrome DevTools के Lighthouse Accessibility से चेक करें।',
      ],
      codeTitle: 'एक्सेसिबल Semantic HTML5 फॉर्म और SEO पेज स्ट्रक्चर',
      codeExplanation:
        'यह उदाहरण सही `<html lang>`, `<main>` लैंडमार्क, लेबल-इनपुट पेयरिंग और ब्राउज़र-स्तरीय फॉर्म वैलिडेशन दिखाता है जो बिना JS के भी काम करता है।',
      useCases: [
        'WCAG एक्सेसिबिलिटी मानकों के अनुरूप SaaS डैशबोर्ड और चेकआउट फॉर्म बनाना।',
        'ब्लॉग, डॉक्यूमेंटेशन और लैंडिंग पेजों में बेहतरीन SEO और Core Web Vitals स्कोर पाना।',
        'नेटिव HTML तत्वों (`<dialog>`, `<details>/<summary>`) से बिना भारी लाइब्रेरी के UI बनाना।',
        'Playwright ऑटोमेशन टेस्टिंग में `getByRole` और `getByLabel` से मजबूत लोकेटर्स पाना।',
      ],
      pitfalls: [
        '`<button>` की जगह `<div>` को क्लिकेबल बनाना, जिससे कीबोर्ड और स्क्रीन रीडर यूज़र्स अटक जाते हैं।',
        'हेडिंग क्रम (`<h1>` के बाद सीधे `<h4>`) तोड़ना या कई जगह मनचाहे `<h1>` लगाना।',
        '`<label>` की जगह केवल `placeholder` इस्तेमाल करना, जो टाइप करते ही गायब हो जाता है।',
        'इमेज पर `alt` टेक्स्ट या `width`/`height` न देना जिससे पेज लोड होते समय जंप होता है।',
      ],
      miniChallenge:
        'किसी केवल `<div>` से बने कार्ड और साइनअप बॉक्स को `<article>`, `<button>`, `<label>` और `<dialog>` में बदलें, और माउस छुए बिना सिर्फ `Tab`, `Enter` और `Esc` से चलाकर टेस्ट करें।',
      interviewQa: [
        {
          q: 'अगर CSS से दोनों एक जैसे दिखें, तब भी `<button>` हमेशा `<div onClick>` से बेहतर क्यों है?',
          a: '`<button>` अपने आप कीबोर्ड फोकस (`Tab`), `Enter`/`Space` से ट्रिगर, `disabled` स्टेट और स्क्रीन रीडर रोल सपोर्ट करता है, जबकि `<div>` को यह सब मैन्युअल रूप से जोड़ना पड़ता है।',
        },
        {
          q: 'जरूरी इमेज बनाम सजावटी इमेज में `alt` एट्रिब्यूट कैसे लिखें?',
          a: 'काम की इमेज में छोटा और सटीक विवरण लिखें, और केवल सजावटी आइकॉन/बैकग्राउंड में खाली `alt=""` दें ताकि स्क्रीन रीडर बेकार फाइलनेम न पढ़े।',
        },
      ],
    },
  },

  {
    keys: ['css', 'flexbox', 'grid', 'tailwind', 'responsive', 'box model', 'design system', 'framer', 'transitions'],
    difficulty: 'Beginner',
    readTimeMinutes: 8,
    codeLang: 'css',
    en: {
      intro:
        'Modern CSS gives you layout superpowers—Flexbox handles 1-dimensional alignment along a row or column, CSS Grid creates true 2-dimensional tracks, and utility-first Tailwind CSS or CSS Custom Properties (`--tokens`) let teams scale consistent UI designs at speed without specificity wars or unused stylesheet bloat.',
      howItWorks:
        'The CSS engine resolves cascade & specificity (`id > class > element`, with `@layer` controlling override order), computes box dimensions (`box-sizing: border-box` includes padding and border inside width), runs Flex/Grid sizing algorithms (`fr` units, `minmax`, `gap`), and offloads `transform` and `opacity` animations directly to the GPU compositor.',
      steps: [
        'Always reset `box-sizing: border-box` globally so padding never unexpectedly breaks card widths.',
        'Use Flexbox (`display: flex; gap: 1rem`) for toolbars, navbars, and button groups (1D); use CSS Grid (`grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))`) for responsive page grids (2D).',
        'Store theme colors, spacing, and radii inside CSS custom properties (`:root { --accent: #2563eb; }`) or Tailwind v4 `@theme` tokens.',
        'Animate ONLY `transform` and `opacity` for 60fps transitions instead of `top`, `left`, `width`, or `margin` which trigger expensive layout reflows.',
        'Use `@media (min-width: ...)` mobile-first breakpoints and `clamp()` fluid typography (`font-size: clamp(1.5rem, 3vw, 2.75rem)`).',
      ],
      codeTitle: 'Zero-Media-Query Responsive CSS Grid + Fluid Tokens',
      code: `:root {
  --surface: #ffffff;
  --ink: #0f172a;
  --radius: 0.75rem;
}

*, *::before, *::after { box-sizing: border-box; }

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: 1.25rem;
}

.card {
  background: var(--surface);
  color: var(--ink);
  border-radius: var(--radius);
  transition: transform 180ms ease, opacity 180ms ease;
}
.card:hover { transform: translateY(-2px); }`,
      codeExplanation:
        '`auto-fit` + `minmax(min(100%, 17rem), 1fr)` creates responsive multi-column cards that wrap cleanly down to mobile with zero media queries, while `transform` animates on the GPU.',
      useCases: [
        'Building responsive SaaS dashboards, pricing tables, and marketing grids cleanly.',
        'Implementing seamless Dark Mode with CSS custom properties or Tailwind `dark:` variants.',
        'Creating crisp component libraries and multi-brand Design Systems.',
        'Eliminating horizontal overflow bugs on small 360px mobile screens.',
      ],
      pitfalls: [
        'Overusing `!important` or deeply nested selectors, creating unmaintainable specificity conflicts.',
        'Animating `height` or `left`/`top`, causing janky frames on mid-range mobile devices.',
        'Forgetting `min-w-0` inside Flex/Grid children when long URLs or code snippets overflow containers.',
        'Using fixed `px` widths everywhere instead of `rem`, `%`, `fr`, and `min()/clamp()`.',
      ],
      cheatsheet: [
        { commandOrConcept: 'display: flex + gap', meaningEn: '1D row/column distribution with native spacing', meaningHi: 'एक दिशा (रो या कॉलम) में एलिमेंट्स को बराबर स्पेसिंग से सजाना' },
        { commandOrConcept: 'display: grid + fr', meaningEn: '2D layout matrix with fractional responsive tracks', meaningHi: 'दो दिशाओं (रो + कॉलम) वाला रिस्पॉन्सिव ग्रिड लेआउट' },
        { commandOrConcept: 'box-sizing: border-box', meaningEn: 'Includes border and padding inside stated width/height', meaningHi: 'चौड़ाई में बॉर्डर और पैडिंग को शामिल रखता है ताकि बॉक्स बाहर न भागे' },
        { commandOrConcept: 'clamp(min, ideal, max)', meaningEn: 'Fluid scaling size bounded smoothly between min & max', meaningHi: 'स्क्रीन साइज के अनुसार फॉन्ट/स्पेसिंग को स्मूद तरीके से स्केल करना' },
      ],
      miniChallenge:
        'Build a responsive 3-card pricing grid using only CSS Grid (`auto-fit` + `minmax`)—no `@media` queries—plus a sticky header bar centered with Flexbox.',
      interviewQa: [
        {
          q: 'When do you choose Flexbox vs CSS Grid?',
          a: 'Use Flexbox when sizing flows along one axis (nav links, badges, button toolbars, centering inside a card). Use Grid when aligning rows and columns simultaneously across 2 axes (dashboards, galleries, forms).',
        },
        {
          q: 'Why does long unwrapped text sometimes push a Flex child off-screen?',
          a: 'Flex items default to `min-width: auto`. Adding `min-width: 0` (`min-w-0` in Tailwind) lets the flex item shrink below its intrinsic content width so truncation works.',
        },
      ],
    },
    hi: {
      intro:
        'आधुनिक CSS वेब डिज़ाइन की जान है—Flexbox एक दिशा (रो या कॉलम) में चीज़ों को सजाने के लिए बेहतरीन है, CSS Grid दो-आयामी (2D) डैशबोर्ड लेआउट संभालता है, और Tailwind CSS या CSS Variables (`--tokens`) बड़े प्रोजेक्ट्स में बिना किसी स्टाइलिंग टकराव के तेज़ और एकसमान UI बनाते हैं।',
      howItWorks:
        'ब्राउज़र CSS में Cascade और Specificity के आधार पर फाइनल स्टाइल्स तय करता है, Box Model (`box-sizing: border-box`) से साइज की गणना करता है, Flex/Grid ट्रैक बनाता है, और `transform` व `opacity` एनिमेशन को सीधे GPU पर चलाकर स्मूद 60fps अनुभव देता है।',
      steps: [
        'सबसे पहले ग्लोबल रीसेट में `box-sizing: border-box` ज़रूर लगाएँ ताकि पैडिंग देने पर बॉक्स की चौड़ाई अनचाही न बढ़े।',
        'नेविगेशन बार और बटन ग्रुप के लिए Flexbox (`display: flex; gap: 1rem`) और कार्ड ग्रिड के लिए CSS Grid (`repeat(auto-fit, minmax(260px, 1fr))`) का इस्तेमाल करें।',
        'कलर्स, स्पेसिंग और बॉर्डर-रेडियस को CSS Variables (`:root`) या Tailwind `@theme` टोकन में स्टोर करें ताकि थीम बदलना आसान हो।',
        'एनिमेशन के लिए केवल `transform` और `opacity` का प्रयोग करें—`width` या `top/left` एनिमेट करने से पेज धीमा (Reflow) होता है।',
        'हमेशा Mobile-first डिज़ाइन सोच के साथ `clamp()` फ्लुइड टाइपोग्राफी इस्तेमाल करें।',
      ],
      codeTitle: 'बिना @media क्वेरी के रिस्पॉन्सिव CSS Grid और GPU ट्रांजिशन',
      codeExplanation:
        '`auto-fit` और `minmax(min(100%, 17rem), 1fr)` मिलकर बिना किसी मीडिया क्वेरी के मोबाइल से डेस्कटॉप तक परफेक्ट कार्ड ग्रिड बना देते हैं।',
      useCases: [
        'डैशबोर्ड, प्राइसिंग पेज और कार्ड गैलरी को हर स्क्रीन साइज के लिए ऑटोमैटिक एडजस्ट करना।',
        'CSS Variables या Tailwind `dark:` क्लास से आसानी से डार्क/लाइट मोड बनाना।',
        'पूरी कंपनी के लिए एक जैसा और री-यूजेबल Design System तैयार करना।',
        'छोटे 360px मोबाइल स्क्रीन पर दाएँ-बाएँ स्क्रॉल (horizontal overflow) की समस्या खत्म करना।',
      ],
      pitfalls: [
        'हर जगह `!important` लगाने से बाद में कोड को सुधारना लगभग नामुमकिन हो जाता है।',
        '`width`, `height` या `margin` एनिमेट करने से सस्ते फोन पर लैग (jank) दिखना।',
        'Flex कंटेनर में लंबे टेक्स्ट या URL पर `min-width: 0` भूल जाने से लेआउट टूट जाना।',
        'हर एलिमेंट को फिक्स `px` चौड़ाई दे देना जिससे मोबाइल पर कंटेनर कट जाते हैं।',
      ],
      miniChallenge:
        'बिना कोई `@media` क्वेरी लिखे CSS Grid (`auto-fit` + `minmax`) का उपयोग करके 3 कार्ड्स का रिस्पॉन्सिव लेआउट बनाएँ और ऊपर Flexbox से एक चिपका हुआ (sticky) हेडर जोड़ें।',
      interviewQa: [
        {
          q: 'Flexbox और CSS Grid में से किसे कब चुनना चाहिए?',
          a: 'जब सिर्फ एक लाइन (रो या कॉलम) में कंटेंट सजाना हो जैसे नेवबार या बटन ग्रुप तो Flexbox लें; जब रो और कॉलम दोनों पर एक साथ नियंत्रण चाहिए (जैसे डैशबोर्ड या पेज ग्रिड) तो CSS Grid बेहतर है।',
        },
        {
          q: 'Flex चाइल्ड के अंदर लंबा टेक्स्ट कंटेनर से बाहर क्यों निकल जाता है और इसे कैसे रोकें?',
          a: 'Flex आइटम की डिफ़ॉल्ट `min-width: auto` होती है। चाइल्ड पर `min-width: 0` (`min-w-0`) लगाने से वह सिकुड़ सकता है और `truncate` सही से काम करता है।',
        },
      ],
    },
  },

  {
    keys: ['javascript', 'closures', 'event loop', 'promises', 'async', 'prototype', 'es modules', 'dom manipulation', 'fetch', 'typescript', 'type inference', 'narrowing', 'unions'],
    difficulty: 'Intermediate',
    readTimeMinutes: 9,
    codeLang: 'typescript',
    en: {
      intro:
        'JavaScript powers interactive client logic and server runtimes via single-threaded event-driven execution, closures, and async Promises—while TypeScript layers static structural type safety on top. Mastering closures, the Event Loop (Call Stack + Microtask Queue + Macrotask Queue), `async/await` error handling, and TypeScript discriminated unions eliminates entire classes of runtime `undefined` crashes before code ever ships.',
      howItWorks:
        'JS engines (V8/SpiderMonkey) execute synchronous frames on the Call Stack; async I/O (`fetch`, timers) delegates to host APIs, queuing resolved Promise callbacks into the high-priority Microtask Queue (drained completely before the next `setTimeout` or paint frame). TypeScript compiles down to clean JavaScript at build time after checking types structurally via inference, `strictNullChecks`, and narrowing.',
      steps: [
        'Enable `"strict": true` (plus `noUncheckedIndexedAccess`) in `tsconfig.json` from day one so `null`/`undefined` bugs are caught at compile time.',
        'Model async UI/API states cleanly using TypeScript discriminated unions (`{ status: "loading" } | { status: "success"; data: T } | { status: "error"; error: string }`) instead of messy boolean flags.',
        'Use `Promise.all` for parallel independent fetches and `Promise.allSettled` when one failure must not discard sibling results.',
        'Pass an `AbortController` signal into `fetch` calls when users change routes or type rapidly in search inputs to avoid stale race-condition overwrites.',
        'Understand lexical closures carefully so hooks, debouncers, and middleware never accidentally capture stale state.',
      ],
      codeTitle: 'Type-Safe Async Fetch with AbortController & Discriminated Union',
      code: `type FetchState<T> =
  | { status: 'loading' }
  | { status: 'ok'; data: T }
  | { status: 'error'; message: string };

async function loadTopicSafely<T>(url: string, signal?: AbortSignal): Promise<FetchState<T>> {
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    const data = (await res.json()) as T;
    return { status: 'ok', data };
  } catch (err) {
    if ((err as Error).name === 'AbortError') return { status: 'loading' };
    return { status: 'error', message: err instanceof Error ? err.message : 'Network error' };
  }
}`,
      codeExplanation:
        'Combines TypeScript generics + discriminated unions with `AbortSignal` cancellation so stale network responses cannot corrupt current UI state.',
      useCases: [
        'Preventing search-as-you-type race conditions using debounced closures and `AbortController`.',
        'Typing API contracts end-to-end across React frontends and Node/Express backends.',
        'Writing clean Event Loop friendly batch processors without blocking the UI thread.',
        'Building reliable utility wrappers (`retry`, `debounce`, `memoize`) using closures + generics.',
      ],
      pitfalls: [
        'Sprinkling `any` to silence TypeScript errors, losing type safety across consumers.',
        'Awaiting sequential loops (`for ... of` awaiting each API call one by one) instead of `Promise.all`.',
        'Forgetting that `fetch()` only rejects on network drop—not on HTTP 404 or 500 (`if (!res.ok)` is mandatory).',
        'Mutating shared arrays/objects inside state updates instead of creating shallow copies or immutable transforms.',
      ],
      cheatsheet: [
        { commandOrConcept: 'Microtask vs Macrotask', meaningEn: 'Promises/queueMicrotask run before next setTimeout/paint', meaningHi: 'Promises हमेशा अगली setTimeout या रेंडर फ्रेम से पहले चलते हैं' },
        { commandOrConcept: 'Closure', meaningEn: 'Function retaining access to outer lexical variables after return', meaningHi: 'ऐसा फ़ंक्शन जो बाहर का फ़ंक्शन खत्म होने के बाद भी उसके वेरिएबल्स याद रखता है' },
        { commandOrConcept: 'typeof / in / Discriminant', meaningEn: 'Runtime type guards TypeScript trusts to narrow union types', meaningHi: 'रनटाइम चेक जिनसे TypeScript अपने आप सही टाइप पहचान लेता है' },
        { commandOrConcept: 'Promise.allSettled()', meaningEn: 'Waits for all promises regardless of individual rejection', meaningHi: 'एक रिक्वेस्ट फेल होने पर भी बाकी सभी का परिणाम लाता है' },
      ],
      miniChallenge:
        'Write a reusable typed `debounce<T extends (...args: any[]) => void>(fn: T, delayMs: number)` function using closures and `ReturnType<typeof setTimeout>`, then test it on a search handler.',
      interviewQa: [
        {
          q: 'Explain what prints first: `console.log(1)`, `setTimeout(..., 0)`, `Promise.resolve().then(...)`, `console.log(2)`?',
          a: '`1`, `2`, then Promise microtask, then `setTimeout` macrotask—because the Call Stack drains synchronous code first, then the entire Microtask Queue runs before the next Macrotask.',
        },
        {
          q: 'Why choose a `type` discriminated union over 3 optional boolean flags (`isLoading`, `isError`, `data`)?',
          a: 'Independent booleans allow impossible states (`isLoading: true` AND `isError: true`). A discriminated union makes invalid combinations unrepresentable at compile time.',
        },
      ],
    },
    hi: {
      intro:
        'JavaScript ब्राउज़र की इंटरैक्टिविटी और Node.js सर्वर दोनों की रीढ़ है जो Single-threaded Event Loop, Closures और Promises पर चलती है—वहीं TypeScript इसके ऊपर स्टैटिक टाइप सेफ्टी जोड़कर रनटाइम पर आने वाले `undefined` क्रैश को बिल्ड टाइम पर ही पकड़ लेता है।',
      howItWorks:
        'JS इंजन (जैसे V8) सिंक्रोनस कोड को Call Stack पर चलाता है। नेटवर्क (`fetch`) या टाइमर जैसे काम होस्ट API के पास जाते हैं, और पूरा होने पर Promise कॉलबैक हाई-प्रायोरिटी Microtask Queue में लगते हैं—जो अगले `setTimeout` से पहले पूरी तरह खाली होते हैं। TypeScript टाइप चेक करने के बाद साफ JS में कम्पाइल हो जाता है।',
      steps: [
        'हर नए प्रोजेक्ट में `tsconfig.json` के अंदर `"strict": true` ज़रूर ऑन रखें ताकि `null`/`undefined` की गलतियाँ तुरंत पकड़ में आएँ।',
        'UI लोडिंग और एरर स्टेट को तीन अलग बूलियन फ्लैग्स की जगह TypeScript Discriminated Union से मॉडल करें।',
        'अलग-अलग API कॉल्स को एक के बाद एक `await` करने की बजाय `Promise.all()` से समानांतर (parallel) चलाएँ।',
        'सर्च बॉक्स या पेज बदलने पर पुरानी API रिक्वेस्ट रद्द करने के लिए `AbortController` पास करें।',
        'Closures और Lexical Scope की समझ से `debounce`, `memoize` और हुक्स बग-मुक्त बनाएँ।',
      ],
      codeTitle: 'AbortController और TypeScript Discriminated Union के साथ सेफ API Fetch',
      codeExplanation:
        'यह फंक्शन `AbortSignal` और जेनेरिक टाइप्स को मिलाकर सुनिश्चित करता है कि पुरानी नेटवर्क रिक्वेस्ट नए स्क्रीन डेटा को ओवरराइट न करे।',
      useCases: [
        'सर्च बार में तेज़ टाइपिंग के दौरान रेस-कंडीशन (race condition) से बचने के लिए।',
        'फ्रंटएंड और बैकएंड के बीच API डेटा मॉडल्स को 100% टाइप-सेफ रखना।',
        '`Promise.allSettled()` से डैशबोर्ड में कई API कॉल्स एक साथ सुरक्षित लोड करना।',
        'Closures का उपयोग कर कस्टम हुक्स, रेट-लिमिटर और कैश हेल्पर लिखना।',
      ],
      pitfalls: [
        'जल्दबाज़ी में `any` टाइप लगाकर TypeScript की सुरक्षा खत्म कर देना।',
        'यह भूल जाना कि `fetch()` 404 या 500 एरर पर खुद reject नहीं होता—`if (!res.ok)` चेक करना अनिवार्य है।',
        'लूप में हर बार `await` करके ऐप को अनावश्यक धीमा कर देना।',
        'सीधे ऑब्जेक्ट या एरे को म्यूटेट करना जिससे React स्टेट अपडेट न हो।',
      ],
      miniChallenge:
        'Closure और `setTimeout` का उपयोग करके एक टाइप-सेफ `debounce` फ़ंक्शन लिखें और किसी सर्च इनपुट पर आज़माएँ।',
      interviewQa: [
        {
          q: 'Event Loop में Promise पहले चलता है या `setTimeout(..., 0)` और क्यों?',
          a: 'हमेशा Promise का `.then()` पहले चलता है क्योंकि वह Microtask Queue में जाता है, जिसे Event Loop हर टर्न में Macrotask Queue (`setTimeout`) से पहले पूरा खाली करता है।',
        },
        {
          q: '`isLoading` और `isError` अलग-अलग बूलियन रखने की बजाय Discriminated Union बेहतर क्यों है?',
          a: 'अलग बूलियन्स में गलती से `loading: true` और `error: true` एक साथ आ सकते हैं; Discriminated Union कंपाइल टाइम पर ऐसी असंभव स्टेट्स को रोकता है।',
        },
      ],
    },
  },

  {
    keys: ['react', 'jsx', 'reconciliation', 'hooks', 'next', 'vue', 'angular', 'svelte', 'state', 'router', 'redux', 'zustand'],
    difficulty: 'Intermediate',
    readTimeMinutes: 8,
    codeLang: 'tsx',
    en: {
      intro:
        'Modern component frameworks (React, Next.js, Vue, Angular) turn UI development into declarative state machines: UI = f(state). Instead of manually patching DOM nodes on every click, you compose isolated components whose state transitions automatically trigger efficient Virtual DOM diffing (Reconciliation) or fine-grained Signals updates.',
      howItWorks:
        'In React, changing state via `useState`/`useReducer` schedules a render pass that builds a lightweight element tree, compares keys (`key={item.id}`) with the previous Fiber tree to compute minimal real DOM mutations, and commits updates cleanly—while Next.js App Router lets Server Components stream HTML directly from the backend with zero client bundle overhead for static content.',
      steps: [
        'Keep state minimal and derive computed values during render (`const filtered = items.filter(...)`)—never copy props or filter results into redundant `useState` + `useEffect`.',
        'Provide stable unique database IDs (`key={user.id}`) on dynamic lists; avoid array indexes when items reorder, insert, or delete.',
        'Co-locate state as close to the leaf component as needed, lifting up only when siblings must share it, or storing filters/tabs in the URL query string.',
        'Reserve `useEffect` strictly for synchronizing with external systems (WebSockets, timers, `document` listeners) and always return a cleanup function.',
        'Split heavy pages or admin routes via `React.lazy()` + `<Suspense>` to keep initial bundle load lightning fast.',
      ],
      codeTitle: 'Clean React Derived State, Abort-Safe Effect & Stable Keys',
      code: `import { useMemo, useState } from 'react';

interface Topic { id: string; title: string; done: boolean; }

export function TopicChecklist({ topics }: { topics: Topic[] }) {
  const [query, setQuery] = useState('');

  // Derive during render instead of syncing into extra useState + useEffect
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? topics.filter((t) => t.title.toLowerCase().includes(q)) : topics;
  }, [topics, query]);

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter..." />
      <ul>
        {visible.map((t) => (
          <li key={t.id}>{t.done ? '✓' : '○'} {t.title}</li>
        ))}
      </ul>
    </div>
  );
}`,
      codeExplanation:
        'Eliminates unnecessary `useEffect` cascades by computing filtered lists directly via `useMemo` and keying every `<li>` with stable `t.id`.',
      useCases: [
        'Building rich multi-route web apps, SaaS dashboards, and interactive editors.',
        'Syncing table filters, pagination, and search state in shareable URL search params.',
        'Using Next.js Server Components for SEO-critical pages and fast initial First Contentful Paint.',
        'Sharing clean state across components with Context, Zustand, or TanStack Query server caching.',
      ],
      pitfalls: [
        'Using `useEffect` to sync derived values (`setFullName(first + last)`), doubling renders unnecessarily.',
        'Passing unstable array indices as `key` in sorted/editable lists, corrupting input state.',
        'Fetching data inside effects without cleanup/cancellation when route parameters change rapidly.',
        'Overusing `React.memo` and `useCallback` prematurely everywhere instead of fixing state placement.',
      ],
      cheatsheet: [
        { commandOrConcept: 'Derived State', meaningEn: 'Compute totals/filters during render; no extra useState needed', meaningHi: 'फ़िल्टर या टोटल रेंडर के दौरान सीधे निकालें—एक्स्ट्रा स्टेट न बनाएँ' },
        { commandOrConcept: 'Stable key={id}', meaningEn: 'Identifies list items across renders so DOM state stays synced', meaningHi: 'लिस्ट के हर आइटम की पक्की पहचान ताकि DOM सही से अपडेट हो' },
        { commandOrConcept: 'URL as Source of Truth', meaningEn: 'Store active tab/search/page in URL params via router', meaningHi: 'फ़िल्टर/पेज को URL में रखें ताकि लिंक शेयर करने पर वही व्यू खुले' },
        { commandOrConcept: 'Code Splitting (lazy)', meaningEn: 'Defers downloading rare routes (e.g. /admin) until visited', meaningHi: 'बड़े पेज (जैसे /admin) को तभी डाउनलोड करना जब यूज़र वहाँ जाए' },
      ],
      miniChallenge:
        'Refactor a component that uses `useEffect` + `setFiltered` on every keystroke so it computes `filtered` inline with `useMemo` and syncs the search text with URL query parameters.',
      interviewQa: [
        {
          q: 'Why can using array index as `key` cause subtle UI bugs?',
          a: 'When an item is inserted or removed at index 0, every subsequent index shifts, making React reuse the wrong child component state (e.g., input text/checkboxes) for the wrong data item.',
        },
        {
          q: 'What makes Server Components (RSC) different from traditional SSR?',
          a: 'Traditional SSR still ships all component JavaScript to the browser for hydration. Server Components execute exclusively on the server and stream rendered UI without adding component JS to the client bundle.',
        },
      ],
    },
    hi: {
      intro:
        'React, Next.js, Vue और Angular जैसे आधुनिक फ्रेमवर्क्स UI बनाना बेहद आसान कर देते हैं: यहाँ स्क्रीन स्टेट का फ़ंक्शन होती है (`UI = f(state)`)। आपको हर क्लिक पर मैन्युअल DOM नहीं बदलना पड़ता—स्टेट बदलते ही फ्रेमवर्क का Reconciliation इंजन (या Signals) खुद सिर्फ ज़रूरी हिस्से को तेज़ी से अपडेट करता है।',
      howItWorks:
        'जब आप `useState` से डेटा बदलते हैं, React एक नया वर्चुअल ट्री बनाता है, पुराने ट्री से `key` के ज़रिए तुलना (Diffing) करता है, और कम से कम असली DOM बदलाव लागू करता है। वहीं Next.js Server Components भारी डेटा-फेचिंग कोड को सर्वर पर ही रखकर क्लाइंट बंडल को हल्का रखते हैं।',
      steps: [
        'स्टेट हमेशा कम से कम रखें: अगर कोई लिस्ट फ़िल्टर या गिनती मौजूदा स्टेट से निकल सकती है, तो उसके लिए नया `useState` + `useEffect` कभी न बनाएँ।',
        'डायनामिक `.map()` लिस्ट में हमेशा डेटाबेस की यूनिक `id` को `key={item.id}` दें—लिस्ट एडिट या सॉर्ट होने पर `index` का इस्तेमाल न करें।',
        'स्टेट को उसी कंपोनेंट के पास रखें जहाँ उसकी ज़रूरत है; फ़िल्टर और टैब्स को URL क्वेरी (`?tab=...`) में सिंक करना सबसे अच्छा पैटर्न है।',
        '`useEffect` का उपयोग सिर्फ बाहरी सिस्टम (टाइमर, WebSocket, DOM इवेंट) के लिए करें और हमेशा क्लीनअप रिटर्न करें।',
        'एडमिन पैनल जैसे भारी रूट्स को `React.lazy()` और `<Suspense>` से लोड करें।',
      ],
      codeTitle: 'बिना अतिरिक्त useEffect के Derived State और स्टेबल Keys का सही तरीका',
      codeExplanation:
        'यहाँ फ़िल्टर की गई लिस्ट को सीधे `useMemo` से निकाला गया है और हर एलिमेंट को पक्की `t.id` की दी गई है।',
      useCases: [
        'इंटरैक्टिव वेब डैशबोर्ड, ई-कॉमर्स और SaaS ऐप्स बनाना।',
        'URL क्वेरी के साथ शेयर किए जा सकने वाले सर्च फ़िल्टर और पेजिनेशन बनाना।',
        'Next.js Server Components से SEO-फ्रेंडली और तेज़ खुलने वाले पेज तैयार करना।',
        'Context या Zustand / TanStack Query से पूरे ऐप में सर्वर डेटा सिंक रखना।',
      ],
      pitfalls: [
        'हर छोटे कैलकुलेशन के लिए `useEffect` में `setState` चलाना जिससे पेज दो बार रेंडर हो।',
        'बदलने वाली लिस्ट में `key={index}` लगाने से गलत आइटम में पुराना टेक्स्ट या चेकबॉक्स चिपका रहना।',
        'नेटवर्क रिक्वेस्ट वाले `useEffect` में `AbortController` क्लीनअप न लिखना।',
        'असली स्टेट डिजाइन सुधारे बिना हर फ़ंक्शन पर बिना सोचे `useCallback` लगाना।',
      ],
      miniChallenge:
        'एक ऐसे सर्च कंपोनेंट को सुधारें जो `useEffect` में फ़िल्टर्ड डेटा सेव कर रहा हो—उसे हटाकर सीधे रेंडर में `useMemo` से गणना करें और सर्च टेक्स्ट को URL में सेव करें।',
      interviewQa: [
        {
          q: 'लिस्ट में `key={index}` इस्तेमाल करने से क्या बग आ सकता है?',
          a: 'अगर लिस्ट के शुरुआत में नया आइटम जोड़ा जाए तो बाकी सभी के इंडेक्स खिसक जाते हैं, जिससे React गलत डेटा आइटम पर पुराने कंपोनेंट की इनपुट स्टेट चिपका देता है।',
        },
        {
          q: 'Next.js Server Components (RSC) पुराने SSR से कैसे अलग हैं?',
          a: 'सामान्य SSR में भी पूरा कंपोनेंट जावास्क्रिप्ट ब्राउज़र में हाइड्रेशन के लिए डाउनलोड होता है, जबकि Server Components केवल सर्वर पर चलते हैं और उनका JS कोड ब्राउज़र बंडल में बिल्कुल नहीं जाता।',
        },
      ],
    },
  },
];
