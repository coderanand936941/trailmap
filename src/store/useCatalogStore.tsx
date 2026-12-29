import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  ChangelogItem,
  CmsCatalog,
  CustomPage,
  Guide,
  ProjectIdea,
  QuestionBank,
  Roadmap,
  SiteSettings,
  VideoSlot,
} from '../types/trailmap';
import { INITIAL_CMS_CATALOG } from '../data/seedCatalog';

const CMS_STORAGE_KEY = 'trailmap_cms_override_v1';
const CMS_CHANNEL_NAME = 'trailmap-cms-sync';

interface CatalogContextValue {
  catalog: CmsCatalog;
  hasLocalOverrides: boolean;
  updateSettings: (partial: Partial<SiteSettings>) => void;
  upsertRoadmap: (roadmap: Roadmap) => void;
  deleteRoadmap: (slug: string) => void;
  upsertGuide: (guide: Guide) => void;
  deleteGuide: (slug: string) => void;
  upsertProject: (project: ProjectIdea) => void;
  deleteProject: (slug: string) => void;
  upsertQuestionBank: (bank: QuestionBank) => void;
  deleteQuestionBank: (slug: string) => void;
  upsertVideoSlot: (slot: VideoSlot) => void;
  deleteVideoSlot: (id: string) => void;
  upsertCustomPage: (page: CustomPage) => void;
  deleteCustomPage: (slug: string) => void;
  addChangelog: (item: ChangelogItem) => void;
  deleteChangelog: (id: string) => void;
  importCatalogJson: (jsonText: string) => { ok: boolean; error?: string };
  resetToSeed: () => void;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

function loadInitialCatalog(): { data: CmsCatalog; hasLocal: boolean } {
  try {
    const raw = localStorage.getItem(CMS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CmsCatalog;
      if (
        parsed &&
        Array.isArray(parsed.roadmaps) &&
        parsed.settings &&
        (parsed.version ?? 1) >= INITIAL_CMS_CATALOG.version
      ) {
        return { data: parsed, hasLocal: true };
      }
    }
  } catch {
    // Fall back to bundled seed
  }
  return { data: INITIAL_CMS_CATALOG, hasLocal: false };
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const initial = loadInitialCatalog();
  const [catalog, setCatalog] = useState<CmsCatalog>(initial.data);
  const [hasLocalOverrides, setHasLocalOverrides] = useState<boolean>(initial.hasLocal);

  // Check remote cms-seed.json if no local overrides exist (allows GitHub Auto-Publish updates to appear globally)
  useEffect(() => {
    if (hasLocalOverrides) return;
    let active = true;
    const base = import.meta.env.BASE_URL || '/';
    fetch(`${base}data/cms-seed.json?t=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((remote: CmsCatalog | null) => {
        if (active && remote && Array.isArray(remote.roadmaps) && remote.settings) {
          setCatalog(remote);
        }
      })
      .catch(() => {
        // Bundled seed remains active
      });
    return () => {
      active = false;
    };
  }, [hasLocalOverrides]);

  // Listen for live cross-tab updates from /admin
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CMS_STORAGE_KEY && e.newValue) {
        try {
          setCatalog(JSON.parse(e.newValue));
          setHasLocalOverrides(true);
        } catch {
          // ignore
        }
      } else if (e.key === CMS_STORAGE_KEY && !e.newValue) {
        setCatalog(INITIAL_CMS_CATALOG);
        setHasLocalOverrides(false);
      }
    };
    window.addEventListener('storage', onStorage);

    let bc: BroadcastChannel | null = null;
    if ('BroadcastChannel' in window) {
      bc = new BroadcastChannel(CMS_CHANNEL_NAME);
      bc.onmessage = (ev) => {
        if (ev.data?.type === 'CMS_UPDATED' && ev.data.payload) {
          setCatalog(ev.data.payload);
          setHasLocalOverrides(true);
        } else if (ev.data?.type === 'CMS_RESET') {
          setCatalog(INITIAL_CMS_CATALOG);
          setHasLocalOverrides(false);
        }
      };
    }

    return () => {
      window.removeEventListener('storage', onStorage);
      bc?.close();
    };
  }, []);

  const commitLocal = useCallback((updater: (prev: CmsCatalog) => CmsCatalog) => {
    setCatalog((prev) => {
      const next: CmsCatalog = {
        ...updater(prev),
        updatedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(next));
        setHasLocalOverrides(true);
        if ('BroadcastChannel' in window) {
          const bc = new BroadcastChannel(CMS_CHANNEL_NAME);
          bc.postMessage({ type: 'CMS_UPDATED', payload: next });
          bc.close();
        }
      } catch {
        // storage quota safety
      }
      return next;
    });
  }, []);

  const updateSettings = useCallback(
    (partial: Partial<SiteSettings>) =>
      commitLocal((prev) => ({ ...prev, settings: { ...prev.settings, ...partial } })),
    [commitLocal]
  );

  const upsertRoadmap = useCallback(
    (roadmap: Roadmap) =>
      commitLocal((prev) => {
        const exists = prev.roadmaps.some((r) => r.slug === roadmap.slug);
        return {
          ...prev,
          roadmaps: exists
            ? prev.roadmaps.map((r) => (r.slug === roadmap.slug ? roadmap : r))
            : [roadmap, ...prev.roadmaps],
        };
      }),
    [commitLocal]
  );

  const deleteRoadmap = useCallback(
    (slug: string) =>
      commitLocal((prev) => ({
        ...prev,
        roadmaps: prev.roadmaps.filter((r) => r.slug !== slug),
      })),
    [commitLocal]
  );

  const upsertGuide = useCallback(
    (guide: Guide) =>
      commitLocal((prev) => {
        const exists = prev.guides.some((g) => g.slug === guide.slug);
        return {
          ...prev,
          guides: exists
            ? prev.guides.map((g) => (g.slug === guide.slug ? guide : g))
            : [guide, ...prev.guides],
        };
      }),
    [commitLocal]
  );

  const deleteGuide = useCallback(
    (slug: string) =>
      commitLocal((prev) => ({ ...prev, guides: prev.guides.filter((g) => g.slug !== slug) })),
    [commitLocal]
  );

  const upsertProject = useCallback(
    (project: ProjectIdea) =>
      commitLocal((prev) => {
        const exists = prev.projects.some((p) => p.slug === project.slug);
        return {
          ...prev,
          projects: exists
            ? prev.projects.map((p) => (p.slug === project.slug ? project : p))
            : [project, ...prev.projects],
        };
      }),
    [commitLocal]
  );

  const deleteProject = useCallback(
    (slug: string) =>
      commitLocal((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.slug !== slug),
      })),
    [commitLocal]
  );

  const upsertQuestionBank = useCallback(
    (bank: QuestionBank) =>
      commitLocal((prev) => {
        const exists = prev.questionBanks.some((q) => q.slug === bank.slug);
        return {
          ...prev,
          questionBanks: exists
            ? prev.questionBanks.map((q) => (q.slug === bank.slug ? bank : q))
            : [bank, ...prev.questionBanks],
        };
      }),
    [commitLocal]
  );

  const deleteQuestionBank = useCallback(
    (slug: string) =>
      commitLocal((prev) => ({
        ...prev,
        questionBanks: prev.questionBanks.filter((q) => q.slug !== slug),
      })),
    [commitLocal]
  );

  const upsertVideoSlot = useCallback(
    (slot: VideoSlot) =>
      commitLocal((prev) => {
        const exists = prev.videoSlots.some((v) => v.id === slot.id);
        return {
          ...prev,
          videoSlots: exists
            ? prev.videoSlots.map((v) => (v.id === slot.id ? slot : v))
            : [slot, ...prev.videoSlots],
        };
      }),
    [commitLocal]
  );

  const deleteVideoSlot = useCallback(
    (id: string) =>
      commitLocal((prev) => ({
        ...prev,
        videoSlots: prev.videoSlots.filter((v) => v.id !== id),
      })),
    [commitLocal]
  );

  const upsertCustomPage = useCallback(
    (page: CustomPage) =>
      commitLocal((prev) => {
        const exists = prev.customPages.some((p) => p.slug === page.slug);
        return {
          ...prev,
          customPages: exists
            ? prev.customPages.map((p) => (p.slug === page.slug ? page : p))
            : [page, ...prev.customPages],
        };
      }),
    [commitLocal]
  );

  const deleteCustomPage = useCallback(
    (slug: string) =>
      commitLocal((prev) => ({
        ...prev,
        customPages: prev.customPages.filter((p) => p.slug !== slug),
      })),
    [commitLocal]
  );

  const addChangelog = useCallback(
    (item: ChangelogItem) =>
      commitLocal((prev) => ({
        ...prev,
        changelog: [item, ...prev.changelog],
      })),
    [commitLocal]
  );

  const deleteChangelog = useCallback(
    (id: string) =>
      commitLocal((prev) => ({
        ...prev,
        changelog: prev.changelog.filter((c) => c.id !== id),
      })),
    [commitLocal]
  );

  const importCatalogJson = useCallback(
    (jsonText: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(jsonText) as CmsCatalog;
        if (!parsed || !Array.isArray(parsed.roadmaps) || !parsed.settings) {
          return { ok: false, error: 'Invalid TrailMap CMS JSON structure.' };
        }
        commitLocal(() => parsed);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON syntax.' };
      }
    },
    [commitLocal]
  );

  const resetToSeed = useCallback(() => {
    localStorage.removeItem(CMS_STORAGE_KEY);
    setCatalog(INITIAL_CMS_CATALOG);
    setHasLocalOverrides(false);
    if ('BroadcastChannel' in window) {
      const bc = new BroadcastChannel(CMS_CHANNEL_NAME);
      bc.postMessage({ type: 'CMS_RESET' });
      bc.close();
    }
  }, []);

  return (
    <CatalogContext.Provider
      value={{
        catalog,
        hasLocalOverrides,
        updateSettings,
        upsertRoadmap,
        deleteRoadmap,
        upsertGuide,
        deleteGuide,
        upsertProject,
        deleteProject,
        upsertQuestionBank,
        deleteQuestionBank,
        upsertVideoSlot,
        deleteVideoSlot,
        upsertCustomPage,
        deleteCustomPage,
        addChangelog,
        deleteChangelog,
        importCatalogJson,
        resetToSeed,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider');
  return ctx;
}
