import type { RoadmapNode } from '../types/trailmap';

export interface PositionedNode {
  node: RoadmapNode;
  x: number;
  y: number;
  w: number;
  h: number;
  lines: string[];
}

export interface GroupBox {
  id: string;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  subHeaders: { text: string; x: number; y: number }[];
}

export interface PhaseAnnotation {
  id: string;
  text: string;
  x: number;
  y: number;
}

export interface DiagramEdge {
  id: string;
  d: string;
  kind: 'spine' | 'dotted-curve' | 'dotted-line';
}

export interface DiagramLayout {
  width: number;
  height: number;
  positionedNodes: PositionedNode[];
  groupBoxes: GroupBox[];
  phaseAnnotations: PhaseAnnotation[];
  edges: DiagramEdge[];
}

/** Wraps node text cleanly without ever truncating characters with ellipsis */
export function wrapLabel(text: string, maxCharsPerLine: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + ' ' + w).length <= maxCharsPerLine) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [text];
}

function boxHeightForLines(lines: string[], base = 44): number {
  if (lines.length <= 1) return base;
  if (lines.length === 2) return Math.max(base + 10, 56);
  return Math.max(base + 24, 68);
}

/**
 * Rich roadmap.sh-style flowchart layout engine:
 * - Central yellow spine (`#fdff00`) with borderless spine Phase Labels
 * - Flanking white bordered Section Containers (`#ffffff`) with sub-headings, stacked rows, and 2-column grids
 * - Unboxed organic fanned subtopic stacks (`#ffe599`) connected by dotted blue Bezier curves (`#2b78e4`)
 * - Full multi-line wrapped labels with ZERO ellipsis truncation
 */
export function computeRoadmapLayout(nodes: RoadmapNode[]): DiagramLayout {
  const width = 1080;
  const centerX = width / 2;
  const primaryW = 266;
  const leftZoneX = 44;
  const zoneW = 316;
  const rightZoneX = width - 44 - zoneW;

  const sectionOrders = Array.from(new Set(nodes.map((n) => n.sectionOrder))).sort((a, b) => a - b);

  const positionedNodes: PositionedNode[] = [];
  const groupBoxes: GroupBox[] = [];
  const phaseAnnotations: PhaseAnnotation[] = [];
  const edges: DiagramEdge[] = [];

  let currentY = 38;
  let prevPrimaryBottom: number | null = null;

  const layoutSideCluster = (
    sideNodes: RoadmapNode[],
    zoneX: number,
    sec: number,
    side: 'left' | 'right'
  ): {
    totalHeight: number;
    items: PositionedNode[];
    groups: GroupBox[];
    anchorTargets: { y: number; edgeX: number; isGroup: boolean }[];
  } => {
    const items: PositionedNode[] = [];
    const groups: GroupBox[] = [];
    const anchorTargets: { y: number; edgeX: number; isGroup: boolean }[] = [];

    if (sideNodes.length === 0) {
      return { totalHeight: 0, items, groups, anchorTargets };
    }

    const chunks: { groupTitle?: string; nodes: RoadmapNode[] }[] = [];
    sideNodes.forEach((n) => {
      const last = chunks[chunks.length - 1];
      if (last && last.groupTitle === n.groupTitle && n.groupTitle) {
        last.nodes.push(n);
      } else if (last && !last.groupTitle && !n.groupTitle) {
        last.nodes.push(n);
      } else {
        chunks.push({ groupTitle: n.groupTitle, nodes: [n] });
      }
    });

    let localY = 0;

    chunks.forEach((chunk, cIdx) => {
      if (chunk.groupTitle) {
        const padX = 14;
        const innerW = zoneW - padX * 2;
        const colW = (innerW - 10) / 2;
        let gy = localY + 14;
        const subHeaders: { text: string; x: number; y: number }[] = [];

        const titleLines = wrapLabel(chunk.groupTitle, 28);
        titleLines.forEach((line, li) => {
          subHeaders.push({
            text: line,
            x: zoneX + zoneW / 2,
            y: gy + 15 + li * 18,
          });
        });
        gy += titleLines.length * 18 + 12;

        let activeSubGroup: string | undefined = undefined;
        let pendingRow2Col: RoadmapNode[] = [];

        const flush2Col = () => {
          if (pendingRow2Col.length === 0) return;
          const rowHeights = pendingRow2Col.map((n) =>
            boxHeightForLines(wrapLabel(n.title, 14), 40)
          );
          const rowH = Math.max(...rowHeights);
          pendingRow2Col.forEach((n, colIdx) => {
            const lines = wrapLabel(n.title, 14);
            const nx = zoneX + padX + colIdx * (colW + 10);
            items.push({ node: n, x: nx, y: gy, w: colW, h: rowH, lines });
          });
          gy += rowH + 10;
          pendingRow2Col = [];
        };

        chunk.nodes.forEach((n) => {
          if (n.subGroup && n.subGroup !== activeSubGroup) {
            flush2Col();
            activeSubGroup = n.subGroup;
            gy += 4;
            subHeaders.push({
              text: n.subGroup,
              x: zoneX + zoneW / 2,
              y: gy + 13,
            });
            gy += 24;
          }

          if (n.gridCols === 2) {
            pendingRow2Col.push(n);
            if (pendingRow2Col.length === 2) flush2Col();
          } else {
            flush2Col();
            const lines = wrapLabel(n.title, 28);
            const nh = boxHeightForLines(lines, 42);
            items.push({
              node: n,
              x: zoneX + padX,
              y: gy,
              w: innerW,
              h: nh,
              lines,
            });
            gy += nh + 10;
          }
        });
        flush2Col();

        const boxHeight = gy + 4 - localY;
        const boxId = `grp-${sec}-${side}-${cIdx}`;
        groups.push({
          id: boxId,
          title: chunk.groupTitle,
          x: zoneX,
          y: localY,
          w: zoneW,
          h: boxHeight,
          subHeaders,
        });

        anchorTargets.push({
          y: localY + boxHeight / 2,
          edgeX: side === 'left' ? zoneX + zoneW : zoneX,
          isGroup: true,
        });

        localY += boxHeight + 16;
      } else {
        chunk.nodes.forEach((n) => {
          const w = Math.min(268, zoneW);
          const nx = side === 'left' ? zoneX + (zoneW - w) : zoneX;
          const lines = wrapLabel(n.title, 26);
          const h = boxHeightForLines(lines, 44);
          items.push({ node: n, x: nx, y: localY, w, h, lines });
          anchorTargets.push({
            y: localY + h / 2,
            edgeX: side === 'left' ? nx + w : nx,
            isGroup: false,
          });
          localY += h + 12;
        });
      }
    });

    const totalHeight = Math.max(0, localY - 12);
    return { totalHeight, items, groups, anchorTargets };
  };

  for (const sec of sectionOrders) {
    const group = nodes.filter((n) => n.sectionOrder === sec);
    const primaries = group.filter((n) => n.tier === 'primary');
    const others = group.filter((n) => n.tier !== 'primary');
    const primary = primaries[0] ?? others[0];
    if (!primary) continue;

    let phasePad = 0;
    if (primary.phaseLabel) {
      if (prevPrimaryBottom !== null) {
        currentY += 16;
      }
      phaseAnnotations.push({
        id: `phase-${sec}`,
        text: primary.phaseLabel,
        x: centerX,
        y: currentY + 14,
      });
      phasePad = 42;
    }

    const leftSubs = others.filter(
      (s, idx) => s.id !== primary.id && (s.branchSide ? s.branchSide === 'left' : idx % 2 === 0)
    );
    const rightSubs = others.filter(
      (s, idx) => s.id !== primary.id && (s.branchSide ? s.branchSide === 'right' : idx % 2 === 1)
    );

    const leftCluster = layoutSideCluster(leftSubs, leftZoneX, sec, 'left');
    const rightCluster = layoutSideCluster(rightSubs, rightZoneX, sec, 'right');

    const pLines = wrapLabel(primary.title, 24);
    const primaryH = boxHeightForLines(pLines, 48);

    const clusterTopY = currentY + phasePad;
    const blockH = Math.max(primaryH, leftCluster.totalHeight, rightCluster.totalHeight);

    const primaryX = centerX - primaryW / 2;
    const primaryY = clusterTopY + Math.min(Math.max(0, (blockH - primaryH) / 2), 96);

    positionedNodes.push({
      node: primary,
      x: primaryX,
      y: primaryY,
      w: primaryW,
      h: primaryH,
      lines: pLines,
    });

    if (prevPrimaryBottom !== null) {
      edges.push({
        id: `spine-${sec}`,
        kind: 'spine',
        d: `M ${centerX} ${prevPrimaryBottom} L ${centerX} ${primaryY}`,
      });
    }
    prevPrimaryBottom = primaryY + primaryH;

    const placeCluster = (
      cluster: ReturnType<typeof layoutSideCluster>,
      side: 'left' | 'right'
    ) => {
      if (cluster.totalHeight === 0) return;
      const offsetY = clusterTopY + (blockH - cluster.totalHeight) / 2;
      cluster.items.forEach((it) => {
        positionedNodes.push({ ...it, y: it.y + offsetY });
      });
      cluster.groups.forEach((gb) => {
        groupBoxes.push({
          ...gb,
          y: gb.y + offsetY,
          subHeaders: gb.subHeaders.map((sh) => ({ ...sh, y: sh.y + offsetY })),
        });
      });
      cluster.anchorTargets.forEach((tgt, idx) => {
        const startX = side === 'left' ? primaryX : primaryX + primaryW;
        const startY = primaryY + primaryH / 2;
        const endX = tgt.edgeX;
        const endY = tgt.y + offsetY;
        if (tgt.isGroup && Math.abs(startY - endY) < 40) {
          edges.push({
            id: `conn-${sec}-${side}-${idx}`,
            kind: 'dotted-line',
            d: `M ${startX} ${startY} L ${endX} ${endY}`,
          });
        } else {
          const midX = (startX + endX) / 2;
          edges.push({
            id: `conn-${sec}-${side}-${idx}`,
            kind: 'dotted-curve',
            d: `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`,
          });
        }
      });
    };

    placeCluster(leftCluster, 'left');
    placeCluster(rightCluster, 'right');

    currentY = clusterTopY + blockH + 46;
  }

  return {
    width,
    height: Math.max(420, currentY + 24),
    positionedNodes,
    groupBoxes,
    phaseAnnotations,
    edges,
  };
}
