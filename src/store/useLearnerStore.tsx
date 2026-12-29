import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { LearnerState, NodeStatus } from '../types/trailmap';

const LEARNER_KEY = 'trailmap_learner_v1';

const todayKey = () => new Date().toISOString().slice(0, 10);

const DEFAULT_LEARNER: LearnerState = {
  profileName: 'Explorer',
  profileHandle: '@dev_explorer',
  targetRoleSlug: 'frontend',
  theme: 'light',
  xp: 50,
  streakDays: 1,
  lastActiveDate: todayKey(),
  favorites: ['frontend', 'react', 'system-design'],
  subscribedRoadmaps: ['frontend'],
  progress: {},
  notes: {},
  projectProgress: {},
  quizScores: {},
  pomodoroSessions: [],
};

interface LearnerContextValue {
  learner: LearnerState;
  setNodeStatus: (roadmapSlug: string, nodeId: string, status: NodeStatus) => number;
  getNodeStatus: (roadmapSlug: string, nodeId: string) => NodeStatus;
  toggleFavorite: (slug: string) => boolean;
  toggleSubscribe: (slug: string) => boolean;
  saveNote: (roadmapSlug: string, nodeId: string, text: string) => void;
  toggleProjectStep: (projectSlug: string, stepIndex: number) => void;
  saveProjectRepo: (projectSlug: string, repoUrl: string) => void;
  toggleProjectDone: (projectSlug: string) => boolean;
  recordQuizScore: (bankSlug: string, score: number, total: number) => number;
  logPomodoro: (minutes: number, topicTitle?: string) => number;
  toggleTheme: () => void;
  updateProfile: (name: string, handle: string, targetRoleSlug: string) => void;
  importLearnerJson: (raw: string) => boolean;
  resetLearnerProgress: () => void;
}

const LearnerContext = createContext<LearnerContextValue | null>(null);

function bumpStreak(state: LearnerState): { streakDays: number; lastActiveDate: string } {
  const today = todayKey();
  if (state.lastActiveDate === today) {
    return { streakDays: state.streakDays, lastActiveDate: today };
  }
  const prev = new Date(state.lastActiveDate);
  const now = new Date(today);
  const diffDays = Math.round((now.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) {
    return { streakDays: state.streakDays + 1, lastActiveDate: today };
  }
  return { streakDays: 1, lastActiveDate: today };
}

export function LearnerProvider({ children }: { children: React.ReactNode }) {
  const [learner, setLearner] = useState<LearnerState>(() => {
    try {
      const saved = localStorage.getItem(LEARNER_KEY);
      if (saved) {
        return { ...DEFAULT_LEARNER, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return DEFAULT_LEARNER;
  });

  useEffect(() => {
    try {
      localStorage.setItem(LEARNER_KEY, JSON.stringify(learner));
    } catch {
      // ignore
    }
  }, [learner]);

  useEffect(() => {
    const root = document.documentElement;
    if (learner.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [learner.theme]);

  const setNodeStatus = useCallback((roadmapSlug: string, nodeId: string, status: NodeStatus): number => {
    let earnedXp = 0;
    setLearner((prev) => {
      const existing = prev.progress[roadmapSlug]?.[nodeId] ?? 'pending';
      if (existing === status) return prev;
      if (status === 'done' && existing !== 'done') earnedXp = 25;
      else if (status === 'learning' && existing === 'pending') earnedXp = 10;

      const streak = bumpStreak(prev);
      return {
        ...prev,
        ...streak,
        xp: Math.max(0, prev.xp + earnedXp),
        progress: {
          ...prev.progress,
          [roadmapSlug]: {
            ...(prev.progress[roadmapSlug] ?? {}),
            [nodeId]: status,
          },
        },
      };
    });
    return earnedXp;
  }, []);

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
      return {
        ...prev,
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
      return {
        ...prev,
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

  const toggleProjectDone = useCallback((projectSlug: string): boolean => {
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
    return nowDone;
  }, []);

  const recordQuizScore = useCallback((bankSlug: string, score: number, total: number): number => {
    const xpGain = score * 15;
    setLearner((prev) => {
      const existing = prev.quizScores[bankSlug];
      return {
        ...prev,
        ...bumpStreak(prev),
        xp: prev.xp + xpGain,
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
    return xpGain;
  }, []);

  const logPomodoro = useCallback((minutes: number, topicTitle?: string): number => {
    const xpGain = Math.max(10, minutes);
    setLearner((prev) => ({
      ...prev,
      ...bumpStreak(prev),
      xp: prev.xp + xpGain,
      pomodoroSessions: [
        { date: new Date().toISOString(), minutes, topicTitle },
        ...prev.pomodoroSessions.slice(0, 49),
      ],
    }));
    return xpGain;
  }, []);

  const toggleTheme = useCallback(() => {
    setLearner((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const updateProfile = useCallback((name: string, handle: string, targetRoleSlug: string) => {
    setLearner((prev) => ({
      ...prev,
      profileName: name.trim() || 'Explorer',
      profileHandle: handle.trim() || '@dev_explorer',
      targetRoleSlug,
    }));
  }, []);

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
        setNodeStatus,
        getNodeStatus,
        toggleFavorite,
        toggleSubscribe,
        saveNote,
        toggleProjectStep,
        saveProjectRepo,
        toggleProjectDone,
        recordQuizScore,
        logPomodoro,
        toggleTheme,
        updateProfile,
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
