import React, { useMemo, useState } from 'react';
import { Check, Clock, SkipForward, RotateCcw, ZoomIn, ZoomOut, Maximize2, Sparkles, Search } from 'lucide-react';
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
  const { getNodeStatus, setNodeStatus } = useLearner();
  const { pushToast } = useToast();
  const [zoom, setZoom] = useState(1);
  const [nodeFilter, setNodeFilter] = useState('');
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    node: RoadmapNode;
  } | null>(null);

  const layout = useMemo(() => computeRoadmapLayout(roadmap.nodes), [roadmap.nodes]);

  const handleStatusChange = (node: RoadmapNode, status: NodeStatus) => {
    const xp = setNodeStatus(roadmap.slug, node.id, status);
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

  const badgeFill = (rec?: RoadmapNode['recommendation']) => {
    if (rec === 'alternative') return '#10b981';
    if (rec === 'optional') return '#64748b';
    return '#8b5cf6';
  };

  return (
    <div
      className="relative rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 bg-canvas-dots overflow-hidden shadow-sm"
      onClick={() => contextMenu && setContextMenu(null)}
    >
      {/* Top Canvas Controls + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-slate-950/90">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <span className="h-3.5 w-3.5 rounded-full bg-violet-500 inline-flex items-center justify-center text-[9px] text-white font-bold">
              ✓
            </span>
            Recommended
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <span className="h-3.5 w-3.5 rounded-full bg-emerald-500 inline-flex items-center justify-center text-[9px] text-white font-bold">
              ✓
            </span>
            Alternative
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <span className="h-3.5 w-3.5 rounded-full bg-slate-500 inline-flex items-center justify-center text-[9px] text-white font-bold">
              ✓
            </span>
            Order flexible
          </span>
          <span className="hidden md:inline text-slate-400">|</span>
          <span className="hidden md:inline text-slate-500 dark:text-slate-400">
            Left-click to study · Right-click for quick status
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={nodeFilter}
              onChange={(e) => setNodeFilter(e.target.value)}
              placeholder="Highlight topic..."
              className="pl-8 pr-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 w-36 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {roadmap.hasBeginnerTrack && (
            <button
              onClick={onToggleBeginner}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold border transition ${
                beginnerOnly
                  ? 'bg-yellow-300 border-slate-900 text-slate-950'
                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {beginnerOnly ? 'Beginner Path Active' : 'Beginner Friendly View'}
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

      {/* Interactive SVG Diagram Canvas */}
      <div className="overflow-x-auto py-6 px-2 sm:px-6">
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
            {/* Connectors */}
            {layout.edges.map((edge) => (
              <path
                key={edge.id}
                d={edge.d}
                fill="none"
                stroke="#2563eb"
                strokeWidth={edge.kind === 'spine' ? 3 : 2.1}
                strokeDasharray={edge.kind === 'branch' ? '6 5' : undefined}
                strokeLinecap="round"
                opacity={edge.kind === 'spine' ? 0.92 : 0.78}
              />
            ))}

            {/* Nodes */}
            {layout.positionedNodes.map(({ node, x, y, w, h }) => {
              const status = getNodeStatus(roadmap.slug, node.id);
              const isSelected = selectedNodeId === node.id;
              const matchesSearch =
                !nodeFilter.trim() ||
                node.title.toLowerCase().includes(nodeFilter.toLowerCase()) ||
                node.description.toLowerCase().includes(nodeFilter.toLowerCase());
              const dimmedByBeginner = beginnerOnly && node.beginnerFriendly === false;
              const nodeOpacity = !matchesSearch ? 0.25 : dimmedByBeginner ? 0.34 : 1;

              let fill = node.tier === 'primary' ? '#fdff00' : '#fef3c7';
              let stroke = '#0f172a';
              if (status === 'done') {
                fill = '#dcfce7';
                stroke = '#15803d';
              } else if (status === 'learning') {
                fill = '#ffedd5';
                stroke = '#c2410c';
              } else if (status === 'skipped') {
                fill = '#e2e8f0';
                stroke = '#64748b';
              }

              const label =
                node.title.length > 27 ? `${node.title.slice(0, 25)}…` : node.title;

              return (
                <g
                  key={node.id}
                  data-node-id={node.id}
                  opacity={nodeOpacity}
                  className="cursor-pointer group"
                  onClick={(e) => {
                    e.stopPropagation();
                    setContextMenu(null);
                    onSelectNode(node);
                  }}
                  onContextMenu={(e) => {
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
                  {/* Hard casual drop shadow */}
                  <rect
                    x={x + 3}
                    y={y + 3}
                    width={w}
                    height={h}
                    rx={7}
                    fill={isSelected ? '#2563eb' : '#0f172a'}
                    opacity={isSelected ? 0.9 : 0.16}
                  />
                  {/* Main Box */}
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    rx={7}
                    fill={fill}
                    stroke={isSelected ? '#2563eb' : stroke}
                    strokeWidth={isSelected ? 3.5 : 2.5}
                    className="transition-all duration-150 group-hover:brightness-95"
                  />

                  {/* Title */}
                  <text
                    x={x + w / 2}
                    y={y + h / 2 + 5}
                    textAnchor="middle"
                    fill={status === 'skipped' ? '#475569' : '#0f172a'}
                    fontSize={node.tier === 'primary' ? '13.5' : '12.5'}
                    fontWeight={node.tier === 'primary' ? '700' : '600'}
                    fontFamily="'Balsamiq Sans', 'Plus Jakarta Sans', sans-serif"
                    textDecoration={status === 'done' ? 'line-through' : undefined}
                  >
                    {label}
                  </text>

                  {/* Recommendation Badge */}
                  <circle
                    cx={x + w - 10}
                    cy={y + 10}
                    r={7.5}
                    fill={status === 'done' ? '#16a34a' : badgeFill(node.recommendation)}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                  <text
                    x={x + w - 10}
                    y={y + 13.5}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="9"
                    fontWeight="800"
                  >
                    {status === 'learning' ? '•' : '✓'}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Right-Click Quick Status Menu */}
      {contextMenu && (
        <div
          style={{ top: Math.max(54, contextMenu.y), left: Math.max(12, Math.min(contextMenu.x, 680)) }}
          className="absolute z-30 w-56 rounded-xl border-2 border-slate-900 bg-white dark:bg-slate-900 dark:border-slate-700 shadow-xl py-1.5 text-xs"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 font-bold text-slate-900 dark:text-slate-100 truncate">
            {contextMenu.node.title}
          </div>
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
