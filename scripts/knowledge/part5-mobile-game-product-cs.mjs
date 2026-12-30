export const MOBILE_GAME_PRODUCT_CS_SPECS = [
  {
    keys: ['dsa', 'leetcode', 'big-o', 'hash map', 'binary search', 'tree', 'graph', 'dynamic programming', 'greedy', 'backtracking', 'computer science', 'patterns'],
    difficulty: 'Intermediate',
    readTimeMinutes: 8,
    codeLang: 'ts',
    en: {
      intro:
        'Data Structures & Algorithms (DSA) teach you how to pick the exact memory layout and search pattern for every bottleneck: Hash Maps give O(1) lookups, Sliding Window & Two Pointers turn O(N^2) subarrays into linear O(N) scans, Binary Search shrinks sorted search spaces in O(log N) (including Binary Search on Answer), Trees/Graphs power routing & dependency resolution via BFS/DFS, and Dynamic Programming memoizes overlapping subproblems cleanly.',
      howItWorks:
        'Instead of brute-force nested loops, algorithmic pattern recognition exploits invariants: sortedness eliminates half the elements per step, monotonic stacks retain only relevant boundaries, and Hash Sets trade O(N) space for O(1) membership checks—letting software handle millions of items cleanly within tight latency SLAs.',
      steps: [
        'Analyze input constraints first (`N <= 10^5` requires O(N) or O(N log N); `N <= 10^3` accepts O(N^2)).',
        'Identify the core pattern before coding: Two Pointers, Sliding Window, Hash Map Frequency, Binary Search, BFS/DFS, Heap, or 1D/2D DP.',
        'Always trace small base cases (`[]`, `[x]`, duplicates, negative numbers) on paper before writing loops.',
        'Write clean helper functions cleanly separating state transition from termination checks.',
        'Practice 2–3 problems per pattern deeply (spaced repetition) rather than rushing 400 random solutions.',
      ],
      codeTitle: 'O(N) Sliding Window + O(log N) Binary Search Template',
      code: `// Longest Substring Without Repeating Characters — O(N) time, O(min(N, charset)) space
export function lengthOfLongestUniqueSubstring(s: string): number {
  const lastSeen = new Map<string, number>();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (lastSeen.has(ch) && lastSeen.get(ch)! >= left) {
      left = lastSeen.get(ch)! + 1;
    }
    lastSeen.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      codeExplanation:
        'Tracks each character’s latest index in a Hash Map so `left` jumps forward monotonically in a single O(N) pass.',
      useCases: [
        'Speeding up backend deduplication, rate tracking, and interval scheduling.',
        'Resolving DAG build-order dependencies and shortest paths via Topological Sort / BFS.',
        'Acing technical coding interviews with clean complexity proofs.',
        'Designing autocomplete tries and top-K priority heap streams.',
      ],
      pitfalls: [
        'Using `arr.includes()` or `arr.shift()` inside a loop—accidentally degrading an O(N) solution to O(N^2).',
        'Off-by-one infinite loops in Binary Search (`mid = left + ((right - left) >> 1)` prevents integer overflow).',
        'Forgetting visited sets in Graph DFS/BFS, causing infinite cycles.',
        'Memorizing specific LeetCode solutions instead of mastering the 12 core templates.',
      ],
      cheatsheet: [
        { commandOrConcept: 'HashMap / Set', meaningEn: 'O(1) avg lookup/insert for frequency, two-sum & dedup', meaningHi: 'O(1) समय में सर्च, काउंटिंग और डुप्लीकेट जांच' },
        { commandOrConcept: 'Sliding Window', meaningEn: 'Contiguous subarray/substring problems in single O(N) pass', meaningHi: 'लगातार हिस्से (subarray) के सवाल एक ही लूप O(N) में हल करना' },
        { commandOrConcept: 'BFS vs DFS', meaningEn: 'Queue level/shortest-unweighted-path vs Recursion/Tree traversals', meaningHi: 'सबसे छोटा रास्ता (Queue से BFS) vs गहराई/ट्री सर्च (DFS)' },
        { commandOrConcept: 'DP = Memoized DAG', meaningEn: 'Define state, base case & transition for overlapping subproblems', meaningHi: 'बार-बार आने वाले उप-सवालों का परिणाम सेव कर तेज़ी से हल निकालना' },
      ],
      miniChallenge:
        'Solve Binary Search on Answer (e.g. Koko Eating Bananas / Ship Packages Within D Days) using monotonic `canFinish(mid)` validation without looking up the answer.',
      interviewQa: [
        {
          q: 'How can you recognize when a problem fits Sliding Window vs Dynamic Programming?',
          a: 'Sliding Window works when adding an element monotonically worsens or improves a contiguous range (`positive` sums, unique chars) so `left` never moves backward. DP applies when choices branch across non-monotonic/negative decisions with overlapping subproblems.',
        },
        {
          q: 'What is amortized O(1) vs worst-case O(N) in Dynamic Arrays / Hash Maps?',
          a: 'Appending to a dynamic array normally takes O(1) and occasionally O(N) when doubling capacity—averaging O(1) per push. Hash tables are O(1) average, degrading to O(N) only under extreme hash collisions.',
        },
      ],
    },
    hi: {
      intro:
        'Data Structures & Algorithms (DSA) आपको हर समस्या के लिए सबसे तेज़ मेमोरी और सर्च पैटर्न चुनना सिखाता है: Hash Maps से O(1) लुकअप मिलता है, Sliding Window व Two Pointers O(N^2) सवालों को O(N) में लाते हैं, Binary Search सॉर्टेड डेटा में O(log N) खोज करता है, BFS/DFS ग्राफ व ट्री संभालते हैं, और Dynamic Programming दोहराव वाले काम बचाता है।',
      howItWorks:
        'अंधाधुंध नेस्टेड लूप चलाने के बजाय एल्गोरिद्मिक पैटर्न डेटा की खासियत का फायदा उठाते हैं: सॉर्टेड क्रम हर स्टेप पर आधा डेटा काट देता है, और Hash Set थोड़ी मेमोरी लेकर O(1) सर्च दे देता है—जिससे लाखों रिकॉर्ड्स पर भी सिस्टम मिलीसेकंड में चलता है।',
      steps: [
        'कोड लिखने से पहले Constraints (`N`) देखें: `N <= 10^5` का मतलब O(N log N) या O(N) सोचना अनिवार्य है।',
        'सही पैटर्न पहचानें: Two Pointers, Sliding Window, Hash Map, Binary Search, BFS/DFS, Heap या DP।',
        'हमेशा खाली एरे `[]`, 1 एलिमेंट और डुप्लीकेट जैसे एज-केस पहले कागज़ पर ट्रेस करें।',
        'रिकर्सिव सवालों में पहले Base Case और स्टेट ट्रांजिशन साफ लिखें।',
        '400 रैंडम सवाल रटने की बजाय हर मुख्य पैटर्न के 3–4 बेहतरीन सवाल गहराई से समझें।',
      ],
      codeTitle: 'O(N) Sliding Window और HashMap एल्गोरिद्म टेम्पलेट',
      codeExplanation:
        'यहाँ हर अक्षर की आखिरी पोजीशन Map में सहेजी गई है ताकि `left` पॉइंटर कभी पीछे न जाए और पूरा सॉल्यूशन एक ही O(N) लूप में पूरा हो।',
      useCases: [
        'बैकएंड में डि-डुप्लीकेशन, रेट-ट्रैकिंग और इंटरवल शेड्यूलिंग तेज़ करना।',
        'Topological Sort / BFS से बिल्ड डिपेंडेंसी और शॉर्टेस्ट पाथ निकालना।',
        'टेक इंटरव्यू में समय (Time) और मेमोरी (Space) कॉम्प्लेक्सिटी साबित करना।',
        'Autocomplete (Trie) और Top-K रैंकिंग (Heap) बनाना।',
      ],
      pitfalls: [
        'लूप के अंदर `.includes()` या `arr.shift()` चलाकर O(N) कोड को अनजाने में O(N^2) बना देना।',
        'Binary Search में `left <= right` या `mid` अपडेट करने में अनंत लूप (infinite loop) फँसना।',
        'Graph BFS/DFS में `visited` सेट भूलने से साइकिल में अटक जाना।',
        'पैटर्न समझने की बजाय कोड रटना।',
      ],
      miniChallenge:
        'बिना सॉल्यूशन देखे "Binary Search on Answer" (जैसे `canShipWithinDays(capacity)`) वाला एक मोनोटोनिक फंक्शन खुद से लिखें।',
      interviewQa: [
        {
          q: 'कैसे पहचानें कि सवाल Sliding Window से होगा या Dynamic Programming से?',
          a: 'अगर लगातार सब-एरे (contiguous range) में जोड़ने/हटाने का असर एक दिशा में (monotonic) चलता है जैसे पॉजिटिव नंबरों का योग या यूनिक अक्षर, तो Sliding Window; वरना चॉइस वाले ओवरलैपिंग सवालों में DP लगता है।',
        },
        {
          q: 'HashMap की सर्च कॉम्प्लेक्सिटी हमेशा O(1) क्यों नहीं होती?',
          a: 'औसत केस में O(1) होती है, लेकिन अगर बहुत सारी कीज़ एक ही बकेट पर टकराएँ (Hash Collision), तो वह बकेट सर्च होकर O(N) तक जा सकती है।',
        },
      ],
    },
  },

  {
    keys: ['android', 'kotlin', 'jetpack', 'ios', 'swift', 'swiftui', 'flutter', 'react native', 'expo', 'mobile', 'blockchain', 'solidity', 'evm', 'game', 'godot', 'unity', 'shader', 'netcode'],
    difficulty: 'Intermediate',
    readTimeMinutes: 8,
    codeLang: 'dart',
    en: {
      intro:
        'Cross-platform & Native Mobile (Android Jetpack Compose, iOS SwiftUI, Flutter, React Native), Web3 Smart Contracts (Solidity/EVM), and Game Engines (Godot/Unity) all center around reactive frame loops, asynchronous state, offline-first persistence, and deterministic security/performance budgets. Keeping 60–120fps smooth frames or immutable smart-contract invariants starts with strict separation of UI, state, and side effects.',
      howItWorks:
        'Declarative mobile UIs (Compose, SwiftUI, Flutter) rebuild widget trees cleanly at 60/120Hz whenever observable state shifts, offloading network & disk SQL/Prefs I/O onto background coroutines/isolates. In Web3 EVM or multiplayer game servers, deterministic validation happens at the authoritative boundary (Smart Contract checks-effects-interactions or server authoritative physics ticks).',
      steps: [
        'Keep heavy parsing, image decoding, and network requests off the UI main thread to guarantee silky 60fps animations.',
        'Structure apps with explicit unidirectional state + clean offline caching (Room/SQLite/SwiftData/AsyncStorage).',
        'Handle platform lifecycle cleanly: permissions prompts, deep links, keyboard insets, and background pause/resume.',
        'In Solidity smart contracts: strictly follow Checks-Effects-Interactions + `ReentrancyGuard` + extensive Foundry tests before any testnet deploy.',
        'In Game Dev: keep fixed physics timestep (`_physics_process` / `FixedUpdate`), ship small playable loops early, and profile draw calls.',
      ],
      codeTitle: 'Declarative Flutter State Widget + Clean Lifecycle Pattern',
      code: `import 'package:flutter/material.dart';

class LessonCheckTile extends StatefulWidget {
  final String title;
  const LessonCheckTile({super.key, required this.title});
  @override
  State<LessonCheckTile> createState() => _LessonCheckTileState();
}

class _LessonCheckTileState extends State<LessonCheckTile> {
  bool done = false;
  @override
  Widget build(BuildContext context) {
    return CheckboxListTile(
      title: Text(widget.title),
      value: done,
      onChanged: (v) => setState(() => done = v ?? false),
    );
  }
}`,
      codeExplanation:
        'Demonstrates immutable widget configuration paired with local reactive state re-rendering only the targeted tile cleanly.',
      useCases: [
        'Shipping single-codebase Android & iOS apps smoothly with Flutter or React Native / Expo.',
        'Building native Jetpack Compose Android apps with Kotlin Coroutines & Hilt.',
        'Developing indie 2D/3D cross-platform games in Godot 4 (GDScript/C#) or Unity.',
        'Auditing Solidity DeFi/token contracts on local testnets against reentrancy & integer edge cases.',
      ],
      pitfalls: [
        'Running heavy synchronous work on the mobile UI thread, causing dropped frames (jank) and ANR dialogs.',
        'Ignoring safe areas, notches, or dynamic font scaling across Android & iOS screen sizes.',
        'In Solidity: transferring ETH before updating user balance state (classic Reentrancy exploit!).',
        'Building a giant open-world MMO as your first game instead of finishing 2 small complete arcade loops.',
      ],
      cheatsheet: [
        { commandOrConcept: '60fps Frame Budget', meaningEn: 'Each UI/game frame must render in <= 16.6ms (<= 8.3ms at 120Hz)', meaningHi: 'स्मूद ऐप/गेम के लिए हर फ्रेम 16.6 मिलीसेकंड से कम में बनना चाहिए' },
        { commandOrConcept: 'Unidirectional Flow', meaningEn: 'Events update immutable state -> UI renders cleanly from state', meaningHi: 'इवेंट स्टेट बदले और UI हमेशा उसी स्टेट से रेंडर हो' },
        { commandOrConcept: 'Checks-Effects-Interact', meaningEn: 'Validate -> update contract state -> external call (prevents reentrancy)', meaningHi: 'स्मार्ट कॉन्ट्रैक्ट में पहले बैलेंस अपडेट करें, बाद में पैसे भेजें' },
        { commandOrConcept: 'Fixed Timestep', meaningEn: 'Runs game physics at deterministic dt independent of monitor Hz', meaningHi: 'मॉनिटर की FPS से अलग गेम फिजिक्स को स्थिर गति पर चलाना' },
      ],
      miniChallenge:
        'Build a 2-screen offline-friendly Checklist mobile screen (List + Detail/Add) in Flutter/Compose/React Native—or implement a minimal Godot/Solidity unit test suite.',
      interviewQa: [
        {
          q: 'How do Flutter, React Native, and Native (Compose/SwiftUI) differ in rendering architecture?',
          a: 'Compose & SwiftUI render native OS views; React Native bridges/fabric-syncs JS logic onto native OS views (JSI/New Architecture); Flutter draws every pixel directly onto the GPU via its own Impeller/Skia graphics engine for identical UI across OS versions.',
        },
        {
          q: 'What causes a Reentrancy vulnerability in Solidity and what fixes it cleanly?',
          a: 'Sending ETH via `.call{value: ...}` invokes the recipient fallback function BEFORE updating balances, letting an attacker recursively drain funds. Fix it by Checks-Effects-Interactions (updating balance first) plus OpenZeppelin `nonReentrant`.',
        },
      ],
    },
    hi: {
      intro:
        'मोबाइल डेवलपमेंट (Android Jetpack Compose, iOS SwiftUI, Flutter, React Native), Web3 Blockchain (Solidity/EVM) और गेम डेवलपमेंट (Godot/Unity) तीनों में रिएक्टिव फ्रेम लूप, ऑफलाइन-फर्स्ट डेटा और परफॉर्मेंस बजट मुख्य स्तंभ हैं। स्मूद 60–120fps अनुभव और सुरक्षित कॉन्ट्रैक्ट हमेशा UI, स्टेट और साइड-इफेक्ट्स को अलग रखने से बनते हैं।',
      howItWorks:
        'आधुनिक मोबाइल UI फ्रेमवर्क स्टेट बदलते ही तेज़ी से विजेट ट्री री-बिल्ड करते हैं, जबकि नेटवर्क और लोकल SQLite/Prefs काम बैकग्राउंड थ्रेड (Coroutines/Isolates) पर चलते हैं। वहीं गेम सर्वर्स और स्मार्ट कॉन्ट्रैक्ट्स में हर सेंसिटिव जांच सर्वर या ब्लॉकचेन बाउंड्री पर लॉक रहती है।',
      steps: [
        'नेटवर्क कॉल्स, JSON पार्सिंग और इमेज डिकोडिंग हमेशा बैकग्राउंड थ्रेड पर चलाएँ ताकि UI अटकना (Jank/ANR) न हो।',
        'ऐप्स में साफ Unidirectional स्टेट और ऑफलाइन कैशिंग (Room / SQLite / SwiftData / AsyncStorage) रखें।',
        'नॉच/सेफ एरिया, बैक बटन, परमिशन और कीबोर्ड के व्यवहार को असली डिवाइस साइज़ पर टेस्ट करें।',
        'Solidity में हमेशा Checks-Effects-Interactions और `ReentrancyGuard` के साथ Foundry/Hardhat टेस्ट चलाएँ।',
        'गेम डेव में शुरुआत में बड़ा MMO सोचने की बजाय छोटे-छोटे 2 पूरे गेम लूप्स शिप करें।',
      ],
      codeTitle: 'Declarative Flutter स्टेटफुल विजेट पैटर्न',
      codeExplanation:
        'यह उदाहरण दिखाता है कि कैसे इम्यूटेबल कॉन्फ़िग और लोकल `setState` से बिना पूरा पेज रीलोड किए केवल एक रो अपडेट होती है।',
      useCases: [
        'Flutter या React Native से एक ही कोडबेस में Android और iOS ऐप लॉन्च करना।',
        'Kotlin और Jetpack Compose से तेज़ नेटिव Android ऐप्स तैयार करना।',
        'Godot 4 या Unity में 2D/3D क्रॉस-प्लेटफ़ॉर्म गेम्स और शेडर्स बनाना।',
        'Foundry टेस्टनेट पर सुरक्षित DeFi व टोकन स्मार्ट कॉन्ट्रैक्ट्स ऑडिट करना।',
      ],
      pitfalls: [
        'मेन UI थ्रेड पर भारी कैलकुलेशन चलाकर ऐप हैंग कर देना।',
        'iOS और छोटे Android स्क्रीन पर सेफ-एरिया व कीबोर्ड ओवरलैप अनदेखा करना।',
        'Solidity में बैलेंस घटाने से पहले टोकन/ETH ट्रांसफर करके Reentrancy हैक का शिकार होना।',
        'पहला गेम इतना बड़ा चुन लेना कि वह कभी पूरा ही न हो सके।',
      ],
      miniChallenge:
        'अपने पसंदीदा मोबाइल/गेम/Web3 स्टैक में एक छोटा 2-स्क्रीन ऑफलाइन चेकलिस्ट ऐप या टेस्ट-कवर्ड स्मार्ट कॉन्ट्रैक्ट बनाएँ।',
      interviewQa: [
        {
          q: 'Flutter, React Native और Native (Compose/SwiftUI) के रेंडरिंग इंजन में क्या अंतर है?',
          a: 'Compose/SwiftUI सीधे OS के नेटिव व्यूज़ इस्तेमाल करते हैं; React Native जावास्क्रिप्ट लॉजिक को नेटिव व्यूज़ से जोड़ता है; जबकि Flutter खुद के Impeller/Skia ग्राफिक्स इंजन से हर पिक्सल सीधे GPU पर ड्रॉ करता है।',
        },
        {
          q: 'Solidity में Reentrancy अटैक कैसे होता है और इससे कैसे बचें?',
          a: 'जब कॉन्ट्रैक्ट बैलेंस शून्य करने से पहले ही `.call` से पैसे भेजता है, तो अटैकर का कॉन्ट्रैक्ट बार-बार उसी फंक्शन को कॉल करके पूरा बैलेंस निकाल लेता है। इसे रोकने के लिए पहले स्टेट अपडेट करें और `nonReentrant` मॉडिफायर लगाएँ।',
        },
      ],
    },
  },

  {
    keys: ['ux', 'figma', 'product design', 'technical writer', 'product manager', 'engineering manager', 'devrel', 'beginner', 'code editor', 'mini sites', 'how web pages load'],
    difficulty: 'Beginner',
    readTimeMinutes: 7,
    codeLang: 'markdown',
    en: {
      intro:
        'Great software requires clarity beyond syntax: UX & Product Designers craft intuitive user flows, clear visual hierarchy, Figma Auto-Layout component libraries, and accessible typography; Technical Writers turn complex APIs into copy-pasteable Docs-as-Code & crisp OpenAPI guides; Product/Engineering Managers align outcomes over busywork; and Absolute Beginners succeed fastest by building tiny complete static/API projects daily instead of staying trapped in passive video playlists.',
      howItWorks:
        'Effective product & learning workflows close feedback loops early: validate user problems via quick prototypes or wireframes before engineering 6 weeks of code; ship readable docs alongside code changes inside Git; measure team impact via clear product metrics & small milestones; and apply the "learn 20%, build 80%" habit on real GitHub projects.',
      steps: [
        'Define the exact user problem, target audience, and 1 measurable success metric before jumping into visuals or tickets.',
        'In Figma/UI: standardize an 8px spacing scale, type hierarchy (H1/H2/body/caption), contrast >= 4.5:1, and reusable component variants.',
        'In Docs & PRs: put working copy-pasteable quickstarts first ("Hello World in 3 minutes"), explain edge cases, and keep examples tested.',
        'In Product & Engineering Management: run async clarity, short focused 1:1s, and explicit decision records (who owns what by when).',
        'For Beginners: install VS Code, learn terminal navigation (`cd`, `ls`, `git`), ship 2 small live pages on GitHub Pages in Week 1!',
      ],
      codeTitle: 'Crisp Product Requirement / Beginner Week-1 Action Checklist',
      code: `# Feature Brief & Docs-as-Code Spec Template
## 1. Problem Statement
- Who hits friction? New learners unsure what to build after learning HTML/CSS.
- Measurable Goal: Ship 1 deployed static page on GitHub Pages in 48 hours.

## 2. Acceptance Checklist
- [ ] Responsive on 375px mobile & 1280px desktop (zero horizontal scroll)
- [ ] High contrast text (>= 4.5:1) + semantic landmarks
- [ ] Working live URL + clean README with screenshots`,
      codeExplanation:
        'A lightweight 10-line template aligning designers, writers, PMs, managers, and beginners on concrete, shippable acceptance criteria.',
      useCases: [
        'Designing interactive Figma click-through prototypes tested with 5 real users before coding.',
        'Writing clean developer onboarding docs, API quickstarts, and release changelogs.',
        'Leading sprint planning, stakeholder tradeoffs, and career growth plans smoothly.',
        'Escaping "tutorial hell" as a beginner by launching 3 tiny deployed mini-apps.',
      ],
      pitfalls: [
        'Building complex features nobody asked for without talking to 3 real users first.',
        'Creating pretty low-contrast grey-on-white Figma designs that fail WCAG readability on real laptops.',
        'Writing 50-page abstract docs without a single working copy-paste command example.',
        'Watching 40 hours of beginner tutorials without typing code in your own editor and pushing to GitHub.',
      ],
      cheatsheet: [
        { commandOrConcept: 'WCAG Contrast 4.5:1', meaningEn: 'Minimum text-to-background ratio for effortless readability', meaningHi: 'टेक्स्ट को हर स्क्रीन पर साफ पढ़ने लायक रखने का न्यूनतम कंट्रास्ट अनुपात' },
        { commandOrConcept: 'Docs-as-Code', meaningEn: 'Keep Markdown/OpenAPI docs versioned in Git alongside source code', meaningHi: 'डॉक्यूमेंटेशन को कोड के साथ ही Git में रखकर PR से अपडेट रखना' },
        { commandOrConcept: '8px Spacing Grid', meaningEn: 'Use consistent multiples (4, 8, 12, 16, 24, 32px) across layouts', meaningHi: 'पूरी ऐप में 4/8/16/24px के तय अंतराल रखकर साफ डिज़ाइन बनाना' },
        { commandOrConcept: '20/80 Rule', meaningEn: 'Spend 20% time reading/watching concepts, 80% building & shipping', meaningHi: '20% समय सीखने और 80% समय खुद प्रोजेक्ट बनाने पर खर्च करना' },
      ],
      miniChallenge:
        'Take one messy screen, doc page, or beginner idea today: write a 5-bullet Problem/Acceptance spec, build or wireframe it cleanly in 45 minutes, and share the link for feedback.',
      interviewQa: [
        {
          q: 'How do you break "tutorial hell" when learning a brand-new stack from scratch?',
          a: 'Watch/read strictly enough to understand the core 20% primitives, close the tutorial, and build a tiny working project with 1 twist from scratch (e.g., a bookmark tracker or CLI tool), debugging docs/errors yourself and deploying it publicly.',
        },
        {
          q: 'What separates great technical documentation & UX microcopy from mediocre docs?',
          a: 'Putting the user’s goal first: a tested 3-minute Quickstart at the top, actionable error messages telling users how to fix failures (never "Something went wrong"), clean progressive disclosure, and high-contrast accessible UI.',
        },
      ],
    },
    hi: {
      intro:
        'अच्छा सॉफ्टवेयर सिर्फ कोड सिंटैक्स से नहीं, स्पष्ट सोच से बनता है: UX और Product डिज़ाइनर Figma में साफ विज़ुअल हायरार्की, Auto-Layout और एक्सेसिबल डिज़ाइन सिस्टम बनाते हैं; Technical Writers जटिल API को 3-मिनट के आसान Quickstart गाइड में बदलते हैं; PM व EM टीम को सही दिशा में एकजुट रखते हैं; और शुरुआती सीखने वाले (Beginners) ट्यूटोरियल देखते रहने की बजाय छोटे लाइव प्रोजेक्ट शिप करके सबसे तेज़ आगे बढ़ते हैं।',
      howItWorks:
        'सफल प्रोडक्ट और लर्निंग वर्कफ़्लो में फीडबैक लूप छोटा रखा जाता है: कोड लिखने से पहले 5 यूज़र्स के साथ प्रोटोटाइप जांचें, Docs को कोड के साथ ही Git में रखें, हर फीचर का एक मापने योग्य लक्ष्य तय करें, और "20% पढ़ना, 80% खुद बनाना" नियम अपनाएँ।',
      steps: [
        'कोई भी डिज़ाइन या कोड शुरू करने से पहले 3 लाइन में तय करें: यूज़र की असली समस्या क्या है और सफलता कैसे मापेंगे?',
        'Figma और UI में 8px स्पेसिंग स्केल, साफ हेडिंग साइज और न्यूनतम 4.5:1 टेक्स्ट कंट्रास्ट अपनाएँ।',
        'डॉक्यूमेंटेशन में सबसे ऊपर काम करने वाला कॉपी-पेस्ट उदाहरण (Quickstart) रखें और स्पष्ट एरर संदेश लिखें।',
        'Product/Team प्रबंधन में स्पष्ट निर्णय लिखकर रखें कि कौन, क्या और कब तक शिप करेगा।',
        'शुरुआती (Beginners) आज ही VS Code, बेसिक टर्मिनल (`cd`, `ls`, `git`) सेट करके 48 घंटे में 1 छोटी साइट लाइव करें।',
      ],
      codeTitle: 'प्रोडक्ट ब्रीफ व शुरुआती वीक-1 चेकलिस्ट टेम्पलेट',
      codeExplanation:
        'यह छोटा 10-लाइन का टेम्पलेट डिज़ाइनर, राइटर, मैनेजर और शुरुआती डेवलपर—सभी को स्पष्ट डिलिवरेबल लक्ष्य देता है।',
      useCases: [
        'कोडिंग शुरू करने से पहले Figma में इंटरैक्टिव प्रोटोटाइप बनाकर यूज़र्स से टेस्ट कराना।',
        'डेवलपर्स के लिए साफ API गाइड, README और रिलीज़ चेंजलॉग लिखना।',
        'स्प्रिंट प्लानिंग, प्रायोरिटी तय करने और टीम के साथ साफ तालमेल बिठाने में।',
        'ट्यूटोरियल लूप ("Tutorial Hell") तोड़कर 1 हफ्ते में खुद की लाइव वेबसाइट लॉन्च करने में।',
      ],
      pitfalls: [
        'असली यूज़र से बात किए बिना हफ्तों तक ऐसा फीचर बनाना जिसकी किसी को ज़रूरत न हो।',
        'कम कंट्रास्ट वाले हल्के ग्रे रंग इस्तेमाल करना जो सामान्य स्क्रीन पर पढ़े ही न जाएँ।',
        'बिना एक भी चलने वाले उदाहरण के 20 पेज की थ्योरी लिख देना।',
        'सिर्फ वीडियो देखते रहना और खुद एडिटर में एक लाइन कोड लिखकर रन न करना।',
      ],
      miniChallenge:
        'आज एक किसी भी छोटे आइडिया या स्क्रीन का 5-पॉइंट प्रॉब्लम ब्रीफ लिखें, उसे 45 मिनट में वायरफ्रेम या कोड में बदलें और दोस्तों से फीडबैक लें।',
      interviewQa: [
        {
          q: '"Tutorial Hell" (सिर्फ वीडियो देखते रहने की आदत) से बाहर कैसे निकलें?',
          a: 'किसी टॉपिक की केवल 20% बेसिक बातें सीखकर वीडियो बंद करें और तुरंत थोड़ा बदलाव करके एक छोटा असली प्रोजेक्ट (जैसे नोट्स ऐप या क्विज़) बिना देखे बनाएँ, एरर खुद डॉक्यूमेंटेशन से ठीक करें और GitHub Pages पर लाइव करें।',
        },
        {
          q: 'शानदार डॉक्यूमेंटेशन और औसत डॉक्यूमेंटेशन में सबसे बड़ा फर्क क्या होता है?',
          a: 'शानदार डॉक्यूमेंटेशन यूज़र का समय बचाती है—ऊपर 3-मिनट में चलने वाला टेस्टेड Quickstart उदाहरण होता है, स्पष्ट एरर संदेश में समाधान बताया जाता है, और अनावश्यक भारी शब्दों से बचा जाता है।',
        },
      ],
    },
  },
];
