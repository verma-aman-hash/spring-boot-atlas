import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Info,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  Code2,
} from 'lucide-react';
import { DiagramEdge, DiagramNode, InteractiveDiagramData, NodeLayer } from '../types/atlas';

interface InteractiveDiagramProps {
  diagram: InteractiveDiagramData;
}

const LAYER_STYLES: Record<
  NodeLayer,
  { stroke: string; fill: string; badgeBg: string; badgeText: string; dot: string }
> = {
  client: {
    stroke: '#38bdf8',
    fill: 'rgba(56, 189, 248, 0.09)',
    badgeBg: 'rgba(56, 189, 248, 0.16)',
    badgeText: '#38bdf8',
    dot: '#38bdf8',
  },
  servlet: {
    stroke: '#94a3b8',
    fill: 'rgba(148, 163, 184, 0.09)',
    badgeBg: 'rgba(148, 163, 184, 0.18)',
    badgeText: '#94a3b8',
    dot: '#94a3b8',
  },
  proxy: {
    stroke: '#a855f7',
    fill: 'rgba(168, 85, 247, 0.1)',
    badgeBg: 'rgba(168, 85, 247, 0.2)',
    badgeText: '#c084fc',
    dot: '#a855f7',
  },
  filter: {
    stroke: '#10b981',
    fill: 'rgba(16, 185, 129, 0.09)',
    badgeBg: 'rgba(16, 185, 129, 0.18)',
    badgeText: '#34d399',
    dot: '#10b981',
  },
  auth: {
    stroke: '#f59e0b',
    fill: 'rgba(245, 158, 11, 0.09)',
    badgeBg: 'rgba(245, 158, 11, 0.18)',
    badgeText: '#fbbf24',
    dot: '#f59e0b',
  },
  context: {
    stroke: '#06b6d4',
    fill: 'rgba(6, 182, 212, 0.09)',
    badgeBg: 'rgba(6, 182, 212, 0.18)',
    badgeText: '#22d3ee',
    dot: '#06b6d4',
  },
  app: {
    stroke: '#6366f1',
    fill: 'rgba(99, 102, 241, 0.1)',
    badgeBg: 'rgba(99, 102, 241, 0.18)',
    badgeText: '#818cf8',
    dot: '#6366f1',
  },
  danger: {
    stroke: '#ef4444',
    fill: 'rgba(239, 68, 68, 0.11)',
    badgeBg: 'rgba(239, 68, 68, 0.2)',
    badgeText: '#f87171',
    dot: '#ef4444',
  },
  success: {
    stroke: '#10b981',
    fill: 'rgba(16, 185, 129, 0.13)',
    badgeBg: 'rgba(16, 185, 129, 0.22)',
    badgeText: '#34d399',
    dot: '#10b981',
  },
};

function getAnchorPoints(from: DiagramNode, to: DiagramNode) {
  const fw = from.width ?? 160;
  const fh = from.height ?? 72;
  const tw = to.width ?? 160;
  const th = to.height ?? 72;

  const fromCx = from.x + fw / 2;
  const fromCy = from.y + fh / 2;
  const toCx = to.x + tw / 2;
  const toCy = to.y + th / 2;

  const dx = toCx - fromCx;
  const dy = toCy - fromCy;

  if (Math.abs(dx) >= Math.abs(dy)) {
    // Horizontal connection
    if (dx >= 0) {
      return { x1: from.x + fw, y1: fromCy, x2: to.x, y2: toCy };
    }
    return { x1: from.x, y1: fromCy, x2: to.x + tw, y2: toCy };
  }
  // Vertical connection
  if (dy >= 0) {
    return { x1: fromCx, y1: from.y + fh, x2: toCx, y2: to.y };
  }
  return { x1: fromCx, y1: from.y, x2: toCx, y2: to.y + th };
}

function buildEdgePath(edge: DiagramEdge, nodeMap: Map<string, DiagramNode>) {
  const from = nodeMap.get(edge.from);
  const to = nodeMap.get(edge.to);
  if (!from || !to) return null;

  const { x1, y1, x2, y2 } = getAnchorPoints(from, to);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const curve = edge.curveOffset ?? 0;

  let path = '';
  if (Math.abs(y1 - y2) < 8 && curve === 0) {
    path = `M ${x1} ${y1} L ${x2} ${y2}`;
  } else {
    const cx1 = x1 + (x2 - x1) * 0.45;
    const cy1 = y1 + curve;
    const cx2 = x1 + (x2 - x1) * 0.55;
    const cy2 = y2 + curve;
    path = `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
  }

  return { path, labelX: mx, labelY: my + curve * 0.5 - 8 };
}

export const InteractiveDiagram: React.FC<InteractiveDiagramProps> = ({ diagram }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(diagram.nodes[0]?.id ?? '');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const steps = diagram.steps ?? [];
  const isStepper = diagram.mode === 'stepper' && steps.length > 0;
  const currentStep = isStepper ? steps[stepIdx] : undefined;

  useEffect(() => {
    setSelectedNodeId(diagram.nodes[0]?.id ?? '');
    setStepIdx(0);
    setIsPlaying(false);
  }, [diagram.id, diagram.nodes]);

  useEffect(() => {
    if (!isPlaying || !isStepper) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2800);
    return () => window.clearInterval(timer);
  }, [isPlaying, isStepper, steps.length]);

  const nodeMap = new Map(diagram.nodes.map((n) => [n.id, n]));
  const selectedNode = nodeMap.get(selectedNodeId) ?? diagram.nodes[0];

  return (
    <div
      className="rounded-xl border overflow-hidden transition-colors"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Diagram Header */}
      <div
        className="px-4 py-3 border-b flex flex-wrap items-center justify-between gap-3"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
      >
        <div>
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: isStepper ? 'rgba(56, 189, 248, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                color: isStepper ? 'var(--accent-flow)' : 'var(--accent-spring)',
              }}
            >
              <Sparkles className="w-3 h-3" />
              {isStepper ? 'Interactive Flow Stepper' : 'Clickable Architecture Map'}
            </span>
            <h3 className="text-sm sm:text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              {diagram.title}
            </h3>
          </div>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {diagram.subtitle}
          </p>
        </div>

        {isStepper && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((s) => Math.max(0, s - 1));
              }}
              disabled={stepIdx === 0}
              className="p-1.5 rounded-lg border text-xs disabled:opacity-40 cursor-pointer hover:opacity-80"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
              title="Previous Step"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (stepIdx >= steps.length - 1) setStepIdx(0);
                setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--accent-flow)',
                color: '#090d16',
              }}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : stepIdx >= steps.length - 1 ? 'Replay' : 'Auto Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((s) => Math.min(steps.length - 1, s + 1));
              }}
              disabled={stepIdx === steps.length - 1}
              className="p-1.5 rounded-lg border text-xs disabled:opacity-40 cursor-pointer hover:opacity-80"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
              title="Next Step"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              className="p-1.5 rounded-lg border text-xs cursor-pointer hover:opacity-80"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
              title="Reset"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Legend if present */}
      {diagram.legend && diagram.legend.length > 0 && (
        <div
          className="px-4 py-2 border-b flex flex-wrap items-center gap-4 text-[11px]"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {diagram.legend.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: LAYER_STYLES[item.layer].dot }}
              />
              {item.label}
            </span>
          ))}
        </div>
      )}

      {/* SVG Canvas */}
      <div className="diagram-grid p-3 sm:p-4 overflow-x-auto">
        <svg
          viewBox={`0 0 ${diagram.viewBoxWidth} ${diagram.viewBoxHeight}`}
          className="w-full min-w-[680px] h-auto select-none"
          role="img"
          aria-label={diagram.title}
        >
          <defs>
            <marker id={`arrow-${diagram.id}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#64748b" />
            </marker>
            <marker
              id={`arrow-active-${diagram.id}`}
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path d="M0,1 L7,4 L0,7 Z" fill="#38bdf8" />
            </marker>
            <marker
              id={`arrow-success-${diagram.id}`}
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path d="M0,1 L7,4 L0,7 Z" fill="#10b981" />
            </marker>
            <marker
              id={`arrow-danger-${diagram.id}`}
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path d="M0,1 L7,4 L0,7 Z" fill="#ef4444" />
            </marker>
          </defs>

          {/* Edges */}
          {diagram.edges.map((edge) => {
            const geom = buildEdgePath(edge, nodeMap);
            if (!geom) return null;

            const isEdgeActive = isStepper && currentStep?.activeEdgeIds.includes(edge.id);
            let strokeColor = '#64748b';
            let marker = `url(#arrow-${diagram.id})`;
            if (isEdgeActive) {
              strokeColor = '#38bdf8';
              marker = `url(#arrow-active-${diagram.id})`;
            } else if (edge.style === 'success') {
              strokeColor = '#10b981';
              marker = `url(#arrow-success-${diagram.id})`;
            } else if (edge.style === 'danger') {
              strokeColor = '#ef4444';
              marker = `url(#arrow-danger-${diagram.id})`;
            }

            return (
              <g key={edge.id}>
                <path
                  d={geom.path}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isEdgeActive ? 2.6 : 1.75}
                  strokeDasharray={edge.style === 'dashed' ? '5 5' : undefined}
                  className={isEdgeActive ? 'animate-flow-dash' : undefined}
                  markerEnd={marker}
                  opacity={isStepper && !isEdgeActive ? 0.45 : 0.9}
                />
                {edge.label && (
                  <g transform={`translate(${geom.labelX}, ${geom.labelY})`}>
                    <rect
                      x={-(edge.label.length * 3.3 + 8)}
                      y={-10}
                      width={edge.label.length * 6.6 + 16}
                      height={18}
                      rx={6}
                      fill="var(--bg-surface)"
                      stroke="var(--border-subtle)"
                      strokeWidth={1}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="middle"
                      y={-1}
                      fontSize="10.5"
                      fontWeight={isEdgeActive ? '700' : '500'}
                      fill={isEdgeActive ? '#38bdf8' : 'var(--text-muted)'}
                    >
                      {edge.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {diagram.nodes.map((node) => {
            const w = node.width ?? 160;
            const h = node.height ?? 72;
            const style = LAYER_STYLES[node.layer];
            const isSelected = !isStepper && selectedNode?.id === node.id;
            const isStepActive = isStepper && currentStep?.activeNodeIds.includes(node.id);
            const isDimmed = isStepper && !isStepActive;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => {
                  if (!isStepper) setSelectedNodeId(node.id);
                  else {
                    const idx = steps.findIndex((s) => s.activeNodeIds.includes(node.id));
                    if (idx !== -1) {
                      setIsPlaying(false);
                      setStepIdx(idx);
                    }
                  }
                }}
                className="cursor-pointer transition-opacity"
                opacity={isDimmed ? 0.52 : 1}
              >
                {(isSelected || isStepActive) && (
                  <rect
                    x={-4}
                    y={-4}
                    width={w + 8}
                    height={h + 8}
                    rx={14}
                    fill="none"
                    stroke={isStepActive ? '#38bdf8' : style.stroke}
                    strokeWidth={2}
                    className={isStepActive ? 'animate-node-pulse' : undefined}
                    opacity={0.7}
                  />
                )}
                <rect
                  width={w}
                  height={h}
                  rx={11}
                  fill="var(--bg-surface)"
                  stroke={isSelected || isStepActive ? style.stroke : 'var(--border-strong)'}
                  strokeWidth={isSelected || isStepActive ? 2.2 : 1.4}
                />
                <rect
                  width={w}
                  height={h}
                  rx={11}
                  fill={style.fill}
                />

                {/* Top accent bar */}
                <rect x={10} y={0} width={w - 20} height={3} rx={2} fill={style.stroke} />

                {node.badge && (
                  <g transform={`translate(${w - 6}, -8)`}>
                    <rect
                      x={-(node.badge.length * 6 + 14)}
                      y={0}
                      width={node.badge.length * 6 + 14}
                      height={18}
                      rx={9}
                      fill={style.stroke}
                    />
                    <text
                      x={-(node.badge.length * 3 + 7)}
                      y={9.5}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#090d16"
                    >
                      {node.badge}
                    </text>
                  </g>
                )}

                <text
                  x={w / 2}
                  y={node.sublabel ? h / 2 - 7 : h / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="12.5"
                  fontWeight="700"
                  fill="var(--text-primary)"
                >
                  {node.label}
                </text>

                {node.sublabel && (
                  <text
                    x={w / 2}
                    y={h / 2 + 12}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="10.2"
                    fill="var(--text-muted)"
                  >
                    {node.sublabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Inspector / Step Narrative Footer */}
      {!isStepper && selectedNode && (
        <div
          className="p-4 border-t grid grid-cols-1 lg:grid-cols-3 gap-4"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
        >
          <div className="lg:col-span-2 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: LAYER_STYLES[selectedNode.layer].dot }}
              />
              <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                {selectedNode.label}
              </span>
              {selectedNode.springClass && (
                <code
                  className="text-[11px] px-2 py-0.5 rounded border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--accent-spring)',
                  }}
                >
                  {selectedNode.springClass}
                </code>
              )}
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {selectedNode.simpleSummary}
            </p>
            <p className="text-xs flex items-start gap-1.5 pt-1" style={{ color: 'var(--text-muted)' }}>
              <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--accent-flow)' }} />
              <span>
                <strong style={{ color: 'var(--text-primary)' }}>Why it exists:</strong> {selectedNode.whyItExists}
              </span>
            </p>
          </div>

          {selectedNode.interviewTrap ? (
            <div
              className="rounded-lg p-3 border text-xs space-y-1"
              style={{
                backgroundColor: 'rgba(245, 158, 11, 0.08)',
                borderColor: 'rgba(245, 158, 11, 0.3)',
              }}
            >
              <div className="flex items-center gap-1.5 font-semibold" style={{ color: 'var(--accent-warn)' }}>
                <AlertTriangle className="w-3.5 h-3.5" />
                Interview Trap
              </div>
              <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {selectedNode.interviewTrap}
              </p>
            </div>
          ) : (
            <div
              className="rounded-lg p-3 border text-xs flex items-center gap-2"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <Code2 className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-spring)' }} />
              Click any box in the diagram above to inspect its Spring class, purpose, and traps.
            </div>
          )}
        </div>
      )}

      {isStepper && currentStep && (
        <div
          className="p-4 border-t space-y-3"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
        >
          {/* Step pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {steps.map((s, idx) => (
              <button
                key={s.stepNumber}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(idx);
                }}
                className="px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors border"
                style={{
                  backgroundColor: idx === stepIdx ? 'var(--accent-flow)' : 'var(--bg-surface)',
                  borderColor: idx === stepIdx ? 'var(--accent-flow)' : 'var(--border-subtle)',
                  color: idx === stepIdx ? '#090d16' : 'var(--text-muted)',
                }}
              >
                Step {s.stepNumber}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-1.5">
              <h4 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                Step {currentStep.stepNumber}: {currentStep.title}
              </h4>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {currentStep.plainEnglish}
              </p>
              <p className="text-xs leading-relaxed pt-1" style={{ color: 'var(--text-muted)' }}>
                <strong style={{ color: 'var(--accent-spring)' }}>Under the hood:</strong> {currentStep.underTheHood}
              </p>
            </div>

            {currentStep.contextSnapshot && (
              <div
                className="rounded-lg p-3 border space-y-2"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Live Runtime State
                </div>
                {currentStep.contextSnapshot.map((item) => {
                  const toneColor =
                    item.tone === 'authenticated'
                      ? '#10b981'
                      : item.tone === 'warning'
                      ? '#f59e0b'
                      : item.tone === 'error'
                      ? '#ef4444'
                      : 'var(--text-secondary)';
                  return (
                    <div key={item.label} className="text-xs">
                      <span style={{ color: 'var(--text-muted)' }}>{item.label}: </span>
                      <span className="font-mono font-medium" style={{ color: toneColor }}>
                        {item.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
