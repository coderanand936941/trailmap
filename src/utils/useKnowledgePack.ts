import { useEffect, useState } from 'react';
import type {
  CourseBilingualExtra,
  GuideBilingualExtra,
  ProjectBilingualExtra,
  TopicDeepDive,
  VerifiedVideoRef,
} from '../types/trailmap';

const topicPackCache: Record<string, Record<string, TopicDeepDive>> = {};
let guidesCache: Record<string, GuideBilingualExtra> | null = null;
let projectsCache: Record<string, ProjectBilingualExtra> | null = null;
let coursesCache: Record<string, CourseBilingualExtra> | null = null;

const TOPIC_OVERRIDES_KEY = 'trailmap_topic_overrides_v1';

export function getTopicOverrides(): Record<string, TopicDeepDive> {
  try {
    const raw = localStorage.getItem(TOPIC_OVERRIDES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, TopicDeepDive>) : {};
  } catch {
    return {};
  }
}

export function saveTopicArticleOverride(roadmapSlug: string, nodeId: string, article: TopicDeepDive) {
  const all = getTopicOverrides();
  all[`${roadmapSlug}:${nodeId}`] = article;
  try {
    localStorage.setItem(TOPIC_OVERRIDES_KEY, JSON.stringify(all));
  } catch {
    // quota safety
  }
}

export function parseYouTubeVideo(rawUrl: string, title = 'Custom Video', channel = 'Community', lang: 'en' | 'hi' = 'en'): VerifiedVideoRef | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  let id = '';
  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  const embedMatch = trimmed.match(/youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (watchMatch) id = watchMatch[1];
  else if (shortMatch) id = shortMatch[1];
  else if (embedMatch) id = embedMatch[1];
  else if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) id = trimmed;
  if (!id) return null;
  return {
    videoId: id,
    url: `https://www.youtube.com/watch?v=${id}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
    title,
    channel,
    lang,
  };
}

export async function fetchTopicPack(roadmapSlug: string): Promise<Record<string, TopicDeepDive> | null> {
  if (!roadmapSlug) return null;
  if (topicPackCache[roadmapSlug]) return topicPackCache[roadmapSlug];
  try {
    const base = import.meta.env.BASE_URL || '/';
    const res = await fetch(`${base}data/topics/${encodeURIComponent(roadmapSlug)}.json`);
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, TopicDeepDive>;
    topicPackCache[roadmapSlug] = data;
    return data;
  } catch {
    return null;
  }
}

export function useTopicDeepDive(roadmapSlug?: string, nodeId?: string) {
  const [pack, setPack] = useState<Record<string, TopicDeepDive> | null>(() =>
    roadmapSlug && topicPackCache[roadmapSlug] ? topicPackCache[roadmapSlug] : null
  );
  const [loading, setLoading] = useState<boolean>(Boolean(roadmapSlug && !topicPackCache[roadmapSlug]));

  useEffect(() => {
    if (!roadmapSlug) return;
    let active = true;
    if (topicPackCache[roadmapSlug]) {
      setPack(topicPackCache[roadmapSlug]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchTopicPack(roadmapSlug).then((loaded) => {
      if (!active) return;
      setPack(loaded);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [roadmapSlug]);

  const override = roadmapSlug && nodeId ? getTopicOverrides()[`${roadmapSlug}:${nodeId}`] : undefined;
  const article = override || (pack && nodeId ? pack[nodeId] : undefined);
  return { article, loading, pack };
}

export function useBilingualGuides() {
  const [data, setData] = useState<Record<string, GuideBilingualExtra> | null>(() => guidesCache);
  useEffect(() => {
    if (guidesCache) return;
    let active = true;
    fetch(`${import.meta.env.BASE_URL || '/'}data/guides-bilingual.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (active && j) {
          guidesCache = j;
          setData(j);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return data;
}

export function useBilingualProjects() {
  const [data, setData] = useState<Record<string, ProjectBilingualExtra> | null>(() => projectsCache);
  useEffect(() => {
    if (projectsCache) return;
    let active = true;
    fetch(`${import.meta.env.BASE_URL || '/'}data/projects-bilingual.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (active && j) {
          projectsCache = j;
          setData(j);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return data;
}

export function useBilingualCourses() {
  const [data, setData] = useState<Record<string, CourseBilingualExtra> | null>(() => coursesCache);
  useEffect(() => {
    if (coursesCache) return;
    let active = true;
    fetch(`${import.meta.env.BASE_URL || '/'}data/courses-bilingual.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (active && j) {
          coursesCache = j;
          setData(j);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return data;
}
