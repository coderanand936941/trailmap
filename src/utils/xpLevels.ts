export interface LearnerRank {
  level: number;
  titleEn: string;
  titleHi: string;
  minXp: number;
  nextXp: number;
  progressPct: number;
}

const RANKS = [
  { level: 1, minXp: 0, titleEn: 'Trail Explorer', titleHi: 'ट्रेल एक्सप्लोरर' },
  { level: 2, minXp: 150, titleEn: 'Code Apprentice', titleHi: 'कोड शिक्षु' },
  { level: 3, minXp: 350, titleEn: 'Stack Builder', titleHi: 'स्टैक बिल्डर' },
  { level: 4, minXp: 700, titleEn: 'Systems Crafter', titleHi: 'सिस्टम क्राफ्टर' },
  { level: 5, minXp: 1200, titleEn: 'Cloud Engineer', titleHi: 'क्लाउड इंजीनियर' },
  { level: 6, minXp: 2000, titleEn: 'Staff Architect', titleHi: 'स्टाफ आर्किटेक्ट' },
  { level: 7, minXp: 3200, titleEn: 'Principal Master', titleHi: 'प्रिंसिपल मास्टर' },
];

export function getLearnerRank(xp: number): LearnerRank {
  const safeXp = Math.max(0, xp || 0);
  let current = RANKS[0];
  let next = RANKS[1];

  for (let i = 0; i < RANKS.length; i++) {
    if (safeXp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] || { ...RANKS[i], minXp: current.minXp + 1500 };
    }
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const progressPct = Math.min(100, Math.round(((safeXp - current.minXp) / span) * 100));

  return {
    level: current.level,
    titleEn: current.titleEn,
    titleHi: current.titleHi,
    minXp: current.minXp,
    nextXp: next.minXp,
    progressPct,
  };
}
