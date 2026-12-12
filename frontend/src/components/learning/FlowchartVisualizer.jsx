import React from 'react';
import { motion } from 'framer-motion';
import { GitMerge } from 'lucide-react';

// Domain color themes
const DOMAIN_THEMES = {
  medicine: { node: '#0d9488', border: '#14b8a6', glow: 'rgba(20,184,166,0.3)', badge: 'bg-teal-500/10 text-teal-300 border-teal-500/30' },
  biology: { node: '#0d9488', border: '#14b8a6', glow: 'rgba(20,184,166,0.3)', badge: 'bg-teal-500/10 text-teal-300 border-teal-500/30' },
  anatomy: { node: '#0d9488', border: '#14b8a6', glow: 'rgba(20,184,166,0.3)', badge: 'bg-teal-500/10 text-teal-300 border-teal-500/30' },
  cs: { node: '#7c3aed', border: '#8b5cf6', glow: 'rgba(139,92,246,0.3)', badge: 'bg-violet-500/10 text-violet-300 border-violet-500/30' },
  computer: { node: '#7c3aed', border: '#8b5cf6', glow: 'rgba(139,92,246,0.3)', badge: 'bg-violet-500/10 text-violet-300 border-violet-500/30' },
  machine: { node: '#7c3aed', border: '#8b5cf6', glow: 'rgba(139,92,246,0.3)', badge: 'bg-violet-500/10 text-violet-300 border-violet-500/30' },
  archaeology: { node: '#b45309', border: '#f59e0b', glow: 'rgba(245,158,11,0.3)', badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30' },
  history: { node: '#b45309', border: '#f59e0b', glow: 'rgba(245,158,11,0.3)', badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30' },
  law: { node: '#1e40af', border: '#3b82f6', glow: 'rgba(59,130,246,0.3)', badge: 'bg-blue-500/10 text-blue-300 border-blue-500/30' },
  physics: { node: '#0e7490', border: '#06b6d4', glow: 'rgba(6,182,212,0.3)', badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30' },
  quantum: { node: '#0e7490', border: '#06b6d4', glow: 'rgba(6,182,212,0.3)', badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30' },
  animation: { node: '#be185d', border: '#ec4899', glow: 'rgba(236,72,153,0.3)', badge: 'bg-pink-500/10 text-pink-300 border-pink-500/30' },
  default: { node: '#4f46e5', border: '#6366f1', glow: 'rgba(99,102,241,0.3)', badge: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30' },
};

function getTheme(topic = '', category = '') {
  const text = (topic + ' ' + category).toLowerCase();
  for (const [key, theme] of Object.entries(DOMAIN_THEMES)) {
    if (key !== 'default' && text.includes(key)) return theme;
  }
  return DOMAIN_THEMES.default;
}

const ArrowDown = ({ color }) => (
  <div className="flex justify-center my-1">
    <svg width="20" height="28" viewBox="0 0 20 28">
      <defs>
        <marker id={`arrowhead-${color.replace('#', '')}`} markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <polygon points="0 0, 6 3, 0 6" fill={color} opacity="0.7" />
        </marker>
      </defs>
      <line x1="10" y1="0" x2="10" y2="22"
        stroke={color} strokeWidth="2" opacity="0.6"
        strokeDasharray="4 2"
        markerEnd={`url(#arrowhead-${color.replace('#', '')})`}
      />
    </svg>
  </div>
);

const stepVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i) => ({ opacity: 1, x: 0, transition: { delay: i * 0.12, duration: 0.4, ease: 'easeOut' } }),
};

export const FlowchartVisualizer = ({ workflow, topic = '', category = '' }) => {
  if (!workflow || !workflow.steps || workflow.steps.length === 0) return null;

  const theme = getTheme(topic, category);
  const steps = workflow.steps;

  return (
    <div className="p-5 rounded-2xl border space-y-3" style={{ borderColor: theme.border + '40', background: 'rgba(15,23,42,0.8)' }}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="p-1.5 rounded-lg" style={{ background: theme.node + '20' }}>
          <GitMerge size={16} style={{ color: theme.border }} />
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: theme.border }}>Process Flowchart</p>
          <h4 className="text-sm font-bold text-white">{workflow.title}</h4>
        </div>
      </div>

      {/* Start Node */}
      <motion.div
        initial="hidden" animate="visible" custom={-1}
        variants={stepVariants}
        className="mx-auto flex items-center justify-center w-32 h-9 rounded-full text-xs font-bold text-white shadow-lg"
        style={{ background: `linear-gradient(135deg, ${theme.node}, ${theme.border})`, boxShadow: `0 0 16px ${theme.glow}` }}
      >
        ▶ START
      </motion.div>

      {/* Steps */}
      {steps.map((step, i) => (
        <div key={i}>
          <ArrowDown color={theme.border} />
          <motion.div
            initial="hidden" animate="visible" custom={i}
            variants={stepVariants}
            className="rounded-xl border p-4 flex gap-3 group hover:scale-[1.01] transition-transform cursor-default"
            style={{
              borderColor: theme.border + '30',
              background: `linear-gradient(135deg, ${theme.node}10, rgba(15,23,42,0.95))`,
            }}
            whileHover={{ boxShadow: `0 0 20px ${theme.glow}` }}
          >
            {/* Step number bubble */}
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-sm shrink-0 shadow"
              style={{ background: `linear-gradient(135deg, ${theme.node}, ${theme.border})`, color: 'white' }}
            >
              {step.step}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white mb-0.5">{step.title}</p>
              <p className="text-[11px] text-slate-400 leading-relaxed">{step.description}</p>
            </div>
            {/* Connector dot */}
            <div className="flex items-center">
              <div className="w-2 h-2 rounded-full shrink-0" style={{ background: theme.border, boxShadow: `0 0 6px ${theme.glow}` }} />
            </div>
          </motion.div>
        </div>
      ))}

      {/* End Node */}
      <ArrowDown color={theme.border} />
      <motion.div
        initial="hidden" animate="visible" custom={steps.length}
        variants={stepVariants}
        className="mx-auto flex items-center justify-center w-32 h-9 rounded-full text-xs font-bold text-white shadow-lg"
        style={{ background: `linear-gradient(135deg, ${theme.border}, ${theme.node})`, boxShadow: `0 0 16px ${theme.glow}` }}
      >
        ✓ COMPLETE
      </motion.div>
    </div>
  );
};
