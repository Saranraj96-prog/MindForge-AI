import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Lock, Play, Sparkles, BookOpen } from 'lucide-react';
import { useLearning } from '../../context/LearningContext';

export const LearningRoadmap = () => {
  const { learningJourney, activeUnit, selectUnit } = useLearning();

  if (!learningJourney || !learningJourney.units) return null;

  const completedIds = learningJourney.completed_unit_ids || [];
  const units = learningJourney.units;

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-200 uppercase tracking-wider">
          <Sparkles size={16} className="text-brand-400" />
          <span>Interactive Learning Roadmap</span>
        </div>
        <span className="text-[11px] font-semibold text-brand-300">
          {completedIds.length} / {units.length} Units Mastered
        </span>
      </div>

      {/* Roadmap Vertical Node Chain */}
      <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-800">
        {units.map((unit, index) => {
          const isCompleted = completedIds.includes(unit.id);
          const isCurrent = activeUnit?.id === unit.id;
          const isLocked = !isCompleted && !isCurrent && index > (learningJourney.current_unit_index || 0);

          return (
            <motion.div
              key={unit.id}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.08 }}
              className="relative group"
            >
              {/* Status Marker Badge */}
              <button
                onClick={() => !isLocked && selectUnit(learningJourney.id, unit.id)}
                disabled={isLocked}
                className={`
                  absolute -left-6 top-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-md
                  ${isCompleted 
                    ? 'bg-emerald-500 text-white ring-4 ring-emerald-500/20' 
                    : isCurrent 
                      ? 'bg-brand-600 text-white ring-4 ring-brand-500/30 animate-pulse' 
                      : 'bg-slate-900 border border-slate-800 text-slate-600'}
                `}
              >
                {isCompleted ? (
                  <CheckCircle2 size={14} />
                ) : isCurrent ? (
                  <Play size={12} className="ml-0.5" />
                ) : (
                  <Lock size={12} />
                )}
              </button>

              {/* Node Info Box */}
              <div 
                onClick={() => !isLocked && selectUnit(learningJourney.id, unit.id)}
                className={`
                  p-4 rounded-xl border transition-all cursor-pointer space-y-1.5
                  ${isCurrent 
                    ? 'bg-brand-950/30 border-brand-500/60 shadow-lg shadow-brand-500/10' 
                    : isCompleted 
                      ? 'bg-slate-950/60 border-slate-800 hover:border-slate-700' 
                      : 'bg-slate-950/30 border-slate-900 opacity-60 cursor-not-allowed'}
                `}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-slate-400 border border-slate-800">
                    UNIT {index + 1}
                  </span>
                  <span className={`text-[10px] font-bold ${isCompleted ? 'text-emerald-400' : isCurrent ? 'text-brand-400' : 'text-slate-500'}`}>
                    {isCompleted ? '✓ Completed' : isCurrent ? '● Active Lesson' : '🔒 Locked'}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-white group-hover:text-brand-300 transition-colors">
                  {unit.title}
                </h4>

                <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                  {unit.description}
                </p>

                {/* Core Concept Badges & Prerequisites */}
                <div className="pt-2 border-t border-slate-900 flex flex-wrap items-center gap-1.5">
                  {unit.prerequisites && unit.prerequisites.length > 0 && index > 0 && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                      Prereq: {typeof unit.prerequisites[0] === 'string' ? unit.prerequisites[0].slice(0, 30) : 'Previous Unit'}
                    </span>
                  )}
                  {(unit.core_concepts || unit.subtopics || []).slice(0, 2).map((c, cIdx) => (
                    <span key={cIdx} className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                      • {typeof c === 'string' ? c : c.title}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
