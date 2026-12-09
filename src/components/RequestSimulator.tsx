import React, { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  SkipForward,
  Terminal,
} from 'lucide-react';
import { simulatorScenarios } from '../data/simulatorScenarios';

const PIPELINE_NODES = [
  { id: 'ctx-holder', short: 'ContextHolder', x: 18 },
  { id: 'cors', short: 'CorsFilter', x: 152 },
  { id: 'csrf', short: 'CsrfFilter', x: 286 },
  { id: 'jwt', short: 'JwtAuthFilter', x: 420 },
  { id: 'ex-trans', short: 'ExceptionTrans', x: 554 },
  { id: 'authz', short: 'AuthZFilter', x: 688 },
  { id: 'mvc', short: 'Controller', x: 822 },
];

export const RequestSimulator: React.FC = () => {
  const [scenarioId, setScenarioId] = useState(simulatorScenarios[0].id);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const scenario = simulatorScenarios.find((s) => s.id === scenarioId) ?? simulatorScenarios[0];
  const activeTrace = scenario.trace[stepIdx] ?? scenario.trace[0];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [scenarioId]);

  useEffect(() => {
    if (!isPlaying) return;
    const t = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= scenario.trace.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2000);
    return () => window.clearInterval(t);
  }, [isPlaying, scenario.trace.length]);

  const statusColor =
    scenario.finalStatus === 200
      ? '#10b981'
      : scenario.finalStatus === 401
      ? '#f59e0b'
      : '#ef4444';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-flow)' }}>
          <Activity className="w-4 h-4" />
          Interactive Request Tracer
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          Live Spring Security Filter Chain Simulator
        </h1>
        <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
          Pick a real-world HTTP scenario and trace step-by-step how Spring Security evaluates headers, modifies{' '}
          <code className="font-mono text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-elevated)' }}>
            SecurityContextHolder
          </code>
          , and decides between <code className="font-mono text-xs">200</code>, <code className="font-mono text-xs">401</code>, and{' '}
          <code className="font-mono text-xs">403</code>.
        </p>
      </div>

      {/* Scenario Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {simulatorScenarios.map((sc) => {
          const active = sc.id === scenario.id;
          const badgeColor =
            sc.finalStatus === 200 ? '#10b981' : sc.finalStatus === 401 ? '#f59e0b' : '#ef4444';
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => setScenarioId(sc.id)}
              className="text-left p-3.5 rounded-xl border cursor-pointer transition-all space-y-1.5"
              style={{
                backgroundColor: active ? 'var(--bg-elevated)' : 'var(--bg-surface)',
                borderColor: active ? 'var(--accent-flow)' : 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  {sc.category}
                </span>
                <span
                  className="text-[11px] font-mono font-bold px-2 py-0.5 rounded"
                  style={{ backgroundColor: `${badgeColor}20`, color: badgeColor }}
                >
                  {sc.finalStatus}
                </span>
              </div>
              <div className="text-xs sm:text-sm font-semibold leading-snug" style={{ color: 'var(--text-primary)' }}>
                {sc.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Incoming Request Card + Controls */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div
          className="px-4 py-3 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
        >
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span
              className="px-2 py-0.5 rounded font-bold"
              style={{ backgroundColor: 'rgba(56, 189, 248, 0.16)', color: 'var(--accent-flow)' }}
            >
              {scenario.method}
            </span>
            <span style={{ color: 'var(--text-primary)' }}>{scenario.path}</span>
            <span
              className="px-2 py-0.5 rounded font-bold"
              style={{ backgroundColor: `${statusColor}20`, color: statusColor }}
            >
              Expected: {scenario.finalStatusText}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((s) => Math.max(0, s - 1));
              }}
              disabled={stepIdx === 0}
              className="p-1.5 rounded-lg border disabled:opacity-40 cursor-pointer"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (stepIdx >= scenario.trace.length - 1) setStepIdx(0);
                setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--accent-flow)', color: '#090d16' }}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : stepIdx >= scenario.trace.length - 1 ? 'Replay' : 'Trace Request'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((s) => Math.min(scenario.trace.length - 1, s + 1));
              }}
              disabled={stepIdx === scenario.trace.length - 1}
              className="p-1.5 rounded-lg border disabled:opacity-40 cursor-pointer"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              className="p-1.5 rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Visual SVG Filter Pipeline */}
        <div className="diagram-grid p-4 overflow-x-auto">
          <svg viewBox="0 0 960 155" className="w-full min-w-[720px] h-auto select-none">
            {PIPELINE_NODES.map((node, i) => {
              const traceItem = scenario.trace[i];
              const isCurrent = i === stepIdx;
              const isPast = i < stepIdx;
              const outcome = traceItem?.outcome ?? 'pass';

              let stroke = 'var(--border-strong)';
              let fill = 'var(--bg-surface)';
              if (isCurrent || isPast) {
                if (outcome === 'block') {
                  stroke = '#ef4444';
                  fill = 'rgba(239, 68, 68, 0.14)';
                } else if (outcome === 'skip') {
                  stroke = '#64748b';
                  fill = 'rgba(100, 116, 139, 0.08)';
                } else if (outcome === 'authenticate' || outcome === 'handle') {
                  stroke = '#10b981';
                  fill = 'rgba(16, 185, 129, 0.14)';
                } else {
                  stroke = '#38bdf8';
                  fill = 'rgba(56, 189, 248, 0.12)';
                }
              }

              return (
                <g key={node.id}>
                  {i < PIPELINE_NODES.length - 1 && (
                    <line
                      x1={node.x + 116}
                      y1={75}
                      x2={PIPELINE_NODES[i + 1].x}
                      y2={75}
                      stroke={i < stepIdx ? '#38bdf8' : '#475569'}
                      strokeWidth={i < stepIdx ? 2.4 : 1.5}
                      className={i === stepIdx - 1 ? 'animate-flow-dash' : undefined}
                    />
                  )}
                  <g
                    transform={`translate(${node.x}, 38)`}
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx(i);
                    }}
                    className="cursor-pointer"
                    opacity={i > stepIdx ? 0.5 : 1}
                  >
                    {isCurrent && (
                      <rect
                        x={-4}
                        y={-4}
                        width={124}
                        height={82}
                        rx={13}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={2}
                        className="animate-node-pulse"
                      />
                    )}
                    <rect width={116} height={74} rx={10} fill="var(--bg-surface)" stroke={stroke} strokeWidth={2} />
                    <rect width={116} height={74} rx={10} fill={fill} />
                    <text x={58} y={32} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
                      {node.short}
                    </text>
                    <text
                      x={58}
                      y={53}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="600"
                      fill={
                        outcome === 'block'
                          ? '#f87171'
                          : outcome === 'skip'
                          ? '#94a3b8'
                          : outcome === 'authenticate' || outcome === 'handle'
                          ? '#34d399'
                          : '#38bdf8'
                      }
                    >
                      {i <= stepIdx ? outcome.toUpperCase() : 'PENDING'}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Step Detail + Headers & Context */}
        <div
          className="p-5 border-t grid grid-cols-1 lg:grid-cols-3 gap-4"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
        >
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              {activeTrace.outcome === 'block' ? (
                <ShieldAlert className="w-5 h-5 text-red-400" />
              ) : activeTrace.outcome === 'skip' ? (
                <SkipForward className="w-5 h-5 text-slate-400" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              )}
              <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                Step {stepIdx + 1}/{scenario.trace.length}: {activeTrace.nodeName}
              </h3>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {activeTrace.plainEnglish}
            </p>

            <div
              className="p-3 rounded-lg border font-mono text-xs flex items-start gap-2"
              style={{ backgroundColor: 'var(--bg-code)', borderColor: 'rgba(148, 163, 184, 0.2)', color: '#e2e8f0' }}
            >
              <Terminal className="w-4 h-4 shrink-0 text-sky-400 mt-0.5" />
              <span>{activeTrace.technicalDetail}</span>
            </div>
          </div>

          <div className="space-y-3">
            <div
              className="p-3.5 rounded-lg border space-y-2"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                SecurityContextHolder State
              </div>
              <div className="font-mono text-xs font-semibold" style={{ color: 'var(--accent-spring)' }}>
                {activeTrace.securityContextState}
              </div>
              <div className="pt-2 border-t text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
                  Request Headers
                </div>
                {Object.keys(scenario.headers).length === 0 ? (
                  <span className="italic" style={{ color: 'var(--text-muted)' }}>
                    (No Authorization or Cookie headers)
                  </span>
                ) : (
                  <div className="space-y-1 font-mono text-[11px] break-all" style={{ color: 'var(--text-secondary)' }}>
                    {Object.entries(scenario.headers).map(([k, v]) => (
                      <div key={k}>
                        <span style={{ color: 'var(--accent-flow)' }}>{k}:</span> {v}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div
              className="p-3.5 rounded-lg border text-xs leading-relaxed"
              style={{
                backgroundColor: 'rgba(168, 85, 247, 0.08)',
                borderColor: 'rgba(168, 85, 247, 0.3)',
                color: 'var(--text-secondary)',
              }}
            >
              <strong style={{ color: 'var(--accent-purple)' }}>Interview Insight: </strong>
              {scenario.interviewInsight}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
