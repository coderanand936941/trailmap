import React from 'react';
import type { BilingualText, PreferredLanguage, TopicDeepDive } from '../types/trailmap';
import { downloadTextFile } from './exportHelpers';

export function showEn(lang: PreferredLanguage): boolean {
  return lang === 'en' || lang === 'both';
}

export function showHi(lang: PreferredLanguage): boolean {
  return lang === 'hi' || lang === 'both';
}

/**
 * Safely renders **bold** and `inline code` spans into React nodes without HTML injection.
 */
export function renderFormattedText(text: string): React.ReactNode {
  const paragraphs = text.split(/\n{2,}/);
  return paragraphs.map((para, pIdx) => {
    const tokens = para.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <p key={pIdx} className="leading-relaxed">
        {tokens.map((tok, tIdx) => {
          if (tok.startsWith('**') && tok.endsWith('**')) {
            return (
              <strong key={tIdx} className="font-extrabold text-slate-950 dark:text-white">
                {tok.slice(2, -2)}
              </strong>
            );
          }
          if (tok.startsWith('`') && tok.endsWith('`')) {
            return (
              <code
                key={tIdx}
                className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-yellow-300 font-mono-code text-[0.9em]"
              >
                {tok.slice(1, -1)}
              </code>
            );
          }
          return <React.Fragment key={tIdx}>{tok}</React.Fragment>;
        })}
      </p>
    );
  });
}

export function BilingualBlock({
  text,
  lang,
  className = '',
}: {
  text: BilingualText;
  lang: PreferredLanguage;
  className?: string;
}) {
  return (
    <div className={`space-y-3 ${className}`}>
      {showEn(lang) && (
        <div className="space-y-2 text-sm sm:text-[15px] text-slate-700 dark:text-slate-200">
          {lang === 'both' && (
            <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200">
              🇬🇧 English
            </span>
          )}
          <div className="space-y-2.5">{renderFormattedText(text.en)}</div>
        </div>
      )}
      {showHi(lang) && (
        <div
          className={`space-y-2 text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 ${
            lang === 'both'
              ? 'pt-3 border-t border-dashed border-slate-200 dark:border-slate-700/80 bg-amber-50/40 dark:bg-amber-950/10 rounded-xl p-3.5'
              : ''
          }`}
        >
          {lang === 'both' && (
            <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-200 text-amber-950">
              🇮🇳 हिंदी (Hindi)
            </span>
          )}
          <div className="space-y-2.5">{renderFormattedText(text.hi)}</div>
        </div>
      )}
    </div>
  );
}

export function exportTopicStudyMarkdown(article: TopicDeepDive) {
  const md = [
    `# ${article.title.en} / ${article.title.hi}`,
    `Track: ${article.roadmapSlug} · Difficulty: ${article.difficulty} · ~${article.readTimeMinutes} min read`,
    '',
    '## 1. Detailed Introduction (English)',
    article.introduction.en,
    '',
    '## 1. विस्तृत परिचय (हिंदी)',
    article.introduction.hi,
    '',
    '## 2. How It Works (English & Hindi)',
    article.howItWorks.en,
    '',
    article.howItWorks.hi,
    '',
    '## 3. Step-by-Step How to Use It / इस्तेमाल करने के चरण',
    ...article.howToUseSteps.en.map((s, i) => `${i + 1}. ${s}`),
    '',
    ...article.howToUseSteps.hi.map((s, i) => `${i + 1}. ${s}`),
    '',
    `## 4. Code / CLI Example (${article.codeExample.lang})`,
    '```' + article.codeExample.lang,
    article.codeExample.code,
    '```',
    article.codeExample.explanation.en,
    article.codeExample.explanation.hi,
    '',
    '## 5. Industry Use Cases & Pitfalls',
    ...article.useCases.en.map((u) => `- [Use Case] ${u}`),
    ...article.useCases.hi.map((u) => `- [उपयोग] ${u}`),
    ...article.pitfalls.en.map((p) => `- [Pitfall] ${p}`),
    ...article.pitfalls.hi.map((p) => `- [सावधानी] ${p}`),
    '',
    '## 6. Hands-On Mini Challenge',
    article.miniChallenge.en,
    article.miniChallenge.hi,
    '',
    '## 7. Curated YouTube Tutorials',
    ...article.youtubeVideos.map((v) => `- [${v.lang.toUpperCase()}] ${v.title} (${v.channel}): ${v.url}`),
  ].join('\n');

  downloadTextFile(`${article.roadmapSlug}-${article.nodeId}-bilingual-study-sheet.md`, md);
}
