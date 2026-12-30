import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Clock, SkipForward, RotateCcw, ZoomIn, ZoomOut, Maximize2, Sparkles, Search, BookOpen, Compass, LayoutList, Network } from 'lucide-react';
import type { NodeStatus, Roadmap, RoadmapNode } from '../../types/trailmap';
import { computeRoadmapLayout } from '../../utils/diagramLayout';
import { useLearner } from '../../store/useLearnerStore';
import { useToast } from '../layout/ToastProvider';

export function RoadmapCanvas({
  roadmap,
  beginnerOnly,
  onToggleBeginner,
  onSelectNode,
  selectedNodeId,
}: {
  roadmap: Roadmap;
  beginnerOnly: boolean;
  onToggleBeginner: () => void;
  onSelectNode: (node: RoadmapNode) => void;
  selectedNodeId?: string;
}) {
  const navigate = useNavigate();
  const { getNodeStatus, setNodeStatus } = useLearner();
  const { pushToast } = useToast();
  const [zoom, setZoom] = useState(1);
  const [viewMode, setViewMode] = useState<'diagram' | 'list'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 'list' : 'diagram'
  );
  const [nodeFilter, setNodeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'remaining' | 'learning' | 'done'>('all');
  const [hoveredNode, setHoveredNode] = useState<RoadmapNode | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    node: RoadmapNode;
  } | null>(null);

  const layout = useMemo(() => computeRoadmapLayout(roadmap.nodes), [roadmap.nodes]);

  const handleStatusChange = (node: RoadmapNode, status: NodeStatus) => {
    const xp = setNodeStatus(roadmap.slug, node.id, status, node.title);
    setContextMenu(null);
    if (xp > 0) {
      pushToast({
        title: `${node.title} marked ${status === 'done' ? 'Done' : 'Learning'}! +${xp} XP`,
        tone: 'xp',
      });
    } else {
      pushToast({ title: `${node.title} updated to ${status}`, tone: 'info' });
    }
  };

  const scrollToPhase = (yPos: number) => {
    const el = document.querySelector(`[data-phase-y="${yPos}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const badgeFill = (rec?: RoadmapNode['recommendation']) => {
    if (rec === 'alternative') return '#10b981';
    if (rec === 'optional') return '#64748b';
    return '#8b5cf6';
  };

  return (
    <div
      className="relative bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
      onClick={() => contextMenu && setContextMenu(null)}
    >
      {/* Subtle Top Diagram Toolbar + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <span className="h-3.5 w-3.5 rounded-full bg-violet-500 inline-flex items-center justify-center text-[9px] text-white font-bold">
              ✓
            </span>
            Personal Recommendation
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <span className="h-3.5 w-3.5 rounded-full bg-emerald-500 inline-flex items-center justify-center text-[9px] text-white font-bold">
              ✓
            </span>
            Alternative Option
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <span className="h-3.5 w-3.5 rounded-full bg-slate-500 inline-flex items-center justify-center text-[9px] text-white font-bold">
              ✓
            </span>
            Order not strict
          </span>
          <span className="hidden lg:inline text-slate-400">· Right-click box to mark status</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={nodeFilter}
              onChange={(e) => setNodeFilter(e.target.value)}
              placeholder="Find topic..."
              className="pl-8 pr-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 w-32 sm:w-36 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5 text-[11px] font-bold">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'remaining', label: 'Todo' },
                { id: 'learning', label: 'Active' },
                { id: 'done', label: 'Done' },
              ] as const
            ).map((sf) => (
              <button
                key={sf.id}
                onClick={() => setStatusFilter(sf.id)}
                className={`px-2 py-1 rounded-md transition ${
                  statusFilter === sf.id
                    ? 'bg-slate-900 text-yellow-300 dark:bg-yellow-300 dark:text-slate-950'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {sf.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5 text-[11px] font-bold">
            <button
              onClick={() => setViewMode('diagram')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md transition ${
                viewMode === 'diagram'
                  ? 'bg-slate-900 text-yellow-300 dark:bg-yellow-300 dark:text-slate-950'
                  : 'text-slate-500'
              }`}
              title="Interactive SVG Flowchart"
            >
              <Network className="h-3.5 w-3.5" /> Map
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md transition ${
                viewMode === 'list'
                  ? 'bg-slate-900 text-yellow-300 dark:bg-yellow-300 dark:text-slate-950'
                  : 'text-slate-500'
              }`}
              title="Thumb-Friendly Cards List"
            >
              <LayoutList className="h-3.5 w-3.5" /> Cards
            </button>
          </div>

          {layout.phaseAnnotations.length > 0 && viewMode === 'diagram' && (
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-[11px] font-bold">
              <Compass className="h-3.5 w-3.5 text-blue-600" />
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) scrollToPhase(Number(e.target.value));
                  e.target.value = '';
                }}
                className="bg-transparent focus:outline-none text-slate-700 dark:text-slate-200 max-w-[120px]"
                aria-label="Jump to phase"
              >
                <option value="">Jump phase...</option>
                {layout.phaseAnnotations.map((pa) => (
                  <option key={pa.id} value={pa.y}>
                    {pa.text}
                  </option>
                ))}
              </select>
            </div>
          )}

          {roadmap.hasBeginnerTrack && (
            <button
              onClick={onToggleBeginner}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold border transition ${
                beginnerOnly
                  ? 'bg-[#fdff00] border-black text-black'
                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {beginnerOnly ? 'Beginner Path' : 'Beginner Friendly'}
            </button>
          )}

          <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden">
            <button
              onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 text-[11px] font-mono-code text-slate-600 dark:text-slate-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(1.35, Number((z + 0.1).toFixed(2))))}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setZoom(1)}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border-l border-slate-200 dark:border-slate-700"
              aria-label="Reset zoom"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Pre-requisites / Related Tracks Header Strip (like roadmap.sh top callout) */}
      {(roadmap.prerequisites?.length || roadmap.relatedSlugs.length > 0) && (
        <div className="max-w-4xl mx-auto px-4 pt-5 flex flex-wrap items-center justify-between gap-3">
          {roadmap.prerequisites && roadmap.prerequisites.length > 0 && (
            <div className="rounded-lg border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-casual font-bold text-slate-700 dark:text-slate-200">
                Pre-requisites (pick one):
              </span>
              {roadmap.prerequisites.map((pre) => (
                <button
                  key={pre}
                  onClick={() => navigate(`/r/${pre}`)}
                  className="px-2.5 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-900 font-casual font-bold capitalize transition"
                >
                  {pre.replace(/-/g, ' ')}
                </button>
              ))}
            </div>
          )}

          {roadmap.relatedSlugs.length > 0 && (
            <div className="rounded-lg border-2 border-slate-900 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 flex flex-wrap items-center gap-2 text-xs ml-auto">
              <span className="font-casual font-bold text-slate-600 dark:text-slate-300">
                Related Trails:
              </span>
              {roadmap.relatedSlugs.slice(0, 3).map((rel) => (
                <button
                  key={rel}
                  onClick={() => navigate(`/r/${rel}`)}
                  className="px-2 py-0.5 rounded bg-violet-100 hover:bg-violet-200 text-violet-900 font-casual font-bold capitalize transition"
                >
                  ✓ {rel.replace(/-/g, ' ')}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Interactive SVG Flowchart Canvas OR Mobile-Friendly Cards View */}
      {viewMode === 'list' ? (
        <div className="p-3 sm:p-6 bg-slate-50/70 dark:bg-slate-950 space-y-3">
          {roadmap.nodes
            .filter((n) => {
              if (n.tier === 'button') return false;
              const matchesSearch =
                !nodeFilter.trim() ||
                n.title.toLowerCase().includes(nodeFilter.toLowerCase()) ||
                n.description.toLowerCase().includes(nodeFilter.toLowerCase());
              const st = getNodeStatus(roadmap.slug, n.id);
              const matchesBeginner = !beginnerOnly || Boolean(n.beginnerFriendly);
              const matchesStatus =
                statusFilter === 'all' ||
                (statusFilter === 'done' && st === 'done') ||
                (statusFilter === 'learning' && st === 'learning') ||
                (statusFilter === 'remaining' && st !== 'done' && st !== 'skipped');
              return matchesSearch && matchesBeginner && matchesStatus;
            })
            .map((node) => {
              const status = getNodeStatus(roadmap.slug, node.id);
              return (
                <div
                  key={node.id}
                  className={`rounded-xl border p-3.5 sm:p-4 bg-white dark:bg-slate-900 transition ${
                    status === 'done'
                      ? 'border-emerald-400/70'
                      : status === 'learning'
                      ? 'border-amber-400/70'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        {node.phaseLabel && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {node.phaseLabel}
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                            status === 'done'
                              ? 'bg-emerald-100 text-emerald-800'
                              : status === 'learning'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {status}
                        </span>
                      </div>
                      <button
                        onClick={() => onSelectNode(node)}
                        className="text-left font-extrabold text-sm sm:text-base hover:text-blue-600 dark:hover:text-yellow-300"
                      >
                        {node.title}
                      </button>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {node.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <button
                      onClick={() => navigate(`/topic/${roadmap.slug}/${node.id}`)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-yellow-300 text-yellow-300 dark:text-slate-950 px-3 py-1.5 font-extrabold"
                    >
                      <BookOpen className="h-3.5 w-3.5" /> 2-Page Guide
                    </button>
                    <button
                      onClick={() => onSelectNode(node)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 font-bold"
                    >
                      Quick Drawer
                    </button>
                    <button
                      onClick={() => handleStatusChange(node, status === 'done' ? 'pending' : 'done')}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-bold ml-auto ${
                        status === 'done'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-emerald-500 text-slate-950'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" /> {status === 'done' ? 'Undo' : 'Done'}
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      ) : (
        <div className="overflow-x-auto py-4 px-2 sm:px-6 bg-white dark:bg-slate-900">
        <div
          className="mx-auto"
          style={{
            width: zoom === 1 ? '100%' : `${layout.width * zoom}px`,
            maxWidth: zoom === 1 ? `${layout.width}px` : undefined,
            minWidth: zoom === 1 ? '320px' : `${layout.width * zoom}px`,
            transition: 'width 150ms ease',
          }}
        >
          <svg
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label={`${roadmap.title} interactive roadmap diagram`}
          >
            {/* 1. Blue Connectors (#2b78e4) */}
            {layout.edges.map((edge) => (
              <path
                key={edge.id}
                d={edge.d}
                fill="none"
                stroke="#2b78e4"
                strokeWidth={edge.kind === 'spine' ? 3.5 : 3}
                strokeDasharray={edge.kind === 'spine' ? undefined : '1 8'}
                strokeLinecap="round"
              />
            ))}

            {/* 2. White Bordered Section Containers */}
            {layout.groupBoxes.map((gb) => (
              <g key={gb.id}>
                <rect
                  x={gb.x}
                  y={gb.y}
                  width={gb.w}
                  height={gb.h}
                  rx={6}
                  fill="#ffffff"
                  stroke="#000000"
                  strokeWidth={2.4}
                />
                {gb.subHeaders.map((sh, sIdx) => (
                  <text
                    key={sIdx}
                    x={sh.x}
                    y={sh.y}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize={sIdx === 0 ? '15.5' : '13'}
                    fontWeight="700"
                    fontFamily="'Balsamiq Sans', 'Plus Jakarta Sans', cursive, sans-serif"
                  >
                    {sh.text}
                  </text>
                ))}
              </g>
            ))}

            {/* 3. Borderless Spine Phase Divider Labels */}
            {layout.phaseAnnotations.map((pa) => {
              const approxW = Math.max(170, pa.text.length * 11 + 26);
              return (
                <g key={pa.id} data-phase-y={pa.y}>
                  <rect
                    x={pa.x - approxW / 2}
                    y={pa.y - 16}
                    width={approxW}
                    height={26}
                    rx={6}
                    fill="#ffffff"
                  />
                  <text
                    x={pa.x}
                    y={pa.y + 3}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="19"
                    fontWeight="700"
                    fontFamily="'Balsamiq Sans', 'Plus Jakarta Sans', cursive, sans-serif"
                  >
                    {pa.text}
                  </text>
                </g>
              );
            })}

            {/* 4. Interactive Topic, Subtopic & Cross-Link Button Nodes */}
            {layout.positionedNodes.map(({ node, x, y, w, h, lines }) => {
              const status = getNodeStatus(roadmap.slug, node.id);
              const isSelected = selectedNodeId === node.id;
              const matchesSearch =
                !nodeFilter.trim() ||
                node.title.toLowerCase().includes(nodeFilter.toLowerCase()) ||
                node.description.toLowerCase().includes(nodeFilter.toLowerCase());
              const matchesStatus =
                statusFilter === 'all' ||
                (statusFilter === 'done' && status === 'done') ||
                (statusFilter === 'learning' && status === 'learning') ||
                (statusFilter === 'remaining' && status !== 'done' && status !== 'skipped');
              const dimmedByBeginner = beginnerOnly && node.beginnerFriendly === false;
              const nodeOpacity = !matchesSearch || !matchesStatus ? 0.2 : dimmedByBeginner ? 0.34 : 1;

              const isButton = node.tier === 'button' || Boolean(node.crossLinkSlug);
              let fill = node.tier === 'primary' ? '#fdff00' : '#ffe599';
              let stroke = '#000000';
              let textColor = '#0f172a';

              if (isButton) {
                fill = '#2a79e4';
                stroke = '#1e40af';
                textColor = '#ffffff';
              } else if (status === 'done') {
                fill = '#dcfce7';
                stroke = '#15803d';
              } else if (status === 'learning') {
                fill = '#fed7aa';
                stroke = '#c2410c';
              } else if (status === 'skipped') {
                fill = '#e2e8f0';
                stroke = '#64748b';
              }

              const fontSize = isButton ? 13.5 : node.tier === 'primary' ? 15.5 : w < 170 ? 12.5 : 14;
              const lineHeight = fontSize + 3.5;
              const totalTextH = lines.length * lineHeight;
              const startTextY = y + (h - totalTextH) / 2 + fontSize - 2;

              return (
                <g
                  key={node.id}
                  data-node-id={node.id}
                  opacity={nodeOpacity}
                  className="cursor-pointer group"
                  onMouseEnter={() => setHoveredNode(node)}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setContextMenu(null);
                    if (node.crossLinkSlug) {
                      navigate(`/r/${node.crossLinkSlug}`);
                      return;
                    }
                    onSelectNode(node);
                  }}
                  onContextMenu={(e) => {
                    if (node.crossLinkSlug) return;
                    e.preventDefault();
                    e.stopPropagation();
                    const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                    setContextMenu({
                      x: e.clientX - (rect?.left ?? 0) + 12,
                      y: e.clientY - (rect?.top ?? 0) + 48,
                      node,
                    });
                  }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    rx={5}
                    fill={fill}
                    stroke={isSelected ? '#2563eb' : stroke}
                    strokeWidth={isSelected ? 3.4 : 2.5}
                    className="transition-all duration-150 group-hover:brightness-95"
                  />

                  <text
                    x={x + w / 2}
                    y={startTextY}
                    textAnchor="middle"
                    fill={status === 'skipped' ? '#475569' : textColor}
                    fontSize={fontSize}
                    fontWeight={node.tier === 'primary' || isButton ? '700' : '600'}
                    fontFamily="'Balsamiq Sans', 'Plus Jakarta Sans', cursive, sans-serif"
                    textDecoration={status === 'done' && !isButton ? 'line-through' : undefined}
                  >
                    {lines.map((line, lIdx) => (
                      <tspan key={lIdx} x={x + w / 2} dy={lIdx === 0 ? 0 : lineHeight}>
                        {line}
                      </tspan>
                    ))}
                  </text>

                  {!isButton && (
                    <>
                      <circle
                        cx={x + w - 9}
                        cy={y + 9}
                        r={6.8}
                        fill={status === 'done' ? '#16a34a' : badgeFill(node.recommendation)}
                        stroke="#ffffff"
                        strokeWidth={1.3}
                      />
                      <text
                        x={x + w - 9}
                        y={y + 12.2}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="8.5"
                        fontWeight="800"
                      >
                        {status === 'learning' ? '•' : '✓'}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
      )}

      {/* Live Hover Preview Pill */}
      {hoveredNode && !contextMenu && (
        <div className="hidden lg:flex items-center justify-between gap-3 px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-950 text-white text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded bg-yellow-300 text-slate-950 font-extrabold uppercase text-[10px]">
              {getNodeStatus(roadmap.slug, hoveredNode.id)}
            </span>
            <span className="font-bold truncate">{hoveredNode.title}</span>
            <span className="text-slate-400 truncate max-w-md">— {hoveredNode.description}</span>
          </div>
          <span className="text-yellow-300 font-semibold shrink-0">Click for 2-Page EN/हिंदी Guide + YouTube →</span>
        </div>
      )}

      {/* Continue Learning Relevant Tracks Footer Box inside Canvas */}
      {roadmap.relatedSlugs.length > 0 && (
        <div className="max-w-xl mx-auto px-4 pb-8 pt-2">
          <div className="rounded-lg border-2 border-slate-900 bg-white dark:bg-slate-950 p-4 text-center space-y-3">
            <p className="text-sm font-casual font-bold text-slate-900 dark:text-slate-100">
              Continue learning with following relevant tracks
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {roadmap.relatedSlugs.slice(0, 4).map((rel) => (
                <button
                  key={rel}
                  onClick={() => navigate(`/r/${rel}`)}
                  className="px-3.5 py-2 rounded bg-[#4136D6] hover:bg-[#352bb8] text-white font-casual font-bold text-xs capitalize transition"
                >
                  {rel.replace(/-/g, ' ')} →
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Right-Click Quick Status Menu */}
      {contextMenu && (
        <div
          style={{ top: Math.max(54, contextMenu.y), left: Math.max(12, Math.min(contextMenu.x, 760)) }}
          className="absolute z-30 w-56 rounded-xl border-2 border-slate-900 bg-white dark:bg-slate-900 dark:border-slate-700 shadow-xl py-1.5 text-xs"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 font-bold text-slate-900 dark:text-slate-100 truncate">
            {contextMenu.node.title}
          </div>
          <button
            onClick={() => {
              const id = contextMenu.node.id;
              setContextMenu(null);
              navigate(`/topic/${roadmap.slug}/${id}`);
            }}
            className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-blue-50 dark:hover:bg-slate-800 text-blue-600 dark:text-yellow-300 font-bold border-b border-slate-100 dark:border-slate-800"
          >
            <BookOpen className="h-3.5 w-3.5" /> Open 2-Page Guide (EN/हिंदी)
          </button>
          <button
            onClick={() => handleStatusChange(contextMenu.node, 'done')}
            className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-emerald-50 dark:hover:bg-slate-800 text-emerald-700 dark:text-emerald-400 font-semibold"
          >
            <Check className="h-3.5 w-3.5" /> Mark Done (+25 XP)
          </button>
          <button
            onClick={() => handleStatusChange(contextMenu.node, 'learning')}
            className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-amber-50 dark:hover:bg-slate-800 text-amber-700 dark:text-amber-400 font-semibold"
          >
            <Clock className="h-3.5 w-3.5" /> Mark In Progress (+10 XP)
          </button>
          <button
            onClick={() => handleStatusChange(contextMenu.node, 'skipped')}
            className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <SkipForward className="h-3.5 w-3.5" /> Skip Topic
          </button>
          <button
            onClick={() => handleStatusChange(contextMenu.node, 'pending')}
            className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset to Pending
          </button>
        </div>
      )}
    </div>
  );
}
