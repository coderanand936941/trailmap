import { COURSES_AND_PACKS } from '../data/coursesData';
import type {
  CourseItem,
  Guide,
  GuideBilingualExtra,
  ProjectBilingualExtra,
  ProjectIdea,
  Roadmap,
  TopicDeepDive,
} from '../types/trailmap';
import { fetchTopicPack, getTopicOverrides } from './useKnowledgePack';

export type EbookCategory = 'omnibus' | 'frontend' | 'backend' | 'ai' | 'cloud' | 'languages' | 'courses';

export interface EbookCatalogEntry {
  id: string;
  kind: 'omnibus' | 'roadmap' | 'course';
  title: string;
  titleHi: string;
  subtitle: string;
  category: EbookCategory;
  coverTheme: 'navy' | 'coral' | 'emerald' | 'violet' | 'amber' | 'slate';
  badge: string;
  edition: string;
  roadmapSlugs: string[];
  courseSlug?: string;
  estimatedPages: number;
  estimatedChapters: number;
}

export interface AssembledChapter {
  index: number;
  id: string;
  partTitle: string;
  partTitleHi: string;
  title: string;
  titleHi: string;
  sourceTrack: string;
  startPage: number;
  pageSpan: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  readTimeMinutes: number;
  introEn: string;
  introHi: string;
  howItWorksEn: string;
  howItWorksHi: string;
  stepsEn: string[];
  stepsHi: string[];
  codeTitleEn?: string;
  codeTitleHi?: string;
  code?: string;
  codeLang?: string;
  codeExplanationEn?: string;
  codeExplanationHi?: string;
  useCasesEn: string[];
  useCasesHi: string[];
  pitfallsEn: string[];
  pitfallsHi: string[];
  cheatsheet: { commandOrConcept: string; meaningEn: string; meaningHi: string }[];
  challengeEn: string;
  challengeHi: string;
  qa: { qEn: string; qHi: string; aEn: string; aHi: string }[];
}

export interface AssembledEbook {
  meta: EbookCatalogEntry;
  totalPages: number;
  totalWords: number;
  parts: { title: string; titleHi: string; startChapterIdx: number; chapterCount: number }[];
  chapters: AssembledChapter[];
  builtAt: string;
}

export const OMNIBUS_VOLUMES: EbookCatalogEntry[] = [
  {
    id: 'vol-complete-compendium',
    kind: 'omnibus',
    title: 'The Complete Full-Stack, Cloud & AI Compendium',
    titleHi: 'सम्पूर्ण फुल-स्टैक, बैकएंड, क्लाउड एवं AI महाग्रंथ',
    subtitle: 'HTML, CSS, JavaScript, React, Frontend, Backend, Databases, System Design, DevOps & AI Engineering in One Desk Reference.',
    category: 'omnibus',
    coverTheme: 'navy',
    badge: 'Flagship Omnibus · ~370 Pages',
    edition: '2026 Master Edition · Vol. 0',
    roadmapSlugs: ['html', 'css', 'javascript', 'react', 'frontend', 'backend', 'system-design', 'devops', 'ai-engineer'],
    estimatedPages: 370,
    estimatedChapters: 159,
  },
  {
    id: 'vol-frontend-bible',
    kind: 'omnibus',
    title: 'Modern Web UI & Frontend Engineering Bible',
    titleHi: 'मॉडर्न HTML, CSS, JavaScript, React और फ्रंटएंड गाइड',
    subtitle: 'Deep mastery from Semantic HTML & Flexbox/Grid to TypeScript, React State, Next.js SSR, Accessibility & Core Web Vitals.',
    category: 'frontend',
    coverTheme: 'coral',
    badge: 'Omnibus Vol. I · ~330 Pages',
    edition: '2026 Studio Edition · Vol. I',
    roadmapSlugs: ['html', 'css', 'tailwind', 'javascript', 'typescript', 'react', 'nextjs', 'frontend', 'frontend-performance', 'ux-design'],
    estimatedPages: 332,
    estimatedChapters: 138,
  },
  {
    id: 'vol-backend-cloud-manual',
    kind: 'omnibus',
    title: 'Backend Architecture, APIs, SQL & DevOps Manual',
    titleHi: 'बैकएंड आर्किटेक्चर, SQL डेटाबेस, API एवं DevOps मैनुअल',
    subtitle: 'Server engineering, PostgreSQL indexing, Redis caching, JWT/OAuth security, Docker, Kubernetes & distributed system design.',
    category: 'backend',
    coverTheme: 'emerald',
    badge: 'Omnibus Vol. II · ~345 Pages',
    edition: '2026 Production Edition · Vol. II',
    roadmapSlugs: ['nodejs', 'python', 'sql', 'postgresql', 'rest-api', 'api-security', 'backend', 'fullstack', 'system-design', 'docker', 'kubernetes', 'devops'],
    estimatedPages: 346,
    estimatedChapters: 148,
  },
  {
    id: 'vol-ai-agents-guide',
    kind: 'omnibus',
    title: 'AI Engineering, LLMs, Prompting & Autonomous Agents',
    titleHi: 'AI इंजीनियरिंग, LLM, RAG और ऑटोनॉमस एजेंट्स हैंडबुक',
    subtitle: 'Transformers, Structured Outputs, RAG Vector Pipelines, Tool Calling, OpenAI Codex, Claude Code, Evaluation & AI Safety.',
    category: 'ai',
    coverTheme: 'violet',
    badge: 'Omnibus Vol. III · ~380 Pages',
    edition: '2026 Frontier Edition · Vol. III',
    roadmapSlugs: ['prompt-engineering', 'ai-engineer', 'ai-agents', 'codex', 'claude-code', 'inference-engineering', 'ai-red-teaming'],
    estimatedPages: 380,
    estimatedChapters: 170,
  },
];

function mapRoadmapCategory(rm: Roadmap): EbookCategory {
  const c = rm.category.toLowerCase();
  const s = rm.slug.toLowerCase();
  if (c.includes('ai') || s.includes('ai') || s.includes('codex') || s.includes('claude') || s.includes('prompt')) return 'ai';
  if (c.includes('frontend') || s.includes('html') || s.includes('css') || s.includes('react') || s.includes('vue') || s.includes('frontend') || s.includes('ux')) return 'frontend';
  if (c.includes('backend') || c.includes('database') || s.includes('backend') || s.includes('sql') || s.includes('api') || s.includes('system-design')) return 'backend';
  if (c.includes('cloud') || c.includes('devops') || c.includes('security') || s.includes('docker') || s.includes('kubernetes') || s.includes('linux')) return 'cloud';
  return 'languages';
}

function themeForCategory(cat: EbookCategory): EbookCatalogEntry['coverTheme'] {
  switch (cat) {
    case 'frontend': return 'coral';
    case 'backend': return 'emerald';
    case 'ai': return 'violet';
    case 'cloud': return 'amber';
    case 'courses': return 'navy';
    default: return 'slate';
  }
}

export function buildEbookCatalog(roadmaps: Roadmap[]): EbookCatalogEntry[] {
  const courseBooks: EbookCatalogEntry[] = COURSES_AND_PACKS.map((c: CourseItem) => {
    const lessons = c.chapters.reduce((a, ch) => a + ch.lessons.length, 0);
    return {
      id: `course-${c.slug}`,
      kind: 'course',
      title: `${c.title} — Course Textbook`,
      titleHi: `${c.title} (कोर्स टेक्स्टबुक)`,
      subtitle: c.description,
      category: 'courses',
      coverTheme: 'navy',
      badge: `Course Book · ${c.level}`,
      edition: '2026 Curriculum Edition',
      roadmapSlugs: c.slug === 'system-design-foundations'
        ? ['system-design', 'backend']
        : c.slug === 'sql-mastery'
        ? ['sql', 'postgresql']
        : ['fullstack', 'typescript'],
      courseSlug: c.slug,
      estimatedPages: Math.max(48, lessons * 8 + 36),
      estimatedChapters: Math.max(12, lessons + 12),
    };
  });

  const roadmapBooks: EbookCatalogEntry[] = roadmaps.map((rm) => {
    const cat = mapRoadmapCategory(rm);
    const nodeCount = rm.nodes.filter((n) => n.tier !== 'button').length;
    return {
      id: `track-${rm.slug}`,
      kind: 'roadmap',
      title: `${rm.title}: Complete Handbook`,
      titleHi: `${rm.title} संपूर्ण ई-बुक गाइड`,
      subtitle: rm.tagline,
      category: cat,
      coverTheme: themeForCategory(cat),
      badge: `${rm.category} · ${nodeCount} Chapters`,
      edition: '2026 TrailMap Press',
      roadmapSlugs: [rm.slug],
      estimatedPages: Math.max(24, nodeCount * 3),
      estimatedChapters: nodeCount,
    };
  });

  // Sort flagship tracks (html, css, javascript, react, frontend, backend, fullstack, ai-engineer, python, devops, dsa) near top of track list
  const priority = new Set([
    'html', 'css', 'javascript', 'typescript', 'react', 'nextjs', 'frontend', 'backend',
    'fullstack', 'ai-engineer', 'ai-agents', 'codex', 'claude-code', 'prompt-engineering',
    'python', 'sql', 'nodejs', 'system-design', 'devops', 'docker', 'dsa', 'cyber-security',
  ]);
  roadmapBooks.sort((a, b) => {
    const ap = priority.has(a.roadmapSlugs[0]) ? 0 : 1;
    const bp = priority.has(b.roadmapSlugs[0]) ? 0 : 1;
    if (ap !== bp) return ap - bp;
    return b.estimatedPages - a.estimatedPages;
  });

  return [...OMNIBUS_VOLUMES, ...courseBooks, ...roadmapBooks];
}

function estimateWords(chapter: Omit<AssembledChapter, 'startPage' | 'pageSpan' | 'index'>): number {
  const parts = [
    chapter.introEn,
    chapter.introHi,
    chapter.howItWorksEn,
    chapter.howItWorksHi,
    chapter.stepsEn.join(' '),
    chapter.stepsHi.join(' '),
    chapter.code || '',
    chapter.codeExplanationEn || '',
    chapter.codeExplanationHi || '',
    chapter.useCasesEn.join(' '),
    chapter.pitfallsEn.join(' '),
    chapter.cheatsheet.map((r) => `${r.commandOrConcept} ${r.meaningEn} ${r.meaningHi}`).join(' '),
    chapter.challengeEn,
    chapter.challengeHi,
    chapter.qa.map((q) => `${q.qEn} ${q.aEn} ${q.qHi} ${q.aHi}`).join(' '),
  ];
  return parts.join(' ').split(/\s+/).filter(Boolean).length;
}

export async function assembleEbook(
  entry: EbookCatalogEntry,
  allRoadmaps: Roadmap[],
  allGuides: Guide[],
  allProjects: ProjectIdea[],
  onProgress?: (loaded: number, total: number) => void
): Promise<AssembledEbook> {
  const slugs = Array.from(new Set(entry.roadmapSlugs));
  const totalFetches = slugs.length + 2;
  let completed = 0;

  const tick = () => {
    completed++;
    onProgress?.(Math.min(completed, totalFetches), totalFetches);
  };

  const base = import.meta.env.BASE_URL || '/';
  const [packList, guidesBilingual, projectsBilingual] = await Promise.all([
    Promise.all(
      slugs.map(async (slug) => {
        const res = await fetchTopicPack(slug);
        tick();
        return [slug, res] as const;
      })
    ),
    fetch(`${base}data/guides-bilingual.json`)
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .finally(tick) as Promise<Record<string, GuideBilingualExtra>>,
    fetch(`${base}data/projects-bilingual.json`)
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .finally(tick) as Promise<Record<string, ProjectBilingualExtra>>,
  ]);

  const packBySlug: Record<string, Record<string, TopicDeepDive> | null> = {};
  for (const [slug, pack] of packList) packBySlug[slug] = pack;

  const overrides = getTopicOverrides();
  const chapters: AssembledChapter[] = [];
  const parts: AssembledEbook['parts'] = [];
  let runningPage = 7; // Cover (1), Copyright/Preface (2), Table of Contents (3-6), Body starts p. 7
  let totalWords = 0;

  const pushChapter = (raw: Omit<AssembledChapter, 'index' | 'startPage' | 'pageSpan'>) => {
    const words = estimateWords(raw);
    totalWords += words;
    // Structured A4 bilingual textbook layout averages ~520 words per print spread across prose, tables & listings
    const pageSpan = Math.max(2, Math.ceil(words / 520));
    chapters.push({
      ...raw,
      index: chapters.length + 1,
      startPage: runningPage,
      pageSpan,
    });
    runningPage += pageSpan;
  };

  // Part A: If Course Book, synthesize structured lessons first cleanly
  if (entry.kind === 'course' && entry.courseSlug) {
    const course = COURSES_AND_PACKS.find((c) => c.slug === entry.courseSlug);
    if (course) {
      course.chapters.forEach((ch) => {
        parts.push({
          title: ch.title,
          titleHi: `${ch.title} (अध्याय समूह)`,
          startChapterIdx: chapters.length,
          chapterCount: ch.lessons.length,
        });
        ch.lessons.forEach((ls) => {
          pushChapter({
            id: `course-${course.slug}-${ls.slug}`,
            partTitle: ch.title,
            partTitleHi: ch.title,
            title: ls.title,
            titleHi: `${ls.title} — विस्तृत पाठ`,
            sourceTrack: course.title,
            difficulty: course.level,
            readTimeMinutes: 8,
            introEn: `${ls.summary} In this structured textbook module from "${course.title}", we break down the core architectural trade-offs and implementation patterns behind ${ls.title}.`,
            introHi: `${ls.title} ("${course.title}") का यह अध्याय आपको रियल प्रोडक्शन सिस्टम और कोडिंग इंटरव्यू दोनों के लिए मजबूत आधार देता है।`,
            howItWorksEn: ls.keyTakeaways.join(' '),
            howItWorksHi: `इस विषय के मुख्य सिद्धांत: ${ls.keyTakeaways.join(' • ')}`,
            stepsEn: ls.keyTakeaways,
            stepsHi: ls.keyTakeaways.map((k, idx) => `स्टेप ${idx + 1}: ${k}`),
            codeTitleEn: `${ls.title} — Reference Code`,
            codeTitleHi: `${ls.title} — कोड उदाहरण`,
            code: ls.codeSnippet,
            codeLang: 'typescript',
            codeExplanationEn: ls.codeSnippet ? `Annotated implementation pattern for ${ls.title}.` : undefined,
            codeExplanationHi: ls.codeSnippet ? `${ls.title} के लिए व्यावहारिक कोड पैटर्न।` : undefined,
            useCasesEn: [`Applying ${ls.title} cleanly inside scalable engineering projects.`],
            useCasesHi: [`प्रोडक्शन एप्लिकेशन्स में ${ls.title} का सही और सुरक्षित उपयोग।`],
            pitfallsEn: ['Skipping measurable benchmarks or applying patterns prematurely without profiling bottlenecks.'],
            pitfallsHi: ['बिना ज़रूरत और बिना मेज़रमेंट के जटिल आर्किटेक्चर या शॉर्टकट अपनाना।'],
            cheatsheet: ls.keyTakeaways.map((t, i) => ({
              commandOrConcept: `Principle #${i + 1}`,
              meaningEn: t,
              meaningHi: t,
            })),
            challengeEn: `Write a small working proof-of-concept demonstrating ${ls.title} and document at least two failure modes.`,
            challengeHi: `${ls.title} को दिखाने वाला एक छोटा वर्किंग उदाहरण बनाएं और उसकी दो संभावित सीमाएँ लिखें।`,
            qa: [
              {
                qEn: `What is the primary engineering takeaway of ${ls.title}?`,
                qHi: `${ls.title} का सबसे मुख्य इंजीनियरिंग सिद्धांत क्या है?`,
                aEn: ls.keyTakeaways[0] || ls.summary,
                aHi: ls.keyTakeaways[0] || ls.summary,
              },
            ],
          });
        });
      });
    }
  }

  // Part B: Cap massive multi-track omnibuses cleanly so every volume targets 300-400 structured pages
  const maxPerRoadmap =
    entry.id === 'vol-complete-compendium'
      ? 35
      : entry.id === 'vol-ai-agents-guide'
      ? 38
      : 999;

  for (const slug of slugs) {
    const rm = allRoadmaps.find((r) => r.slug === slug);
    const pack = packBySlug[slug];
    if (!rm) continue;

    const nodes = rm.nodes.filter((n) => n.tier !== 'button').slice(0, maxPerRoadmap);
    if (nodes.length === 0) continue;

    parts.push({
      title: `${rm.title}`,
      titleHi: `${rm.title} (भाग)`,
      startChapterIdx: chapters.length,
      chapterCount: nodes.length,
    });

    for (const node of nodes) {
      const ov = overrides[`${slug}:${node.id}`];
      const deep: TopicDeepDive | undefined = ov || pack?.[node.id];

      if (deep) {
        pushChapter({
          id: `${slug}-${node.id}`,
          partTitle: rm.title,
          partTitleHi: rm.title,
          title: deep.title.en,
          titleHi: deep.title.hi,
          sourceTrack: rm.title,
          difficulty: deep.difficulty,
          readTimeMinutes: deep.readTimeMinutes || 8,
          introEn: deep.introduction.en,
          introHi: deep.introduction.hi,
          howItWorksEn: deep.howItWorks.en,
          howItWorksHi: deep.howItWorks.hi,
          stepsEn: deep.howToUseSteps.en,
          stepsHi: deep.howToUseSteps.hi,
          codeTitleEn: deep.codeExample?.title.en,
          codeTitleHi: deep.codeExample?.title.hi,
          code: deep.codeExample?.code,
          codeLang: deep.codeExample?.lang,
          codeExplanationEn: deep.codeExample?.explanation.en,
          codeExplanationHi: deep.codeExample?.explanation.hi,
          useCasesEn: deep.useCases.en,
          useCasesHi: deep.useCases.hi,
          pitfallsEn: deep.pitfalls.en,
          pitfallsHi: deep.pitfalls.hi,
          cheatsheet: deep.cheatsheet.map((c) => ({
            commandOrConcept: c.commandOrConcept,
            meaningEn: c.meaning.en,
            meaningHi: c.meaning.hi,
          })),
          challengeEn: deep.miniChallenge.en,
          challengeHi: deep.miniChallenge.hi,
          qa: deep.interviewQa.map((q) => ({
            qEn: q.q.en,
            qHi: q.q.hi,
            aEn: q.a.en,
            aHi: q.a.hi,
          })),
        });
      } else {
        pushChapter({
          id: `${slug}-${node.id}`,
          partTitle: rm.title,
          partTitleHi: rm.title,
          title: node.title,
          titleHi: `${node.title} — तकनीकी अध्याय`,
          sourceTrack: rm.title,
          difficulty: node.beginnerFriendly ? 'Beginner' : 'Intermediate',
          readTimeMinutes: 5,
          introEn: node.description,
          introHi: `${node.title} — ${node.description}`,
          howItWorksEn: `Inside the ${rm.title} curriculum, "${node.title}" connects core theory to daily engineering workflows and real architecture decisions.`,
          howItWorksHi: `${rm.title} के अंतर्गत "${node.title}" आपको थ्योरी और असल डेवलपमेंट दोनों की मजबूत समझ देता है।`,
          stepsEn: [`Study the fundamentals of ${node.title}.`, 'Inspect the official specification and implement one working prototype.'],
          stepsHi: [`${node.title} के मूल सिद्धांत समझें।`, 'आधिकारिक डॉक्यूमेंटेशन देखकर एक छोटा प्रैक्टिकल उदाहरण बनाएं।'],
          code: node.snippet,
          codeLang: 'javascript',
          useCasesEn: [`Core production workflows in ${rm.title}.`],
          useCasesHi: [`${rm.title} के असल प्रोजेक्ट्स में उपयोग।`],
          pitfallsEn: ['Memorizing APIs without practicing debugging scenarios cleanly.'],
          pitfallsHi: ['बिना प्रैक्टिस या डीबगिंग किए केवल सिंटैक्स रटना।'],
          cheatsheet: [],
          challengeEn: `Create a crisp 10-line summary and working code snippet proving your grasp of ${node.title}.`,
          challengeHi: `${node.title} पर 10-लाइन का संक्षिप्त नोट और प्रैक्टिकल उदाहरण तैयार करें।`,
          qa: (node.flashcards || []).map((f) => ({
            qEn: f.question,
            qHi: f.question,
            aEn: f.answer,
            aHi: f.answer,
          })),
        });
      }
    }
  }

  // Part C: Append related Guides & Hands-on Capstone Projects as Appendix Chapters so even smaller standalone books feel genuinely comprehensive!
  const matchedProjects = allProjects.filter((p) => slugs.includes(p.roadmapSlug)).slice(0, 4);
  if (matchedProjects.length > 0) {
    parts.push({
      title: 'Appendix: Portfolio Projects & Capstone Builds',
      titleHi: 'परिशिष्ट: प्रैक्टिकल प्रोजेक्ट्स एवं कैपस्टोन गाइड',
      startChapterIdx: chapters.length,
      chapterCount: matchedProjects.length,
    });
    for (const proj of matchedProjects) {
      const extra = projectsBilingual?.[proj.slug];
      pushChapter({
        id: `proj-${proj.slug}`,
        partTitle: 'Capstone Projects',
        partTitleHi: 'कैपस्टोन प्रोजेक्ट्स',
        title: `Project Lab: ${proj.title}`,
        titleHi: `प्रोजेक्ट लैब: ${extra?.titleHi || proj.title}`,
        sourceTrack: 'Hands-On Capstone',
        difficulty: proj.difficulty,
        readTimeMinutes: Math.max(8, proj.estimatedHours),
        introEn: `${proj.summary} Tech Stack: ${proj.skills.join(', ')}.`,
        introHi: extra?.summaryHi || proj.summary,
        howItWorksEn: `Architecture Blueprint: ${proj.architectureHint}`,
        howItWorksHi: `आर्किटेक्चर डिज़ाइन: ${extra?.architectureHintHi || proj.architectureHint}`,
        stepsEn: proj.requirements,
        stepsHi: extra?.howToBuildStepsHi || proj.requirements,
        useCasesEn: proj.stretchGoals,
        useCasesHi: proj.stretchGoals,
        pitfallsEn: ['Skipping edge-case error handling, missing README setup steps, or shipping without tests.'],
        pitfallsHi: extra?.pitfallsHi || ['एरर हैंडलिंग और डॉक्यूमेंटेशन को अधूरा छोड़ना।'],
        cheatsheet: proj.skills.map((s) => ({
          commandOrConcept: s,
          meaningEn: 'Core skill exercised in this capstone build',
          meaningHi: 'इस प्रोजेक्ट में उपयोग होने वाली प्रमुख स्किल',
        })),
        challengeEn: `Deploy "${proj.title}" live with a clean README, architecture diagram, and working demo URL.`,
        challengeHi: `"${proj.title}" को लाइव डिप्लॉय करें और अपने पोर्टफोलियो में जोड़ें।`,
        qa: [],
      });
    }
  }

  const matchedGuides = allGuides
    .filter((g) => slugs.some((s) => g.category.toLowerCase().includes(s) || g.slug.includes(s)))
    .slice(0, 3);
  if (matchedGuides.length > 0 && chapters.length < 210) {
    parts.push({
      title: 'Appendix: Engineering Reference Guides',
      titleHi: 'परिशिष्ट: विशेष इंजीनियरिंग गाइड्स',
      startChapterIdx: chapters.length,
      chapterCount: matchedGuides.length,
    });
    for (const g of matchedGuides) {
      const gx = guidesBilingual?.[g.slug];
      pushChapter({
        id: `guide-${g.slug}`,
        partTitle: 'Reference Guides',
        partTitleHi: 'रेफरेंस गाइड्स',
        title: `Deep Guide: ${g.title}`,
        titleHi: `विस्तृत गाइड: ${gx?.titleHi || g.title}`,
        sourceTrack: g.category,
        difficulty: 'Intermediate',
        readTimeMinutes: g.readTimeMinutes,
        introEn: g.summary,
        introHi: gx?.summaryHi || g.summary,
        howItWorksEn: g.sections.map((s) => `${s.heading}: ${s.body}`).join('\n\n'),
        howItWorksHi: gx?.howItWorksHi || g.sections.map((s) => `${s.heading}: ${s.body}`).join('\n\n'),
        stepsEn: g.sections.map((s) => s.heading),
        stepsHi: gx?.stepsHi || g.sections.map((s) => s.heading),
        code: g.sections.find((s) => s.code)?.code,
        codeLang: g.sections.find((s) => s.code)?.codeLang || 'javascript',
        useCasesEn: [g.tag],
        useCasesHi: [g.tag],
        pitfallsEn: ['Treating checklist rules blindly without profiling your exact workload.'],
        pitfallsHi: gx?.pitfallsHi || ['बिना प्रोजेक्ट की ज़रूरत समझे नियम लागू करना।'],
        cheatsheet: [],
        challengeEn: `Apply the patterns from "${g.title}" inside a real codebase or Playground lab.`,
        challengeHi: `"${g.title}" के पैटर्न को अपने कोड या Playground में टेस्ट करें।`,
        qa: (gx?.interviewQa || []).map((q) => ({ qEn: q.q.en, qHi: q.q.hi, aEn: q.a.en, aHi: q.a.hi })),
      });
    }
  }

  return {
    meta: entry,
    totalPages: runningPage - 1,
    totalWords,
    parts,
    chapters,
    builtAt: new Date().toISOString(),
  };
}

function escHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatProseHtml(str: string, cls = ''): string {
  const paras = String(str || '').split(/\n{2,}/);
  return paras
    .map((p) => {
      const t = p.trim();
      if (!t) return '';
      if (t.startsWith('### ')) {
        return `<h4${cls ? ` class="${cls}"` : ''}>${escHtml(t.slice(4))}</h4>`;
      }
      const inline = escHtml(t)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\n/g, '<br>');
      return `<p${cls ? ` class="${cls}"` : ''}>${inline}</p>`;
    })
    .filter(Boolean)
    .join('');
}

export function generateStandaloneBookHtml(
  book: AssembledEbook,
  lang: 'en' | 'hi' | 'both',
  autoPrint = false
): string {
  const showEn = lang !== 'hi';
  const showHi = lang !== 'en';

  const tocHtml = book.chapters
    .map(
      (ch) => `
      <a class="toc-row" href="#${escHtml(ch.id)}">
        <span class="toc-num">Ch. ${String(ch.index).padStart(2, '0')}</span>
        <span class="toc-title">${escHtml(showEn ? ch.title : ch.titleHi)} <small>(${escHtml(ch.sourceTrack)})</small></span>
        <span class="toc-dots"></span>
        <span class="toc-page">p. ${ch.startPage}</span>
      </a>`
    )
    .join('\n');

  const chaptersHtml = book.chapters
    .map((ch) => {
      const codeHtml = ch.code
        ? `<div class="code-box"><div class="code-head">${escHtml(ch.codeTitleEn || 'Code Example')}</div><pre><code>${escHtml(ch.code)}</code></pre></div>`
        : '';
      const cheatHtml =
        ch.cheatsheet.length > 0
          ? `<table class="cheat"><thead><tr><th>Concept / Command</th><th>Reference Meaning</th></tr></thead><tbody>${ch.cheatsheet
              .map(
                (r) =>
                  `<tr><td><code>${escHtml(r.commandOrConcept)}</code></td><td>${
                    showEn ? `<div>${escHtml(r.meaningEn)}</div>` : ''
                  }${showHi ? `<div class="hi">${escHtml(r.meaningHi)}</div>` : ''}</td></tr>`
              )
              .join('')}</tbody></table>`
          : '';
      const qaHtml =
        ch.qa.length > 0
          ? `<div class="qa-box"><h4>Interview & Review Questions</h4>${ch.qa
              .map(
                (q, qi) =>
                  `<div class="qa-item"><p><strong>Q${qi + 1}:</strong> ${escHtml(showEn ? q.qEn : q.qHi)}</p><p class="ans"><strong>Ans:</strong> ${escHtml(
                    showEn ? q.aEn : q.aHi
                  )}${showHi && showEn ? `<br><span class="hi">${escHtml(q.aHi)}</span>` : ''}</p></div>`
              )
              .join('')}</div>`
          : '';

      return `
      <article class="chapter" id="${escHtml(ch.id)}">
        <div class="running-hdr"><span>${escHtml(book.meta.title)}</span><span>${escHtml(ch.partTitle)} · p. ${ch.startPage}</span></div>
        <div class="ch-kicker">CHAPTER ${String(ch.index).padStart(2, '0')} · ${escHtml(ch.sourceTrack.toUpperCase())} · ${escHtml(ch.difficulty.toUpperCase())}</div>
        ${showEn ? `<h2>${escHtml(ch.title)}</h2>` : ''}
        ${showHi ? `<h3 class="hi-title">${escHtml(ch.titleHi)}</h3>` : ''}
        <div class="prose">
          ${showEn ? formatProseHtml(ch.introEn) : ''}
          ${showHi ? formatProseHtml(ch.introHi, 'hi') : ''}
        </div>
        <h4>Core Architecture & How It Works</h4>
        <div class="prose">
          ${showEn ? formatProseHtml(ch.howItWorksEn) : ''}
          ${showHi ? formatProseHtml(ch.howItWorksHi, 'hi') : ''}
        </div>
        <h4>Step-by-Step Practical Implementation</h4>
        ${showEn ? `<ol>${ch.stepsEn.map((s) => `<li>${escHtml(s)}</li>`).join('')}</ol>` : ''}
        ${showHi ? `<ol class="hi">${ch.stepsHi.map((s) => `<li>${escHtml(s)}</li>`).join('')}</ol>` : ''}
        ${codeHtml}
        <div class="two-col">
          <div class="callout good"><h4>Production Use Cases</h4><ul>${(showEn ? ch.useCasesEn : ch.useCasesHi).map((u) => `<li>${escHtml(u)}</li>`).join('')}</ul></div>
          <div class="callout warn"><h4>Common Pitfalls</h4><ul>${(showEn ? ch.pitfallsEn : ch.pitfallsHi).map((p) => `<li>${escHtml(p)}</li>`).join('')}</ul></div>
        </div>
        ${cheatHtml}
        <div class="challenge"><strong>Hands-On Lab:</strong> ${escHtml(showEn ? ch.challengeEn : ch.challengeHi)}${showHi && showEn ? `<div class="hi">${escHtml(ch.challengeHi)}</div>` : ''}</div>
        ${qaHtml}
        <div class="page-foot">TrailMap Press · Page ${ch.startPage}–${ch.startPage + ch.pageSpan - 1} of ${book.totalPages}</div>
      </article>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escHtml(book.meta.title)} — TrailMap Press (${book.totalPages} Pages)</title>
<style>
  @page { size: A4; margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Georgia, 'Times New Roman', serif; background: #f8f4ea; color: #1c1917; line-height: 1.72; }
  .toolbar { position: sticky; top: 0; background: #0f172a; color: #fff; padding: 10px 18px; display: flex; justify-content: space-between; align-items: center; font-family: system-ui, sans-serif; font-size: 13px; z-index: 20; }
  .toolbar button { background: #fde047; color: #0f172a; border: 0; padding: 7px 14px; border-radius: 8px; font-weight: 800; cursor: pointer; }
  .sheet { max-width: 820px; margin: 24px auto; background: #fffdf8; padding: 48px 52px; box-shadow: 0 10px 35px rgba(0,0,0,.08); }
  .cover { min-height: 820px; display: flex; flex-direction: column; justify-content: space-between; background: linear-gradient(155deg, #0b1120 0%, #1e293b 100%); color: #f8fafc; padding: 56px; border-radius: 8px; page-break-after: always; break-after: page; }
  .cover .press { font-family: system-ui, sans-serif; letter-spacing: .16em; text-transform: uppercase; font-size: 12px; color: #fde047; font-weight: 800; }
  .cover h1 { font-size: 40px; line-height: 1.15; margin: 16px 0 10px; }
  .cover .sub { font-size: 17px; color: #cbd5e1; max-width: 580px; }
  .cover .meta { border-top: 1px solid #334155; padding-top: 18px; font-family: system-ui, sans-serif; font-size: 13px; color: #94a3b8; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
  .front-matter { page-break-after: always; break-after: page; padding-top: 20px; }
  .toc { page-break-after: always; break-after: page; }
  .toc-row { display: flex; align-items: baseline; gap: 8px; text-decoration: none; color: #1c1917; padding: 5px 0; font-size: 13px; border-bottom: 1px dotted #d6d3d1; }
  .toc-num { font-family: system-ui, sans-serif; font-weight: 800; color: #2563eb; min-width: 56px; }
  .toc-title { flex: 1; font-weight: 600; }
  .toc-title small { color: #78716c; font-weight: 400; }
  .toc-page { font-family: monospace; font-weight: 700; color: #57534e; }
  .chapter { page-break-before: always; break-before: page; padding-top: 8px; }
  .running-hdr { display: flex; justify-content: space-between; font-family: system-ui, sans-serif; font-size: 10px; color: #78716c; border-bottom: 1px solid #e7e5e4; padding-bottom: 6px; margin-bottom: 20px; text-transform: uppercase; letter-spacing: .06em; }
  .ch-kicker { font-family: system-ui, sans-serif; font-size: 11px; font-weight: 800; color: #2563eb; letter-spacing: .08em; }
  h2 { font-size: 28px; margin: 6px 0 4px; color: #0f172a; }
  .hi-title { font-size: 18px; color: #b45309; margin: 0 0 18px; font-weight: 700; }
  .hi { color: #92400e; }
  h4 { font-family: system-ui, sans-serif; font-size: 14px; text-transform: uppercase; letter-spacing: .04em; color: #334155; margin-top: 22px; border-left: 3px solid #fde047; padding-left: 10px; }
  .code-box { background: #0f172a; color: #f8fafc; border-radius: 8px; overflow: hidden; margin: 16px 0; font-family: ui-monospace, monospace; font-size: 12px; page-break-inside: avoid; }
  .code-head { background: #1e293b; padding: 6px 12px; font-weight: 700; color: #fde047; }
  pre { margin: 0; padding: 12px; overflow-x: auto; white-space: pre-wrap; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 16px 0; page-break-inside: avoid; }
  .callout { padding: 12px 14px; border-radius: 8px; font-size: 13px; border: 1px solid #e7e5e4; }
  .callout.good { background: #ecfdf5; border-color: #a7f3d0; }
  .callout.warn { background: #fff1f2; border-color: #fecdd3; }
  table.cheat { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 12.5px; page-break-inside: avoid; }
  table.cheat th, table.cheat td { border: 1px solid #d6d3d1; padding: 7px 10px; text-align: left; vertical-align: top; }
  table.cheat th { background: #f5f5f4; font-family: system-ui, sans-serif; }
  .challenge { background: #fefce8; border: 1.5px solid #0f172a; border-radius: 8px; padding: 12px 14px; margin: 16px 0; font-size: 13.5px; page-break-inside: avoid; }
  .qa-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin-top: 16px; font-size: 13px; }
  .qa-item { border-bottom: 1px solid #e2e8f0; padding: 8px 0; }
  .qa-item:last-child { border-bottom: 0; }
  .page-foot { margin-top: 28px; padding-top: 8px; border-top: 1px solid #e7e5e4; font-family: system-ui, sans-serif; font-size: 11px; color: #78716c; text-align: right; }
  @media (max-width: 680px) { .sheet { padding: 20px 18px; margin: 0; } .two-col { grid-template-columns: 1fr; } .cover { padding: 28px; min-height: 520px; } .cover h1 { font-size: 28px; } }
  @media print { .toolbar { display: none !important; } body { background: #fff; } .sheet { box-shadow: none; margin: 0; padding: 0; max-width: 100%; } }
</style>
</head>
<body>
  <div class="toolbar">
    <span><strong>${escHtml(book.meta.title)}</strong> · ${book.chapters.length} Chapters · ~${book.totalPages} Pages</span>
    <button onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <section class="cover">
      <div class="press">TRAILMAP PRESS · TECHNICAL COMPENDIUM SERIES</div>
      <div>
        <h1>${escHtml(book.meta.title)}</h1>
        ${showHi ? `<p style="font-size:20px;color:#fde047;font-weight:700;margin:8px 0;">${escHtml(book.meta.titleHi)}</p>` : ''}
        <p class="sub">${escHtml(book.meta.subtitle)}</p>
      </div>
      <div class="meta">
        <span><strong>${escHtml(book.meta.edition)}</strong></span>
        <span>${book.chapters.length} Structured Chapters</span>
        <span>~${book.totalPages} Formatted Print Pages (${book.totalWords.toLocaleString()} words)</span>
      </div>
    </section>

    <section class="front-matter">
      <div class="ch-kicker">PUBLISHER IMPRINT & STUDY PREFACE</div>
      <h2>How to Master This ${book.totalPages}-Page Volume</h2>
      <p>Published by <strong>TrailMap Press</strong> for self-taught engineers, students, and builders across web frontend, distributed backend systems, DevOps, and modern AI engineering.</p>
      <p>Each chapter follows a 6-part professional learning structure: (1) Conceptual Mental Model, (2) Under-the-Hood Architecture, (3) Step-by-Step Practical Implementation, (4) Annotated Production Code, (5) Use Cases & Pitfall Warnings, and (6) Quick Reference Cheatsheet & Interview Review.</p>
      ${showHi ? `<p class="hi">यह ई-बुक विशेष रूप से हिंदी व English दोनों भाषाओं में गहरी प्रैक्टिकल समझ देने के लिए तैयार की गई है—हर अध्याय के अंत में हैंड्स-ऑन लैब और इंटरव्यू प्रश्न शामिल हैं।</p>` : ''}
    </section>

    <section class="toc">
      <div class="ch-kicker">TABLE OF CONTENTS</div>
      <h2>Chapters (${book.chapters.length})</h2>
      ${tocHtml}
    </section>

    ${chaptersHtml}
  </div>
  ${autoPrint ? '<script>window.addEventListener("load", () => setTimeout(() => window.print(), 450));</script>' : ''}
</body>
</html>`;
}
