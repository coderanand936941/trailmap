import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import {
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  collection,
  query,
  where,
  deleteDoc,
  addDoc,
} from 'firebase/firestore';
import { db, COLLECTIONS } from '../config/firebase';
import { useAuth } from './useAuthStore';
import type {
  ActivityEvent,
  CustomPersonalRoadmap,
  LearnerState,
  NodeStatus,
  PreferredLanguage,
  SkillProfileConfig,
} from '../types/trailmap';

const LEARNER_KEY = 'trailmap_learner_v2';
const CUSTOM_ROADMAPS_LOCAL_KEY = 'trailmap_personal_roadmaps_v1';

const todayKey = () => new Date().toISOString().slice(0, 10);

const DEFAULT_LEARNER: LearnerState = {
  profileName: 'Explorer',
  profileHandle: 'dev_explorer',
  targetRoleSlug: 'frontend',
  theme: 'light',
  preferredLang: 'both',
  xp: 50,
  streakDays: 1,
  longestStreak: 1,
  lastActiveDate: todayKey(),
  favorites: ['frontend', 'ai-engineer', 'codex'],
  subscribedRoadmaps: ['frontend', 'ai-engineer'],
  progress: {},
  notes: {},
  projectProgress: {},
  quizScores: {},
  courseProgress: {},
  pomodoroSessions: [],
  personalizedTracks: {},
  skillProfile: {
    publicProfile: false,
    headline: 'Building skills step-by-step on TrailMap',
    github: '',
    twitter: '',
    linkedin: '',
    website: '',
    availableForHire: false,
  },
  newsletterTopics: ['frontend', 'ai-engineer'],
  onboardingDone: ['pick-roadmap'],
  activities: [],
};

interface LearnerContextValue {
  learner: LearnerState;
  personalRoadmaps: CustomPersonalRoadmap[];
  syncingCloud: boolean;
  setNodeStatus: (roadmapSlug: string, nodeId: string, status: NodeStatus, nodeTitle?: string) => number;
  getNodeStatus: (roadmapSlug: string, nodeId: string) => NodeStatus;
  toggleFavorite: (slug: string) => boolean;
  toggleSubscribe: (slug: string) => boolean;
  saveNote: (roadmapSlug: string, nodeId: string, text: string) => void;
  toggleProjectStep: (projectSlug: string, stepIndex: number) => void;
  saveProjectRepo: (projectSlug: string, repoUrl: string) => void;
  toggleProjectDone: (projectSlug: string) => boolean;
  recordQuizScore: (bankSlug: string, score: number, total: number) => number;
  toggleCourseLesson: (courseSlug: string, lessonSlug: string) => boolean;
  logPomodoro: (minutes: number, topicTitle?: string) => number;
  toggleTheme: () => void;
  setPreferredLang: (lang: PreferredLanguage) => void;
  updateProfile: (name: string, handle: string, targetRoleSlug: string) => void;
  saveSkillProfile: (partial: Partial<SkillProfileConfig>) => Promise<void>;
  setRoadmapPersonalization: (slug: string, level: string, goal: string) => void;
  toggleOnboardingStep: (stepId: string) => void;
  setNewsletterTopics: (topics: string[]) => void;
  upsertPersonalRoadmap: (rm: CustomPersonalRoadmap) => Promise<void>;
  deletePersonalRoadmap: (id: string) => Promise<void>;
  importLearnerJson: (raw: string) => boolean;
  resetLearnerProgress: () => void;
}

const LearnerContext = createContext<LearnerContextValue | null>(null);

function bumpStreak(state: LearnerState): { streakDays: number; longestStreak: number; lastActiveDate: string } {
  const today = todayKey();
  if (state.lastActiveDate === today) {
    return {
      streakDays: state.streakDays,
      longestStreak: Math.max(state.longestStreak || 1, state.streakDays),
      lastActiveDate: today,
    };
  }
  const prev = new Date(state.lastActiveDate);
  const now = new Date(today);
  const diffDays = Math.round((now.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
  const nextStreak = diffDays === 1 ? state.streakDays + 1 : 1;
  return {
    streakDays: nextStreak,
    longestStreak: Math.max(state.longestStreak || 1, nextStreak),
    lastActiveDate: today,
  };
}

export function LearnerProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [syncingCloud, setSyncingCloud] = useState(false);
  const skipNextRemoteWrite = useRef(false);

  const [learner, setLearner] = useState<LearnerState>(() => {
    try {
      const saved = localStorage.getItem(LEARNER_KEY);
      if (saved) return { ...DEFAULT_LEARNER, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return DEFAULT_LEARNER;
  });

  const [personalRoadmaps, setPersonalRoadmaps] = useState<CustomPersonalRoadmap[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_ROADMAPS_LOCAL_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  });

  // Load & sync Firestore user doc when signed in
  useEffect(() => {
    if (!user?.uid) return;
    let active = true;
    setSyncingCloud(true);

    const userRef = doc(db, COLLECTIONS.USERS, user.uid);
    getDoc(userRef)
      .then(async (snap) => {
        if (!active) return;
        if (snap.exists()) {
          const remote = snap.data() as Record<string, unknown>;
          const nested = (remote.learner as Partial<LearnerState> | undefined) ?? {};
          skipNextRemoteWrite.current = true;
          setLearner((prev) => ({
            ...DEFAULT_LEARNER,
            ...prev,
            ...(remote as Partial<LearnerState>),
            ...nested,
            profileName:
              (remote.profileName as string) || user.displayName || prev.profileName,
            skillProfile: {
              ...DEFAULT_LEARNER.skillProfile,
              ...(nested.skillProfile || (remote.skillProfile as SkillProfileConfig) || {}),
            },
          }));
        } else {
          const seeded: LearnerState = {
            ...learner,
            profileName: user.displayName || learner.profileName,
            profileHandle:
              learner.profileHandle === 'dev_explorer' && user.email
                ? user.email.split('@')[0].replace(/[^a-zA-Z0-9_-]/g, '')
                : learner.profileHandle,
          };
          skipNextRemoteWrite.current = true;
          setLearner(seeded);
          await setDoc(
            userRef,
            {
              uid: user.uid,
              ...(user.email ? { email: user.email } : {}),
              displayName: seeded.profileName.slice(0, 120),
              profileName: seeded.profileName.slice(0, 80),
              profileHandle: seeded.profileHandle.slice(0, 80),
              targetRoleSlug: seeded.targetRoleSlug,
              theme: seeded.theme,
              xp: seeded.xp,
              streakDays: seeded.streakDays,
              lastActiveDate: seeded.lastActiveDate,
              favorites: seeded.favorites,
              subscribedRoadmaps: seeded.subscribedRoadmaps,
              progress: seeded.progress,
              notes: seeded.notes,
              projectProgress: seeded.projectProgress,
              quizScores: seeded.quizScores,
              pomodoroSessions: seeded.pomodoroSessions,
              learner: {
                longestStreak: seeded.longestStreak,
                preferredLang: seeded.preferredLang,
                courseProgress: seeded.courseProgress,
                personalizedTracks: seeded.personalizedTracks,
                skillProfile: seeded.skillProfile,
                newsletterTopics: seeded.newsletterTopics,
                onboardingDone: seeded.onboardingDone,
                activities: seeded.activities.slice(0, 40),
              },
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          );
        }
      })
      .catch(() => {
        // offline fallback gracefully keeps localStorage
      })
      .finally(() => {
        if (active) setSyncingCloud(false);
      });

    // Listen for user's personal custom roadmaps in Firestore
    const q = query(collection(db, COLLECTIONS.CUSTOM_ROADMAPS), where('ownerUid', '==', user.uid));
    const unsubCustom = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => {
          const raw = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            ownerUid: String(raw.ownerUid || user.uid),
            title: String(raw.title || 'Untitled Trail'),
            description: String(raw.description || ''),
            visibility: (raw.visibility as CustomPersonalRoadmap['visibility']) || 'private',
            nodes: Array.isArray(raw.nodes)
              ? (raw.nodes as CustomPersonalRoadmap['nodes'])
              : Array.isArray(raw.topics)
              ? (raw.topics as CustomPersonalRoadmap['nodes'])
              : [],
            updatedAt: String(raw.updatedAt || new Date().toISOString()),
          };
        });
        setPersonalRoadmaps(list);
      },
      () => {
        // ignore if offline
      }
    );

    return () => {
      active = false;
      unsubCustom();
    };
  }, [user?.uid]);

  // Persist locally + sync debounced to Firestore when signed in
  useEffect(() => {
    try {
      localStorage.setItem(LEARNER_KEY, JSON.stringify(learner));
    } catch {
      // ignore
    }

    if (!user?.uid) return;
    if (skipNextRemoteWrite.current) {
      skipNextRemoteWrite.current = false;
      return;
    }

    const t = window.setTimeout(() => {
      setDoc(
        doc(db, COLLECTIONS.USERS, user.uid),
        {
          uid: user.uid,
          ...(user.email ? { email: user.email } : {}),
          displayName: learner.profileName.slice(0, 120),
          profileName: learner.profileName.slice(0, 80),
          profileHandle: learner.profileHandle.slice(0, 80),
          targetRoleSlug: learner.targetRoleSlug,
          theme: learner.theme,
          xp: learner.xp,
          streakDays: learner.streakDays,
          lastActiveDate: learner.lastActiveDate,
          favorites: learner.favorites,
          subscribedRoadmaps: learner.subscribedRoadmaps,
          progress: learner.progress,
          notes: learner.notes,
          projectProgress: learner.projectProgress,
          quizScores: learner.quizScores,
          pomodoroSessions: learner.pomodoroSessions,
          learner: {
            longestStreak: learner.longestStreak,
            preferredLang: learner.preferredLang,
            courseProgress: learner.courseProgress,
            personalizedTracks: learner.personalizedTracks,
            skillProfile: learner.skillProfile,
            newsletterTopics: learner.newsletterTopics,
            onboardingDone: learner.onboardingDone,
            activities: learner.activities.slice(0, 40),
          },
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      ).catch(() => {
        // silent offline resilience
      });
    }, 550);

    return () => window.clearTimeout(t);
  }, [learner, user?.uid, user?.email]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_ROADMAPS_LOCAL_KEY, JSON.stringify(personalRoadmaps));
    } catch {
      // ignore
    }
  }, [personalRoadmaps]);

  useEffect(() => {
    const root = document.documentElement;
    if (learner.theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [learner.theme]);

  const recordActivity = useCallback(
    (evt: Omit<ActivityEvent, 'id' | 'createdAt' | 'uid'>) => {
      const item: ActivityEvent = {
        ...evt,
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        uid: user?.uid,
      };
      setLearner((prev) => ({
        ...prev,
        activities: [item, ...(prev.activities || [])].slice(0, 40),
      }));
      if (user?.uid) {
        addDoc(collection(db, COLLECTIONS.ACTIVITIES), {
          id: item.id,
          uid: user.uid,
          title: item.title.slice(0, 200),
          type: item.type,
          ...(item.roadmapSlug ? { roadmapSlug: item.roadmapSlug } : {}),
          createdAt: item.createdAt,
        }).catch(() => {});
      }
    },
    [user?.uid]
  );

  const setNodeStatus = useCallback(
    (roadmapSlug: string, nodeId: string, status: NodeStatus, nodeTitle?: string): number => {
      let earnedXp = 0;
      setLearner((prev) => {
        const existing = prev.progress[roadmapSlug]?.[nodeId] ?? 'pending';
        if (existing === status) return prev;
        if (status === 'done' && existing !== 'done') earnedXp = 25;
        else if (status === 'learning' && existing === 'pending') earnedXp = 10;

        const streak = bumpStreak(prev);
        const onboarding = new Set(prev.onboardingDone || []);
        const totalDoneAfter =
          Object.values(prev.progress).reduce(
            (acc, m) => acc + Object.values(m).filter((s) => s === 'done').length,
            0
          ) + (status === 'done' ? 1 : 0);
        if (totalDoneAfter >= 3) onboarding.add('mark-3-topics');

        return {
          ...prev,
          ...streak,
          xp: Math.max(0, prev.xp + earnedXp),
          onboardingDone: Array.from(onboarding),
          progress: {
            ...prev.progress,
            [roadmapSlug]: {
              ...(prev.progress[roadmapSlug] ?? {}),
              [nodeId]: status,
            },
          },
        };
      });

      if (status === 'done' || status === 'learning') {
        recordActivity({
          title: `${status === 'done' ? 'Completed' : 'Started'} "${nodeTitle || nodeId}"`,
          type: status,
          roadmapSlug,
        });
      }
      return earnedXp;
    },
    [recordActivity]
  );

  const getNodeStatus = useCallback(
    (roadmapSlug: string, nodeId: string): NodeStatus => {
      return learner.progress[roadmapSlug]?.[nodeId] ?? 'pending';
    },
    [learner.progress]
  );

  const toggleFavorite = useCallback((slug: string): boolean => {
    let added = false;
    setLearner((prev) => {
      const exists = prev.favorites.includes(slug);
      added = !exists;
      const onboarding = new Set(prev.onboardingDone || []);
      if (added) onboarding.add('pick-roadmap');
      return {
        ...prev,
        onboardingDone: Array.from(onboarding),
        favorites: exists ? prev.favorites.filter((f) => f !== slug) : [...prev.favorites, slug],
      };
    });
    return added;
  }, []);

  const toggleSubscribe = useCallback((slug: string): boolean => {
    let added = false;
    setLearner((prev) => {
      const exists = prev.subscribedRoadmaps.includes(slug);
      added = !exists;
      return {
        ...prev,
        subscribedRoadmaps: exists
          ? prev.subscribedRoadmaps.filter((s) => s !== slug)
          : [...prev.subscribedRoadmaps, slug],
      };
    });
    return added;
  }, []);

  const saveNote = useCallback((roadmapSlug: string, nodeId: string, text: string) => {
    setLearner((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [`${roadmapSlug}:${nodeId}`]: text,
      },
    }));
  }, []);

  const toggleProjectStep = useCallback((projectSlug: string, stepIndex: number) => {
    setLearner((prev) => {
      const cur = prev.projectProgress[projectSlug] ?? { checkedSteps: [] };
      const has = cur.checkedSteps.includes(stepIndex);
      const nextSteps = has
        ? cur.checkedSteps.filter((i) => i !== stepIndex)
        : [...cur.checkedSteps, stepIndex];
      const onboarding = new Set(prev.onboardingDone || []);
      if (!has) onboarding.add('start-project');
      return {
        ...prev,
        onboardingDone: Array.from(onboarding),
        xp: prev.xp + (has ? 0 : 10),
        projectProgress: {
          ...prev.projectProgress,
          [projectSlug]: { ...cur, checkedSteps: nextSteps },
        },
      };
    });
  }, []);

  const saveProjectRepo = useCallback((projectSlug: string, repoUrl: string) => {
    setLearner((prev) => {
      const cur = prev.projectProgress[projectSlug] ?? { checkedSteps: [] };
      return {
        ...prev,
        projectProgress: {
          ...prev.projectProgress,
          [projectSlug]: { ...cur, repoUrl },
        },
      };
    });
  }, []);

  const toggleProjectDone = useCallback(
    (projectSlug: string): boolean => {
      let nowDone = false;
      setLearner((prev) => {
        const cur = prev.projectProgress[projectSlug] ?? { checkedSteps: [] };
        nowDone = !cur.completed;
        return {
          ...prev,
          ...bumpStreak(prev),
          xp: prev.xp + (nowDone ? 100 : 0),
          projectProgress: {
            ...prev.projectProgress,
            [projectSlug]: { ...cur, completed: nowDone },
          },
        };
      });
      if (nowDone) {
        recordActivity({ title: `Completed project "${projectSlug}"`, type: 'project' });
      }
      return nowDone;
    },
    [recordActivity]
  );

  const recordQuizScore = useCallback(
    (bankSlug: string, score: number, total: number): number => {
      const xpGain = score * 15;
      setLearner((prev) => {
        const existing = prev.quizScores[bankSlug];
        const onboarding = new Set(prev.onboardingDone || []);
        onboarding.add('take-quiz');
        return {
          ...prev,
          ...bumpStreak(prev),
          xp: prev.xp + xpGain,
          onboardingDone: Array.from(onboarding),
          quizScores: {
            ...prev.quizScores,
            [bankSlug]: {
              bestScore: existing ? Math.max(existing.bestScore, score) : score,
              total,
              lastAttempt: new Date().toISOString(),
            },
          },
        };
      });
      recordActivity({ title: `Scored ${score}/${total} on ${bankSlug} quiz`, type: 'quiz' });
      return xpGain;
    },
    [recordActivity]
  );

  const toggleCourseLesson = useCallback(
    (courseSlug: string, lessonSlug: string): boolean => {
      let completedNow = false;
      setLearner((prev) => {
        const list = prev.courseProgress?.[courseSlug] ?? [];
        const has = list.includes(lessonSlug);
        completedNow = !has;
        const nextList = has ? list.filter((s) => s !== lessonSlug) : [...list, lessonSlug];
        return {
          ...prev,
          ...bumpStreak(prev),
          xp: prev.xp + (completedNow ? 20 : 0),
          courseProgress: {
            ...(prev.courseProgress || {}),
            [courseSlug]: nextList,
          },
        };
      });
      if (completedNow) {
        recordActivity({ title: `Completed lesson "${lessonSlug}"`, type: 'course', roadmapSlug: courseSlug });
      }
      return completedNow;
    },
    [recordActivity]
  );

  const logPomodoro = useCallback(
    (minutes: number, topicTitle?: string): number => {
      const xpGain = Math.max(10, minutes);
      setLearner((prev) => {
        const onboarding = new Set(prev.onboardingDone || []);
        onboarding.add('run-pomodoro');
        return {
          ...prev,
          ...bumpStreak(prev),
          xp: prev.xp + xpGain,
          onboardingDone: Array.from(onboarding),
          pomodoroSessions: [
            { date: new Date().toISOString(), minutes, topicTitle },
            ...prev.pomodoroSessions.slice(0, 49),
          ],
        };
      });
      recordActivity({ title: `Finished ${minutes}m focus sprint`, type: 'pomodoro' });
      return xpGain;
    },
    [recordActivity]
  );

  const toggleTheme = useCallback(() => {
    setLearner((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setPreferredLang = useCallback((lang: PreferredLanguage) => {
    setLearner((prev) => ({ ...prev, preferredLang: lang }));
  }, []);

  const updateProfile = useCallback((name: string, handle: string, targetRoleSlug: string) => {
    const cleanHandle = handle.trim().replace(/^@+/, '').replace(/[^a-zA-Z0-9_-]/g, '') || 'explorer';
    setLearner((prev) => ({
      ...prev,
      profileName: name.trim() || 'Explorer',
      profileHandle: cleanHandle,
      targetRoleSlug,
    }));
  }, []);

  const saveSkillProfile = useCallback(
    async (partial: Partial<SkillProfileConfig>) => {
      let nextLearnerSnapshot: LearnerState | null = null;
      setLearner((prev) => {
        const next = {
          ...prev,
          skillProfile: { ...prev.skillProfile, ...partial },
        };
        nextLearnerSnapshot = next;
        return next;
      });
      if (user?.uid && nextLearnerSnapshot) {
        const snapState = nextLearnerSnapshot as LearnerState;
        const cleanHandle = (snapState.profileHandle || user.uid)
          .toLowerCase()
          .replace(/[^a-z0-9._-]/g, '') || user.uid.toLowerCase();
        const doneCount = Object.values(snapState.progress).reduce(
          (acc, m) => acc + Object.values(m).filter((s) => s === 'done').length,
          0
        );
        const normalizeHttpUrl = (raw?: string) => {
          const t = (raw || '').trim();
          if (!t) return '';
          return /^https?:\/\//i.test(t) ? t : `https://${t}`;
        };
        const profileRef = doc(db, COLLECTIONS.PUBLIC_PROFILES, cleanHandle);
        if (snapState.skillProfile.publicProfile) {
          await setDoc(
            profileRef,
            {
              uid: user.uid,
              handle: cleanHandle,
              profileHandle: cleanHandle,
              profileName: snapState.profileName.slice(0, 80),
              headline: (snapState.skillProfile.headline || '').slice(0, 300),
              githubUrl: normalizeHttpUrl(snapState.skillProfile.github),
              linkedinUrl: normalizeHttpUrl(snapState.skillProfile.linkedin),
              websiteUrl: normalizeHttpUrl(snapState.skillProfile.website),
              xp: snapState.xp,
              streakDays: snapState.streakDays,
              doneCount,
              targetRoleSlug: snapState.targetRoleSlug,
              favorites: snapState.favorites.slice(0, 100),
              stats: {
                twitter: (snapState.skillProfile.twitter || '').slice(0, 120),
                availableForHire: Boolean(snapState.skillProfile.availableForHire),
              },
              isPublic: true,
              published: true,
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          );
        } else {
          await deleteDoc(profileRef).catch(() => {});
        }
      }
    },
    [user?.uid]
  );

  const setRoadmapPersonalization = useCallback((slug: string, level: string, goal: string) => {
    setLearner((prev) => ({
      ...prev,
      personalizedTracks: {
        ...(prev.personalizedTracks || {}),
        [slug]: { level, goal },
      },
    }));
  }, []);

  const toggleOnboardingStep = useCallback((stepId: string) => {
    setLearner((prev) => {
      const cur = new Set(prev.onboardingDone || []);
      if (cur.has(stepId)) cur.delete(stepId);
      else cur.add(stepId);
      return { ...prev, onboardingDone: Array.from(cur) };
    });
  }, []);

  const setNewsletterTopics = useCallback((topics: string[]) => {
    setLearner((prev) => ({ ...prev, newsletterTopics: topics }));
  }, []);

  const upsertPersonalRoadmap = useCallback(
    async (rm: CustomPersonalRoadmap) => {
      const item: CustomPersonalRoadmap = {
        id: rm.id,
        ownerUid: user?.uid || 'local-user',
        title: rm.title.slice(0, 140) || 'My Custom Trail',
        description: (rm.description || '').slice(0, 1000),
        visibility: rm.visibility,
        nodes: (rm.nodes || []).slice(0, 500),
        updatedAt: new Date().toISOString(),
      };
      setPersonalRoadmaps((prev) => {
        const exists = prev.some((p) => p.id === item.id);
        return exists ? prev.map((p) => (p.id === item.id ? item : p)) : [item, ...prev];
      });
      if (user?.uid) {
        await setDoc(doc(db, COLLECTIONS.CUSTOM_ROADMAPS, item.id), item, { merge: true });
      }
    },
    [user?.uid]
  );

  const deletePersonalRoadmap = useCallback(
    async (id: string) => {
      setPersonalRoadmaps((prev) => prev.filter((p) => p.id !== id));
      if (user?.uid) {
        await deleteDoc(doc(db, COLLECTIONS.CUSTOM_ROADMAPS, id)).catch(() => {});
      }
    },
    [user?.uid]
  );

  const importLearnerJson = useCallback((raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw) as LearnerState;
      if (!parsed || typeof parsed.xp !== 'number') return false;
      setLearner({ ...DEFAULT_LEARNER, ...parsed });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetLearnerProgress = useCallback(() => {
    setLearner(DEFAULT_LEARNER);
  }, []);

  return (
    <LearnerContext.Provider
      value={{
        learner,
        personalRoadmaps,
        syncingCloud,
        setNodeStatus,
        getNodeStatus,
        toggleFavorite,
        toggleSubscribe,
        saveNote,
        toggleProjectStep,
        saveProjectRepo,
        toggleProjectDone,
        recordQuizScore,
        toggleCourseLesson,
        logPomodoro,
        toggleTheme,
        setPreferredLang,
        updateProfile,
        saveSkillProfile,
        setRoadmapPersonalization,
        toggleOnboardingStep,
        setNewsletterTopics,
        upsertPersonalRoadmap,
        deletePersonalRoadmap,
        importLearnerJson,
        resetLearnerProgress,
      }}
    >
      {children}
    </LearnerContext.Provider>
  );
}

export function useLearner() {
  const ctx = useContext(LearnerContext);
  if (!ctx) throw new Error('useLearner must be used within LearnerProvider');
  return ctx;
}
