import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { Flame, Award, ExternalLink } from 'lucide-react';
import { db, COLLECTIONS } from '../config/firebase';
import { useLearner } from '../store/useLearnerStore';

interface PublicProfileData {
  handle: string;
  profileName: string;
  headline?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  websiteUrl?: string;
  xp: number;
  streakDays: number;
  doneCount: number;
  targetRoleSlug: string;
  favorites: string[];
  isPublic?: boolean;
  stats?: {
    twitter?: string;
    availableForHire?: boolean;
  };
}

export function PublicProfilePage() {
  const { handle = '' } = useParams<{ handle: string }>();
  const { learner } = useLearner();
  const [profile, setProfile] = useState<PublicProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const key = handle.toLowerCase();
    getDoc(doc(db, COLLECTIONS.PUBLIC_PROFILES, key))
      .then((snap) => {
        if (!active) return;
        if (snap.exists()) {
          const data = snap.data() as PublicProfileData;
          if (data.isPublic !== false) setProfile(data);
        } else if (key === learner.profileHandle.toLowerCase() && learner.skillProfile?.publicProfile) {
          const doneCount = Object.values(learner.progress).reduce(
            (acc, m) => acc + Object.values(m).filter((s) => s === 'done').length,
            0
          );
          const norm = (u?: string) => (u?.trim() ? (/^https?:\/\//i.test(u) ? u.trim() : `https://${u.trim()}`) : '');
          setProfile({
            handle: key,
            profileName: learner.profileName,
            headline: learner.skillProfile.headline,
            githubUrl: norm(learner.skillProfile.github),
            linkedinUrl: norm(learner.skillProfile.linkedin),
            websiteUrl: norm(learner.skillProfile.website),
            xp: learner.xp,
            streakDays: learner.streakDays,
            doneCount,
            targetRoleSlug: learner.targetRoleSlug,
            favorites: learner.favorites,
            isPublic: true,
            stats: {
              twitter: learner.skillProfile.twitter,
              availableForHire: learner.skillProfile.availableForHire,
            },
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [handle, learner]);

  if (loading) {
    return <div className="p-16 text-center text-sm font-bold">Loading Skill Profile...</div>;
  }

  if (!profile) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-3">
        <h1 className="text-2xl font-extrabold font-casual">Skill Profile Not Public or Not Found</h1>
        <p className="text-sm text-slate-500">
          Enable "Make Skill Profile Public" inside Account → Profile to share your profile URL.
        </p>
        <Link to="/account/update-profile" className="inline-block rounded-xl bg-slate-900 text-yellow-300 px-5 py-2 text-xs font-bold">
          Open Profile Settings
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4">
      <div className="max-w-3xl mx-auto rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-7 space-y-5 shadow-[5px_5px_0px_0px_#0f172a]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold font-casual">{profile.profileName}</h1>
            <p className="text-xs font-mono-code text-slate-500">@{profile.handle}</p>
            {profile.headline && (
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{profile.headline}</p>
            )}
          </div>
          {profile.stats?.availableForHire && (
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
              Available for Hire
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-3 text-xs font-bold">
          <span className="rounded-xl bg-amber-100 text-amber-900 px-3 py-1.5 inline-flex items-center gap-1">
            <Flame className="h-4 w-4 text-amber-600" /> {profile.streakDays}d Streak
          </span>
          <span className="rounded-xl bg-slate-900 text-yellow-300 px-3 py-1.5 inline-flex items-center gap-1">
            <Award className="h-4 w-4" /> {profile.xp} XP
          </span>
          <span className="rounded-xl bg-emerald-100 text-emerald-800 px-3 py-1.5">
            {profile.doneCount} Topics Done
          </span>
        </div>

        <div className="flex flex-wrap gap-3 text-xs font-bold">
          {profile.githubUrl && (
            <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-600 hover:underline">
              GitHub <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          {profile.linkedinUrl && (
            <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-600 hover:underline">
              LinkedIn <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          {profile.websiteUrl && (
            <a href={profile.websiteUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-600 hover:underline">
              Website <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
          <h2 className="font-bold text-sm mb-2">Followed Trails</h2>
          <div className="flex flex-wrap gap-2">
            {profile.favorites.map((slug) => (
              <Link key={slug} to={`/r/${slug}`} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">
                {slug}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
