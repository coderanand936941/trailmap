import type { CmsCatalog } from '../types/trailmap';
import { INITIAL_ROADMAPS } from './roadmapsData';
import {
  INITIAL_GUIDES,
  INITIAL_PROJECTS,
  INITIAL_QUESTION_BANKS,
  INITIAL_CHANGELOG,
  INITIAL_CUSTOM_PAGES,
} from './contentData';
import { INITIAL_VIDEO_SLOTS } from './videoScriptsData';

export const INITIAL_CMS_CATALOG: CmsCatalog = {
  version: 2,
  updatedAt: '2026-12-30T00:00:00.000Z',
  settings: {
    brandName: 'TrailMap',
    tagline: 'Casual, interactive developer roadmaps—minus the overwhelm.',
    githubRepoUrl: 'https://github.com/coderanand936941/trailmap',
    adminPasscode: 'trailmap-admin',
    requireAdminPasscode: false,
    announcementText: 'No AI bloat, 100% free interactive trails — compare roadmaps, run Pomodoro sprints, and quiz yourself!',
    showAnnouncement: true,
  },
  roadmaps: INITIAL_ROADMAPS,
  guides: INITIAL_GUIDES,
  projects: INITIAL_PROJECTS,
  questionBanks: INITIAL_QUESTION_BANKS,
  videoSlots: INITIAL_VIDEO_SLOTS,
  customPages: INITIAL_CUSTOM_PAGES,
  changelog: INITIAL_CHANGELOG,
};
