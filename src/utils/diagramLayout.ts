import type { RoadmapNode } from '../types/trailmap';

export interface PositionedNode {
  node: RoadmapNode;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DiagramEdge {
  id: string;
  d: string;
  kind: 'spine' | 'branch';
}

export interface DiagramLayout {
  width: number;
  height: number;
  positionedNodes: PositionedNode[];
  edges: DiagramEdge[];
}

/**
 * Generates an authentic roadmap.sh-inspired central-spine + left/right cluster SVG layout.
 * Adapts cleanly for any number of sections & nodes, including custom roadmaps created in Admin.
 */
export function computeRoadmapLayout(nodes: RoadmapNode[]): DiagramLayout {
  const width = 980;
  const centerX = width / 2;
  const primaryW = 246;
  const primaryH = 52;
  const subW = 238;
  const subH = 44;
  const leftSubX = 56;
  const rightSubX = width - 56 - subW;

  // Group nodes by sectionOrder ascending
  const sectionOrders = Array.from(new Set(nodes.map((n) => n.sectionOrder))).sort((a, b) => a - b);

  const positionedNodes: PositionedNode[] = [];
  const edges: DiagramEdge[] = [];
  let currentY = 48;
  let prevPrimaryCenter: { x: number; bottomY: number } | null = null;

  for (const sec of sectionOrders) {
    const group = nodes.filter((n) => n.sectionOrder === sec);
    const primaries = group.filter((n) => n.tier === 'primary');
    const subs = group.filter((n) => n.tier === 'subtopic');

    // Fallback if a custom section only has subtopics
    const primary = primaries[0] ?? subs[0];
    if (!primary) continue;

    const leftSubs = subs.filter((s, idx) => s.id !== primary.id && (s.branchSide ? s.branchSide === 'left' : idx % 2 === 0));
    const rightSubs = subs.filter((s, idx) => s.id !== primary.id && (s.branchSide ? s.branchSide === 'right' : idx % 2 === 1));

    const maxSideRows = Math.max(leftSubs.length, rightSubs.length, 1);
    const subRowGap = 14;
    const blockHeight = Math.max(primaryH + 24, maxSideRows * (subH + subRowGap) - subRowGap);

    const primaryX = centerX - primaryW / 2;
    const primaryY = currentY + (blockHeight - primaryH) / 2;

    positionedNodes.push({
      node: primary,
      x: primaryX,
      y: primaryY,
      w: primaryW,
      h: primaryH,
    });

    // Spine connector from previous primary milestone
    if (prevPrimaryCenter) {
      const y1 = prevPrimaryCenter.bottomY;
      const y2 = primaryY;
      edges.push({
        id: `spine-${sec}`,
        kind: 'spine',
        d: `M ${centerX} ${y1} L ${centerX} ${y2}`,
      });
    }
    prevPrimaryCenter = { x: centerX, bottomY: primaryY + primaryH };

    // Extra primary nodes in same section (if user added multiple primaries on same row)
    primaries.slice(1).forEach((extra, eIdx) => {
      const ex = eIdx % 2 === 0 ? leftSubX : rightSubX;
      const ey = primaryY;
      positionedNodes.push({ node: extra, x: ex, y: ey, w: subW, h: primaryH });
      const sx = ex < centerX ? primaryX : primaryX + primaryW;
      const tx = ex < centerX ? ex + subW : ex;
      const mid = (sx + tx) / 2;
      edges.push({
        id: `extra-${extra.id}`,
        kind: 'branch',
        d: `M ${sx} ${primaryY + primaryH / 2} C ${mid} ${primaryY + primaryH / 2}, ${mid} ${ey + primaryH / 2}, ${tx} ${ey + primaryH / 2}`,
      });
    });

    // Place left subtopics
    const leftTotalH = leftSubs.length * subH + Math.max(0, leftSubs.length - 1) * subRowGap;
    let leftStartY = currentY + (blockHeight - leftTotalH) / 2;
    leftSubs.forEach((sub, idx) => {
      const sy = leftStartY + idx * (subH + subRowGap);
      positionedNodes.push({ node: sub, x: leftSubX, y: sy, w: subW, h: subH });
      const startX = primaryX;
      const startY = primaryY + primaryH / 2;
      const endX = leftSubX + subW;
      const endY = sy + subH / 2;
      const midX = (startX + endX) / 2;
      edges.push({
        id: `edge-${primary.id}-${sub.id}`,
        kind: 'branch',
        d: `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`,
      });
    });

    // Place right subtopics
    const rightTotalH = rightSubs.length * subH + Math.max(0, rightSubs.length - 1) * subRowGap;
    let rightStartY = currentY + (blockHeight - rightTotalH) / 2;
    rightSubs.forEach((sub, idx) => {
      const sy = rightStartY + idx * (subH + subRowGap);
      positionedNodes.push({ node: sub, x: rightSubX, y: sy, w: subW, h: subH });
      const startX = primaryX + primaryW;
      const startY = primaryY + primaryH / 2;
      const endX = rightSubX;
      const endY = sy + subH / 2;
      const midX = (startX + endX) / 2;
      edges.push({
        id: `edge-${primary.id}-${sub.id}`,
        kind: 'branch',
        d: `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`,
      });
    });

    currentY += blockHeight + 54;
  }

  return {
    width,
    height: Math.max(380, currentY + 32),
    positionedNodes,
    edges,
  };
}
