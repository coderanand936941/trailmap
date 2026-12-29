import type { CmsCatalog } from '../types/trailmap';

const GH_PAT_STORAGE_KEY = 'trailmap_gh_pat_local';

export function getStoredGithubPat(): string {
  try {
    return localStorage.getItem(GH_PAT_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredGithubPat(token: string) {
  try {
    if (token.trim()) localStorage.setItem(GH_PAT_STORAGE_KEY, token.trim());
    else localStorage.removeItem(GH_PAT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function parseGithubRepoSlug(repoUrl: string): { owner: string; repo: string } {
  const m = repoUrl.match(/github\.com\/([^/]+)\/([^/#?]+)/i);
  if (m) {
    return { owner: m[1], repo: m[2].replace(/\.git$/i, '') };
  }
  return { owner: 'coderanand936941', repo: 'trailmap' };
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

export async function publishCatalogToGitHub(params: {
  owner: string;
  repo: string;
  branch?: string;
  filePath?: string;
  token: string;
  catalog: CmsCatalog;
}): Promise<{ commitUrl: string }> {
  const branch = params.branch || 'main';
  const filePath = params.filePath || 'public/data/cms-seed.json';
  const apiUrl = `https://api.github.com/repos/${params.owner}/${params.repo}/contents/${filePath}`;

  const headers = {
    Authorization: `Bearer ${params.token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };

  // Get existing file SHA if present
  let existingSha: string | undefined;
  const getRes = await fetch(`${apiUrl}?ref=${branch}`, { headers });
  if (getRes.ok) {
    const json = await getRes.json();
    existingSha = json.sha;
  } else if (getRes.status !== 404) {
    const errText = await getRes.text();
    throw new Error(`GitHub lookup failed (${getRes.status}): ${errText}`);
  }

  const payload = {
    message: `cms: publish TrailMap updates (${new Date().toISOString().slice(0, 16)})`,
    content: utf8ToBase64(JSON.stringify(params.catalog, null, 2)),
    branch,
    ...(existingSha ? { sha: existingSha } : {}),
  };

  const putRes = await fetch(apiUrl, {
    method: 'PUT',
    headers,
    body: JSON.stringify(payload),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    throw new Error(`GitHub commit failed (${putRes.status}): ${errText}`);
  }

  const putJson = await putRes.json();
  return {
    commitUrl: putJson.commit?.html_url || `https://github.com/${params.owner}/${params.repo}`,
  };
}
