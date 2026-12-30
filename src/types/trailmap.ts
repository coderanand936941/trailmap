export type RoadmapKind = 'role' | 'skill' | 'best-practice';
export type RecommendationLevel = 'recommended' | 'alternative' | 'optional';
export type NodeStatus = 'pending' | 'learning' | 'done' | 'skipped';

export interface ResourceLink {
  title: string;
  url: string;
  type: 'article' | 'docs' | 'interactive' | 'book' | 'tool';
  free?: boolean;
}

export interface TopicFlashcard {
  question: string;
  answer: string;
  codeSnippet?: string;
}

export interface RoadmapNode {
  id: string;
  title: string;
  description: string;
  tier: 'primary' | 'subtopic' | 'button';
  recommendation?: RecommendationLevel;
  beginnerFriendly?: boolean;
  /** Group row along the central roadmap spine */
  sectionOrder: number;
  /** Optional borderless phase heading displayed along the spine above a primary milestone */
  phaseLabel?: string;
  /** For subtopics: branch side off the primary milestone */
  branchSide?: 'left' | 'right';
  /** Groups multiple subtopics on the same side into a crisp white bordered section container */
  groupTitle?: string;
  /** Optional sub-heading inside a white section container */
  subGroup?: string;
  /** 1-column full width or 2-column compact grid inside a section container */
  gridCols?: 1 | 2;
  /** For cross-link button nodes inside the SVG that navigate to another roadmap */
  crossLinkSlug?: string;
  parentId?: string;
  estimatedHours?: number;
  snippet?: string;
  resources: ResourceLink[];
  flashcards?: TopicFlashcard[];
}

export interface RoadmapFaq {
  question: string;
  answer: string;
}

export interface Roadmap {
  slug: string;
  title: string;
  shortTitle?: string;
  kind: RoadmapKind;
  category: string;
  tagline: string;
  description: string;
  isNew?: boolean;
  isPopular?: boolean;
  hasBeginnerTrack?: boolean;
  estimatedWeeks?: number;
  prerequisites?: string[];
  relatedSlugs: string[];
  nodes: RoadmapNode[];
  faqs: RoadmapFaq[];
}

export interface Guide {
  slug: string;
  title: string;
  summary: string;
  tag: 'Guide' | 'Interview' | 'Deep Dive';
  category: string;
  readTimeMinutes: number;
  publishedAt: string;
  sections: {
    heading: string;
    body: string;
    code?: string;
    codeLang?: string;
    tip?: string;
  }[];
}

export interface ProjectIdea {
  slug: string;
  title: string;
  roadmapSlug: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  summary: string;
  skills: string[];
  requirements: string[];
  stretchGoals: string[];
  architectureHint: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface QuestionBank {
  slug: string;
  title: string;
  category: string;
  description: string;
  questions: QuizQuestion[];
}

export interface VideoScriptSection {
  timestamp: string;
  heading: string;
  cue: string;
  spokenText: string;
}

export interface VideoSlot {
  id: string;
  title: string;
  folderPath: string;
  fileName: string;
  category: 'courses' | 'role-tracks' | 'skill-tracks' | 'best-practices';
  roadmapSlug: string;
  topicId?: string;
  durationTarget: string;
  conceptBrief: string;
  status: 'script-ready' | 'recording' | 'published';
  publishedUrl?: string;
  scriptSections: VideoScriptSection[];
}

export interface CustomPageBlock {
  id: string;
  type: 'markdown' | 'cards' | 'checklist' | 'callout';
  heading: string;
  body: string;
  items?: string[];
}

export interface CustomPage {
  slug: string;
  title: string;
  subtitle: string;
  badge?: string;
  published: boolean;
  showInNav: boolean;
  showInFooter: boolean;
  updatedAt: string;
  blocks: CustomPageBlock[];
}

export interface ChangelogItem {
  id: string;
  date: string;
  title: string;
  summary: string;
  tag: 'Roadmap' | 'Feature' | 'Project' | 'Guide';
  link?: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  githubRepoUrl: string;
  adminPasscode: string;
  requireAdminPasscode: boolean;
  announcementText: string;
  showAnnouncement: boolean;
}

export interface CmsCatalog {
  version: number;
  updatedAt: string;
  settings: SiteSettings;
  roadmaps: Roadmap[];
  guides: Guide[];
  projects: ProjectIdea[];
  questionBanks: QuestionBank[];
  videoSlots: VideoSlot[];
  customPages: CustomPage[];
  changelog: ChangelogItem[];
}

export interface PomodoroSession {
  date: string;
  minutes: number;
  topicTitle?: string;
}

export interface CourseLesson {
  slug: string;
  title: string;
  duration: string;
  summary: string;
  keyTakeaways: string[];
  codeSnippet?: string;
  videoSlotId?: string;
  free?: boolean;
}

export interface CourseChapter {
  slug: string;
  title: string;
  lessons: CourseLesson[];
}

export interface CourseItem {
  slug: string;
  title: string;
  type: 'video-course' | 'lesson-pack';
  category: string;
  description: string;
  author: string;
  authorRole: string;
  durationLabel: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  isNew?: boolean;
  whatYouWillLearn: string[];
  chapters: CourseChapter[];
  projectsCount?: number;
}

export interface SkillProfileConfig {
  publicProfile: boolean;
  headline: string;
  github: string;
  twitter: string;
  linkedin: string;
  website: string;
  availableForHire: boolean;
}

export interface ActivityEvent {
  id: string;
  uid?: string;
  title: string;
  type: 'done' | 'learning' | 'quiz' | 'project' | 'course' | 'pomodoro';
  roadmapSlug?: string;
  createdAt: string;
}

export interface CustomPersonalRoadmap {
  id: string;
  ownerUid: string;
  title: string;
  description: string;
  visibility: 'private' | 'shared' | 'public';
  nodes: { id: string; title: string; notes?: string; done?: boolean }[];
  updatedAt: string;
}

export type PreferredLanguage = 'en' | 'hi' | 'both';

export interface VerifiedVideoRef {
  videoId: string;
  url: string;
  embedUrl: string;
  title: string;
  channel: string;
  lang: 'en' | 'hi';
}

export interface BilingualText {
  en: string;
  hi: string;
}

export interface BilingualCodeExample {
  title: BilingualText;
  lang: string;
  code: string;
  explanation: BilingualText;
}

export interface TopicDeepDive {
  roadmapSlug: string;
  nodeId: string;
  title: BilingualText;
  readTimeMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  introduction: BilingualText;
  howItWorks: BilingualText;
  howToUseSteps: { en: string[]; hi: string[] };
  codeExample: BilingualCodeExample;
  useCases: { en: string[]; hi: string[] };
  pitfalls: { en: string[]; hi: string[] };
  cheatsheet: { commandOrConcept: string; meaning: BilingualText }[];
  miniChallenge: BilingualText;
  interviewQa: { q: BilingualText; a: BilingualText }[];
  youtubeVideos: VerifiedVideoRef[];
}

export interface GuideBilingualExtra {
  titleHi: string;
  summaryHi: string;
  deepDiveIntroHi: string;
  howItWorksHi: string;
  stepsHi: string[];
  pitfallsHi: string[];
  interviewQa: { q: BilingualText; a: BilingualText }[];
  youtubeVideos: VerifiedVideoRef[];
}

export interface ProjectBilingualExtra {
  titleHi: string;
  summaryHi: string;
  architectureHintHi: string;
  howToBuildStepsHi: string[];
  pitfallsHi: string[];
  youtubeVideos: VerifiedVideoRef[];
}

export interface CourseLessonBilingualExtra {
  titleHi: string;
  introEn: string;
  introHi: string;
  howItWorksEn: string;
  howItWorksHi: string;
  stepsEn: string[];
  stepsHi: string[];
  pitfallsEn: string[];
  pitfallsHi: string[];
  youtubeVideos: VerifiedVideoRef[];
}

export interface CourseBilingualExtra {
  titleHi: string;
  descriptionHi: string;
  lessons: Record<string, CourseLessonBilingualExtra>;
}

export interface LearnerState {
  profileName: string;
  profileHandle: string;
  targetRoleSlug: string;
  theme: 'light' | 'dark';
  preferredLang: PreferredLanguage;
  xp: number;
  streakDays: number;
  longestStreak: number;
  lastActiveDate: string;
  favorites: string[];
  subscribedRoadmaps: string[];
  progress: Record<string, Record<string, NodeStatus>>; // roadmapSlug -> nodeId -> status
  notes: Record<string, string>; // `${roadmapSlug}:${nodeId}` -> markdown note
  projectProgress: Record<string, { checkedSteps: number[]; repoUrl?: string; completed?: boolean }>;
  quizScores: Record<string, { bestScore: number; total: number; lastAttempt: string }>;
  courseProgress: Record<string, string[]>; // courseSlug -> completed lesson slugs
  pomodoroSessions: PomodoroSession[];
  personalizedTracks: Record<string, { level: string; goal: string }>;
  skillProfile: SkillProfileConfig;
  newsletterTopics: string[];
  onboardingDone: string[];
  activities: ActivityEvent[];
}
