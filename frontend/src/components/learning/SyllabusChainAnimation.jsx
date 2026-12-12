import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  CheckCircle2, 
  Lock, 
  Play, 
  Clock, 
  Layers, 
  BrainCircuit,
  ChevronRight,
  GitMerge
} from 'lucide-react';

export const SyllabusChainAnimation = ({ journey, onStartLearning }) => {
  if (!journey || !journey.units || journey.units.length === 0) return null;

  const units = journey.units;
  const [visibleNodeCount, setVisibleNodeCount] = useState(1);

  useEffect(() => {
    // Sequentially reveal workflow nodes left-to-right
    if (visibleNodeCount < units.length) {
      const timer = setTimeout(() => {
        setVisibleNodeCount(prev => prev + 1);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [visibleNodeCount, units.length]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex items-center justify-center p-4 lg:p-8 overflow-x-auto"
    >
      <div className="w-full max-w-6xl space-y-6 my-auto">
        {/* Header Section */}
        <div className="text-center space-y-3">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 text-brand-300 border border-brand-500/20 text-xs font-semibold"
          >
            <BrainCircuit size={16} className="text-brand-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span>AI Connected Learning Workflow</span>
          </motion.div>

          <motion.h1 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-2xl lg:text-4xl font-extrabold text-white tracking-tight"
          >
            Learning Path for <span className="gradient-text">{journey.topic}</span>
          </motion.h1>

          <p className="text-xs lg:text-sm text-slate-400 max-w-2xl mx-auto">
            {journey.description || `Sequenced left-to-right curriculum workflow mastering key domain concepts.`}
          </p>

          <div className="flex items-center justify-center gap-4 text-xs text-slate-400 pt-1">
            <span className="flex items-center gap-1.5">
              <Clock size={14} className="text-brand-400" /> ~{journey.estimated_duration_minutes || 240} mins total
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5 font-bold text-brand-300">
              <Layers size={14} className="text-cyber-purple" /> {units.length} Dynamic Units (5–10 Range)
            </span>
            <span>•</span>
            <span className="px-2.5 py-0.5 rounded-md bg-slate-900 text-brand-300 font-semibold border border-slate-800 text-[11px]">
              {journey.difficulty || 'Intermediate'}
            </span>
          </div>
        </div>

        {/* Horizontal Left-to-Right Linked Workflow Pipeline */}
        <div className="glass-panel p-6 lg:p-8 rounded-3xl border border-brand-500/20 bg-slate-900/70 overflow-x-auto scrollbar-thin">
          <div className="flex items-center min-w-max gap-3 py-2 px-1">
            {units.map((unit, index) => {
              const isVisible = index < visibleNodeCount;
              const isCurrent = index === 0;
              const isCompleted = (journey.completed_unit_ids || []).includes(unit.id);
              const isLast = index === units.length - 1;

              return (
                <React.Fragment key={unit.id || index}>
                  {isVisible ? (
                    <motion.div
                      initial={{ opacity: 0, x: -25, scale: 0.92 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      transition={{ duration: 0.35 }}
                      className="w-72 shrink-0 flex flex-col justify-between p-5 rounded-2xl border bg-slate-950/90 transition-all shadow-xl hover:shadow-brand-500/10 group relative"
                      style={{
                        borderColor: isCurrent 
                          ? 'rgba(99, 102, 241, 0.8)' 
                          : isCompleted 
                            ? 'rgba(16, 185, 129, 0.6)' 
                            : 'rgba(51, 65, 85, 0.6)'
                      }}
                    >
                      {/* Top Unit Step Badge */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black px-2.5 py-1 rounded-md bg-slate-900 text-slate-300 border border-slate-800 flex items-center gap-1">
                            <GitMerge size={11} className="text-brand-400" /> UNIT {index + 1}
                          </span>

                          <div className={`
                            w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 shadow-md
                            ${isCurrent 
                              ? 'bg-gradient-to-tr from-brand-600 to-indigo-500 text-white ring-2 ring-brand-500/30 animate-pulse' 
                              : isCompleted 
                                ? 'bg-emerald-500 text-white' 
                                : 'bg-slate-900 text-slate-400 border border-slate-800'}
                          `}>
                            {isCompleted ? <CheckCircle2 size={15} /> : isCurrent ? <Play size={12} className="ml-0.5" /> : index + 1}
                          </div>
                        </div>

                        {/* Title & Description */}
                        <div>
                          <h3 className="text-sm font-extrabold text-white group-hover:text-brand-300 transition-colors line-clamp-2 leading-snug">
                            {unit.title}
                          </h3>
                          {unit.description && (
                            <p className="text-[11px] text-slate-400 leading-relaxed mt-1.5 line-clamp-3">
                              {unit.description}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Subtopics Badges */}
                      {unit.subtopics && unit.subtopics.length > 0 && (
                        <div className="pt-3 border-t border-slate-900/90 mt-3 space-y-1">
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Key Focus Areas:</span>
                          <div className="space-y-1">
                            {unit.subtopics.slice(0, 3).map((sub, sIdx) => (
                              <div key={sub.id || sIdx} className="text-[10px] text-slate-300 flex items-center gap-1.5 font-medium truncate">
                                <span className="w-1.5 h-1.5 rounded-full bg-brand-400 shrink-0"></span>
                                <span className="truncate">{sub.title}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <div className="w-72 shrink-0 p-5 rounded-2xl border border-slate-900/50 bg-slate-950/30 opacity-40 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-600">
                          <span className="font-bold text-[10px]">UNIT {index + 1}</span>
                          <Lock size={14} />
                        </div>
                        <h4 className="text-xs font-bold text-slate-500">{unit.title}</h4>
                      </div>
                      <span className="text-[10px] text-slate-600 pt-6">Upcoming Unit</span>
                    </div>
                  )}

                  {/* Horizontal Link Workflow Arrow & Line (Left-to-Right) */}
                  {!isLast && (
                    <div className="shrink-0 flex items-center px-1">
                      {isVisible ? (
                        <motion.div 
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.3 }}
                          className="flex items-center gap-1 text-brand-400 bg-brand-500/10 px-2 py-1.5 rounded-full border border-brand-500/20"
                        >
                          <div className="w-6 h-0.5 bg-gradient-to-r from-brand-500 to-indigo-500 rounded-full"></div>
                          <ChevronRight size={16} className="text-brand-400 animate-pulse" />
                        </motion.div>
                      ) : (
                        <div className="w-8 h-0.5 bg-slate-800/60 rounded-full"></div>
                      )}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Action Button Only - Clean Start Learning CTA (No Skip Animation Button) */}
        <div className="flex justify-center pt-2">
          <button
            onClick={onStartLearning}
            className="px-10 py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 via-indigo-600 to-cyber-purple hover:from-brand-500 text-white font-extrabold text-xs lg:text-sm shadow-xl shadow-brand-500/25 flex items-center gap-2.5 transition-all hover:scale-105"
          >
            <Sparkles size={18} />
            <span>Start Unit 1 Learning</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default SyllabusChainAnimation;

