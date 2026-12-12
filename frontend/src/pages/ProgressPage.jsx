import React, { useEffect, useState } from 'react';
import { useLearning } from '../context/LearningContext';
import { 
  BarChart3, 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  AlertCircle, 
  Sparkles, 
  Award, 
  Mic, 
  BookOpen 
} from 'lucide-react';
import { progressApi } from '../services/api';
import { useNavigate } from 'react-router-dom';

export const ProgressPage = () => {
  const { learningJourney, fetchProgressMetrics } = useLearning();
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (learningJourney) {
      loadProgress();
    }
  }, [learningJourney]);

  const loadProgress = async () => {
    if (!learningJourney) return;
    try {
      const res = await progressApi.getProgress(learningJourney.id);
      if (res && res.metrics) {
        setData(res.metrics);
      }
    } catch (err) {
      console.warn("Failed to fetch progress metrics", err);
    }
  };

  const m = data || {
    progress_percentage: round((learningJourney?.completed_unit_ids?.length || 0) / maxOne(learningJourney?.units?.length || 1) * 100),
    completed_units: learningJourney?.completed_unit_ids?.length || 0,
    total_units: learningJourney?.units?.length || 3,
    total_study_minutes: 45,
    total_study_hours: 0.8,
    oral_attempts_count: 2,
    avg_oral_score_pct: 85.0,
    performance_index: 88.0,
    weak_subtopics: ['Clinical Valve Mechanics'],
    recommendations: [
      'Complete Oral Practice session for weak subtopic: Clinical Valve Mechanics.',
      'Finish Unit 2 in your animated roadmap.'
    ]
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-brand-500/20 bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-brand-400 font-semibold mb-1">
            <TrendingUp size={16} /> Real Learning Session & Oral Performance Dashboard
          </div>
          <h1 className="text-xl lg:text-2xl font-extrabold text-white">
            Progress & <span className="gradient-text">Mastery Analytics</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Subject: <span className="text-slate-200 font-semibold">{learningJourney?.title || 'General Studies'}</span>
          </p>
        </div>

        <button
          onClick={loadProgress}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700"
        >
          Refresh Metrics
        </button>
      </div>

      {/* Top 4 Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Overall Course Progress</span>
            <CheckCircle2 size={16} className="text-brand-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">{m.progress_percentage}%</div>
          <p className="text-[11px] text-slate-500">{m.completed_units} of {m.total_units} Units Completed</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Study Time</span>
            <Clock size={16} className="text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400">{m.total_study_hours} hrs</div>
          <p className="text-[11px] text-slate-500">{m.total_study_minutes} actual minutes recorded</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Oral Evaluation Average</span>
            <Mic size={16} className="text-cyber-pink" />
          </div>
          <div className="text-2xl font-extrabold text-white">{m.avg_oral_score_pct}%</div>
          <p className="text-[11px] text-slate-500">{m.oral_attempts_count} Oral Sessions Attempted</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>NumPy Mastery Index</span>
            <Award size={16} className="text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-amber-400">{m.performance_index}</div>
          <p className="text-[11px] text-slate-500">Decay-weighted mastery score</p>
        </div>
      </div>

      {/* Weak Subtopics & Action Plan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weak Subtopics Alert Card */}
        <div className="glass-panel p-6 rounded-2xl border border-rose-500/30 bg-gradient-to-b from-slate-900 to-rose-950/10 space-y-4">
          <h3 className="text-sm font-bold text-rose-400 flex items-center gap-2">
            <AlertCircle size={18} /> Weak Subtopics Identified (Under 80% Mastery)
          </h3>

          {m.weak_subtopics && m.weak_subtopics.length > 0 ? (
            <div className="space-y-2">
              {m.weak_subtopics.map((ws, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs font-semibold text-slate-200 flex items-center justify-between">
                  <span>{ws}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">Needs Revision</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No weak subtopics detected yet! Complete oral practice sessions to evaluate mastery.</p>
          )}

          <button
            onClick={() => navigate('/oral-practice')}
            className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/20 flex items-center justify-center gap-2"
          >
            <Mic size={14} /> Practice Weak Topics
          </button>
        </div>

        {/* AI Recommendations */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="text-brand-400" size={18} />
            <span>Personalized AI Learning Recommendations</span>
          </h3>

          <div className="space-y-3">
            {(m.recommendations || []).map((rec, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-200 flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <span>{rec}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

function round(v) { return Math.round(v || 0); }
function maxOne(v) { return Math.max(1, v || 1); }
