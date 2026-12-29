import type { CmsCatalog, LearnerState, NodeStatus, Roadmap } from '../types/trailmap';
import { computeRoadmapLayout } from './diagramLayout';

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeXml(str: string) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function downloadRoadmapSvg(roadmap: Roadmap, statuses: Record<string, NodeStatus>) {
  const layout = computeRoadmapLayout(roadmap.nodes);
  const totalHeight = layout.height + 90;

  const edgesXml = layout.edges
    .map((e) =>
      e.kind === 'spine'
        ? `<path d="${e.d}" fill="none" stroke="#2b78e4" stroke-width="3.5" stroke-linecap="round"/>`
        : `<path d="${e.d}" fill="none" stroke="#2b78e4" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/>`
    )
    .join('\n');

  const groupsXml = layout.groupBoxes
    .map(
      (gb) => `
      <rect x="${gb.x}" y="${gb.y}" width="${gb.w}" height="${gb.h}" rx="6" fill="#ffffff" stroke="#000000" stroke-width="2.4"/>
      ${gb.subHeaders
        .map(
          (sh, i) =>
            `<text x="${sh.x}" y="${sh.y}" text-anchor="middle" font-family="'Balsamiq Sans', sans-serif" font-size="${
              i === 0 ? '15.5' : '13'
            }" font-weight="700" fill="#0f172a">${escapeXml(sh.text)}</text>`
        )
        .join('\n')}
    `
    )
    .join('\n');

  const phasesXml = layout.phaseAnnotations
    .map((pa) => {
      const approxW = Math.max(170, pa.text.length * 11 + 26);
      return `<rect x="${pa.x - approxW / 2}" y="${pa.y - 16}" width="${approxW}" height="26" rx="6" fill="#ffffff"/>
      <text x="${pa.x}" y="${pa.y + 3}" text-anchor="middle" font-family="'Balsamiq Sans', sans-serif" font-size="19" font-weight="700" fill="#0f172a">${escapeXml(pa.text)}</text>`;
    })
    .join('\n');

  const nodesXml = layout.positionedNodes
    .map(({ node, x, y, w, h, lines }) => {
      const status = statuses[node.id] ?? 'pending';
      const isBtn = node.tier === 'button' || Boolean(node.crossLinkSlug);
      let fill = isBtn ? '#2a79e4' : node.tier === 'primary' ? '#fdff00' : '#ffe599';
      if (!isBtn) {
        if (status === 'done') fill = '#dcfce7';
        else if (status === 'learning') fill = '#fed7aa';
        else if (status === 'skipped') fill = '#e2e8f0';
      }

      const textDeco = status === 'done' && !isBtn ? 'text-decoration="line-through"' : '';
      const fs = isBtn ? 13.5 : node.tier === 'primary' ? 15.5 : w < 170 ? 12.5 : 14;
      const lh = fs + 3.5;
      const startY = y + (h - lines.length * lh) / 2 + fs - 2;
      const tspans = lines
        .map((ln, idx) => `<tspan x="${x + w / 2}" dy="${idx === 0 ? 0 : lh}">${escapeXml(ln)}</tspan>`)
        .join('');
      return `
        <g>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}" stroke="${isBtn ? '#1e40af' : '#000000'}" stroke-width="2.5"/>
          <text x="${x + w / 2}" y="${startY}" text-anchor="middle" font-family="'Balsamiq Sans', sans-serif" font-size="${fs}" font-weight="${node.tier === 'primary' || isBtn ? '700' : '600'}" fill="${isBtn ? '#ffffff' : '#0f172a'}" ${textDeco}>${tspans}</text>
        </g>
      `;
    })
    .join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${layout.width}" height="${totalHeight}" viewBox="0 0 ${layout.width} ${totalHeight}">
  <rect width="${layout.width}" height="${totalHeight}" fill="#ffffff"/>
  <rect x="0" y="0" width="${layout.width}" height="74" fill="#0f172a"/>
  <text x="36" y="38" font-family="sans-serif" font-size="22" font-weight="800" fill="#fde047">TrailMap · ${escapeXml(roadmap.title)}</text>
  <text x="36" y="59" font-family="sans-serif" font-size="13" fill="#cbd5e1">${escapeXml(roadmap.tagline)}</text>
  <g transform="translate(0, 74)">
    ${edgesXml}
    ${groupsXml}
    ${phasesXml}
    ${nodesXml}
  </g>
</svg>`;

  downloadTextFile(`${roadmap.slug}-trailmap.svg`, svg, 'image/svg+xml;charset=utf-8');
}

export function downloadProgressCardPng(learner: LearnerState, catalog: CmsCatalog) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Dark slate card background
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, 1200, 675);

  // Subtle dot grid
  ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
  for (let gx = 24; gx < 1200; gx += 28) {
    for (let gy = 24; gy < 675; gy += 28) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Outer sunny border accent
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 1152, 627);

  // Brand pill
  ctx.fillStyle = '#fde047';
  ctx.fillRect(60, 56, 44, 44);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('t.', 73, 88);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(`${catalog.settings.brandName} · Learning Passport`, 120, 88);

  // Profile Info
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText(learner.profileName, 60, 175);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '24px monospace';
  ctx.fillText(learner.profileHandle, 60, 212);

  // Stats boxes
  const doneCount = Object.values(learner.progress).reduce(
    (acc, map) => acc + Object.values(map).filter((s) => s === 'done').length,
    0
  );
  const level = Math.floor(learner.xp / 200) + 1;
  const stats = [
    { label: 'LEVEL', value: `Lv. ${level}` },
    { label: 'TOTAL XP', value: `${learner.xp}` },
    { label: 'STREAK', value: `${learner.streakDays}d` },
    { label: 'TOPICS DONE', value: `${doneCount}` },
  ];

  stats.forEach((st, i) => {
    const bx = 60 + i * 275;
    const by = 250;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bx, by, 250, 115);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, 250, 115);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(st.label, bx + 22, by + 36);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText(st.value, bx + 22, by + 88);
  });

  // Top 3 Roadmaps progress bars
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Active Trails Progress', 60, 420);

  const featured = catalog.roadmaps.slice(0, 3);
  featured.forEach((rm, i) => {
    const ry = 450 + i * 54;
    const rmMap = learner.progress[rm.slug] ?? {};
    const done = rm.nodes.filter((n) => rmMap[n.id] === 'done').length;
    const pct = rm.nodes.length ? Math.round((done / rm.nodes.length) * 100) : 0;

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 18px sans-serif';
    ctx.fillText(rm.title, 60, ry + 20);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(360, ry + 5, 680, 18);

    ctx.fillStyle = pct > 0 ? '#22c55e' : '#334155';
    ctx.fillRect(360, ry + 5, Math.max(8, (680 * pct) / 100), 18);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`${pct}%`, 1065, ry + 21);
  });

  ctx.fillStyle = '#64748b';
  ctx.font = '16px monospace';
  ctx.fillText(`Generated ${new Date().toLocaleDateString()} · ${catalog.settings.githubRepoUrl}`, 60, 628);

  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `trailmap-passport-${learner.profileName.toLowerCase().replace(/\s+/g, '-')}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
