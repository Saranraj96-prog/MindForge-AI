import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLearning } from '../context/LearningContext';
import { cleanTextForSpeech } from '../utils/speechCleaner';
import { speakWithTeacherVoice } from '../utils/voiceHelper';
import { LearningRoadmap } from '../components/learning/LearningRoadmap';
import { MindmapTree } from '../components/learning/MindmapTree';
import { SyllabusChainAnimation } from '../components/learning/SyllabusChainAnimation';
import { FlowchartVisualizer } from '../components/learning/FlowchartVisualizer';
import { TopicImage } from '../components/learning/TopicImage';
import { SubjectVisualModal } from '../components/learning/SubjectVisualModal';
import {
  Volume2, Play, Pause, Square, BookOpen, CheckCircle2, ArrowRight,
  Sparkles, Bot, Send, Calculator, Code2, Mic, Clock, GitMerge, Image,
  Layers, Layers2, FileText, Zap, Award
} from 'lucide-react';
import { tutorApi } from '../services/api';
import { useNavigate } from 'react-router-dom';

function roundPct(val) { return Math.round(val || 0); }
function maxOne(val) { return Math.max(1, val || 1); }

export const LearnPage = () => {
  const {
    learningJourney, activeUnit, activeContent,
    completeCurrentUnit, loading, showSyllabusAnimation, setShowSyllabusAnimation
  } = useLearning();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'workflow' | 'flashcards' | 'tutor'
  const [isVisualModalOpen, setIsVisualModalOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [voiceGender, setVoiceGender] = useState(() => localStorage.getItem('mindforge_preferred_voice_gender') || 'female');
  const [flippedCards, setFlippedCards] = useState({});
  const [tutorQuery, setTutorQuery] = useState('');
  const [tutorMessages, setTutorMessages] = useState([]);
  const [tutorLoading, setTutorLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false); setIsPaused(false);
    }
  }, [activeContent]);

  const handleVoiceGenderChange = (gender) => {
    setVoiceGender(gender);
    try { localStorage.setItem('mindforge_preferred_voice_gender', gender); } catch {}
    if (isPlaying) { handleStopReadAloud(); setTimeout(() => handlePlayReadAloudWithGender(gender), 100); }
  };

  const handlePlayReadAloudWithGender = (targetGender = voiceGender) => {
    if (!('speechSynthesis' in window)) { alert('Browser does not support Speech Synthesis.'); return; }
    if (isPaused) { window.speechSynthesis.resume(); setIsPaused(false); setIsPlaying(true); return; }
    const rawText = `${activeContent.title}. ${activeContent.explanation}. Summary: ${activeContent.quick_summary || ''}`;
    const cleanedText = cleanTextForSpeech(rawText);
    setIsPlaying(true); setIsPaused(false);
    speakWithTeacherVoice(cleanedText, targetGender, playbackSpeed, {
      onStart: () => { setIsPlaying(true); setIsPaused(false); },
      onEnd:   () => { setIsPlaying(false); setIsPaused(false); },
      onError: () => { setIsPlaying(false); setIsPaused(false); },
    });
  };

  const handlePlayReadAloud = () => handlePlayReadAloudWithGender(voiceGender);
  const handlePauseReadAloud = () => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause(); setIsPaused(true); setIsPlaying(false);
    }
  };
  const handleStopReadAloud = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsPlaying(false); setIsPaused(false);
  };
  const handleSpeedChange = (speed) => {
    setPlaybackSpeed(speed);
    if (isPlaying) { handleStopReadAloud(); setTimeout(handlePlayReadAloud, 100); }
  };

  const handleAskTutor = async (e) => {
    if (e) e.preventDefault();
    if (!tutorQuery.trim()) return;
    const userMsg = { role: 'user', text: tutorQuery };
    setTutorMessages(prev => [...prev, userMsg]);
    const currentQ = tutorQuery;
    setTutorQuery('');
    setTutorLoading(true);
    try {
      const res = await tutorApi.chat(currentQ, learningJourney.id, activeUnit?.id);
      setTutorMessages(prev => [...prev, { role: 'tutor', text: res.answer }]);
    } catch {
      setTutorMessages(prev => [...prev, { role: 'tutor', text: 'I am here to help! Try asking for a simpler explanation or a real-world analogy.' }]);
    } finally { setTutorLoading(false); }
  };

  const toggleFlip = (idx) => setFlippedCards(prev => ({ ...prev, [idx]: !prev[idx] }));

  if (!learningJourney || !activeContent) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="glass-panel p-10 rounded-3xl text-center space-y-5 max-w-md border border-white/[0.07] led-border">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mx-auto">
            <BookOpen className="w-8 h-8 text-indigo-400 animate-float" />
          </div>
          <h2 className="text-xl font-extrabold text-white">No Active Journey</h2>
          <p className="text-sm text-slate-400 leading-relaxed">Choose a topic or upload learning material to build your personalized AI curriculum.</p>
          <motion.button onClick={() => navigate('/home')}
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-sm rounded-2xl shadow-lg shadow-indigo-600/25">
            Start Learning Journey →
          </motion.button>
        </motion.div>
      </div>
    );
  }

  const units = learningJourney.units || [];
  const completedIds = learningJourney.completed_unit_ids || [];
  const currentIdx = units.findIndex(u => u.id === activeUnit?.id);
  const progressPct = roundPct((completedIds.length / maxOne(units.length)) * 100);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Syllabus Animation Overlay */}
      <AnimatePresence>
        {showSyllabusAnimation && (
          <SyllabusChainAnimation journey={learningJourney} onStartLearning={() => setShowSyllabusAnimation(false)} />
        )}
      </AnimatePresence>

      {/* ── Course Header Card ── */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 rounded-3xl border border-white/[0.07] space-y-4 relative overflow-hidden led-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
                {learningJourney.category}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Unit {currentIdx >= 0 ? currentIdx + 1 : 1} of {units.length}
              </span>
            </div>
            <h1 className="text-xl font-extrabold text-white">{learningJourney.title}</h1>
            <p className="text-xs text-slate-400">
              Current Module: <span className="text-indigo-300 font-semibold">{activeContent.title}</span>
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-xs text-slate-300">
              <Clock size={13} className="text-indigo-400" />
              <span>~{activeContent.estimated_read_time_minutes} min</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs font-bold text-indigo-300">
              <Award size={14} className="text-amber-400" />
              <span>{progressPct}% Complete</span>
            </div>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-white/[0.05]">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </motion.div>

      {/* ── Main Layout Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left Column: Lesson Content (2 cols) ── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Unit Navigation Tabs */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl glass-panel border border-white/[0.06] overflow-x-auto">
            {[
              { id: 'overview', label: 'Lesson Deep-Dive', icon: BookOpen },
              { id: 'workflow', label: 'Process Flowchart', icon: GitMerge, badge: activeContent.has_workflow ? 'ACTIVE' : null },
              { id: 'flashcards', label: 'Key Flashcards', icon: Sparkles, count: activeContent.key_points?.length || 0 },
              { id: 'tutor', label: 'AI Doubt Solver', icon: Bot }
            ].map(tab => {
              const Icon = tab.icon;
              const isSel = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                    isSel
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon size={14} className={isSel ? 'text-white' : 'text-slate-500'} />
                  <span>{tab.label}</span>
                  {tab.badge && <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">{tab.badge}</span>}
                  {tab.count > 0 && <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-white/10 text-white">{tab.count}</span>}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="tab-overview"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="glass-panel rounded-3xl border border-white/[0.07] overflow-hidden space-y-0"
              >
                {/* Subject Visual Image Header */}
                <div className="p-4 border-b border-white/[0.05]">
                  <TopicImage
                    topic={learningJourney.topic}
                    subtopic={activeContent.subtopic_title || ''}
                    category={learningJourney.category || ''}
                    title={activeContent.title}
                  />
                </div>

                <div className="p-6 lg:p-7 space-y-6">
                  {/* Voice Read Aloud Controller Bar */}
                  <div className="p-4 rounded-2xl bg-black/40 border border-white/[0.08] flex flex-wrap items-center justify-between gap-3 shadow-inner">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-pink-500/10 border border-pink-500/20">
                        <Volume2 className={`shrink-0 ${isPlaying ? 'text-pink-400 animate-pulse' : 'text-slate-400'}`} size={18} />
                      </div>
                      <div>
                        <span className="text-xs font-extrabold text-white block">AI Narration & Teacher Voice</span>
                        <span className="text-[10px] text-slate-400">Natural pause speech synthesis</span>
                      </div>
                      {/* Gender Selector */}
                      <div className="flex items-center gap-0.5 bg-black/40 border border-white/[0.06] p-0.5 rounded-xl ml-2">
                        {['female', 'male'].map(g => (
                          <button key={g} type="button" onClick={() => handleVoiceGenderChange(g)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${voiceGender === g
                              ? (g === 'female' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40')
                              : 'text-slate-400 hover:text-slate-200'}`}>
                            {g === 'female' ? '👩 Female' : '👨 Male'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isPlaying ? (
                        <button onClick={handlePauseReadAloud} className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1.5 shadow">
                          <Pause size={13} /> Pause
                        </button>
                      ) : (
                        <button onClick={handlePlayReadAloud} className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/20">
                          <Play size={12} /> Read Aloud
                        </button>
                      )}
                      <button onClick={handleStopReadAloud} className="p-2 rounded-xl bg-white/[0.04] text-slate-400 hover:text-white text-xs border border-white/[0.06]">
                        <Square size={13} />
                      </button>
                      <select value={playbackSpeed} onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
                        className="bg-black/40 border border-white/[0.08] text-xs font-bold text-slate-300 rounded-xl px-2.5 py-1.5 focus:outline-none">
                        {[0.75, 1.0, 1.25, 1.5, 2.0].map(s => <option key={s} value={s}>{s}x Speed</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Main Text Content */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-400 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 inline-block">
                      {activeContent.subtopic_title}
                    </span>
                    <h2 className="text-2xl font-extrabold text-white leading-tight">{activeContent.title}</h2>
                    <div className="text-sm text-slate-200 leading-relaxed font-normal space-y-4 whitespace-pre-wrap pt-2">
                      {activeContent.explanation}
                    </div>
                  </div>

                  {/* Real-World Domain Examples */}
                  {activeContent.examples?.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <p className="text-xs font-bold text-white flex items-center gap-2">
                        <Sparkles size={14} className="text-amber-400" /> Domain Application Examples
                      </p>
                      {activeContent.examples.map((ex, i) => (
                        <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                          className="p-4 rounded-2xl bg-indigo-950/15 border border-indigo-500/20 space-y-1.5">
                          <h4 className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" /> {ex.title}
                          </h4>
                          <p className="text-xs text-slate-300 leading-relaxed pl-3 border-l-2 border-indigo-500/30">{ex.description}</p>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {/* Quick Summary Box */}
                  <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-950/30 via-slate-900 to-violet-950/20 border border-indigo-500/25 space-y-1.5 shadow-lg">
                    <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                      <Zap size={14} className="text-amber-400" /> Executive Lesson Takeaway
                    </span>
                    <p className="text-xs text-slate-200 leading-relaxed">{activeContent.quick_summary}</p>
                  </div>

                  {/* Completion & Subject Visual Action Bar */}
                  <div className="pt-5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
                    <motion.button
                      onClick={() => setIsVisualModalOpen(true)}
                      whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                      className="px-5 py-3 rounded-2xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 font-bold text-xs shadow flex items-center gap-2"
                    >
                      <Image size={16} /> 🖼️ View Subject Diagrams & Visuals
                    </motion.button>

                    <motion.button
                      onClick={() => completeCurrentUnit(activeContent.estimated_read_time_minutes * 60)}
                      whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                      className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 text-white font-bold text-xs shadow-xl shadow-emerald-600/25 flex items-center gap-2"
                    >
                      <CheckCircle2 size={16} /> Complete & Continue →
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'workflow' && (
              <motion.div
                key="tab-workflow"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {activeContent.has_workflow && activeContent.optional_workflow ? (
                  <FlowchartVisualizer
                    workflow={activeContent.optional_workflow}
                    topic={learningJourney.topic}
                    category={learningJourney.category}
                  />
                ) : (
                  <div className="glass-panel p-8 rounded-3xl border border-white/[0.07] text-center space-y-3">
                    <GitMerge size={32} className="text-indigo-400 mx-auto" />
                    <h3 className="text-sm font-bold text-white">Standard Process Sequence</h3>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      This unit focuses on conceptual definitions. Review the main lesson deep-dive or explore flashcards.
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'flashcards' && (
              <motion.div
                key="tab-flashcards"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="glass-panel p-6 lg:p-7 rounded-3xl border border-white/[0.07] space-y-5"
              >
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles size={16} className="text-amber-400" /> Interactive Unit Flashcards
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Click any card to flip and test your recall:</p>
                </div>

                {activeContent.key_points?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activeContent.key_points.map((kp, idx) => (
                      <motion.div key={idx} onClick={() => toggleFlip(idx)}
                        whileHover={{ scale: 1.02 }}
                        className="perspective-1000 cursor-pointer"
                        style={{ height: '120px' }}
                      >
                        <motion.div
                          className="relative w-full h-full transform-style-3d"
                          animate={{ rotateY: flippedCards[idx] ? 180 : 0 }}
                          transition={{ duration: 0.5, ease: 'easeInOut' }}
                        >
                          {/* Front */}
                          <div className="absolute inset-0 backface-hidden glass-panel border border-indigo-500/20 rounded-2xl flex items-center justify-center p-4 text-center hover:border-indigo-400/40 shadow-lg">
                            <p className="text-xs font-bold text-white">{kp.front} <span className="text-indigo-400 block mt-1 text-[10px]">🔄 Click to Reveal</span></p>
                          </div>
                          {/* Back */}
                          <div className="absolute inset-0 backface-hidden rotate-y-180 bg-gradient-to-br from-indigo-950/80 via-slate-900 to-violet-950/80 border border-indigo-500/40 rounded-2xl flex items-center justify-center p-4 text-center shadow-xl">
                            <p className="text-xs font-bold text-emerald-300">{kp.back}</p>
                          </div>
                        </motion.div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No flashcards available for this unit.</p>
                )}
              </motion.div>
            )}

            {activeTab === 'tutor' && (
              <motion.div
                key="tab-tutor"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="glass-panel p-6 rounded-3xl border border-white/[0.07] space-y-4"
              >
                <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                  <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                    <Bot className="text-indigo-400" size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">AI Doubt Solver & Tutor</h3>
                    <p className="text-[11px] text-slate-400">Ask any question about {activeContent.title}</p>
                  </div>
                </div>

                {tutorMessages.length > 0 ? (
                  <div className="space-y-3 max-h-64 overflow-y-auto p-4 bg-black/40 rounded-2xl border border-white/[0.06]">
                    {tutorMessages.map((msg, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                        className={`text-xs p-3.5 rounded-2xl ${msg.role === 'user'
                          ? 'bg-indigo-600 text-white ml-8 rounded-br-none shadow'
                          : 'bg-white/[0.05] text-slate-200 border border-white/[0.06] rounded-bl-none shadow-sm'}`}>
                        {msg.text}
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.05] text-center space-y-2">
                    <Bot size={24} className="text-indigo-400 mx-auto" />
                    <p className="text-xs text-slate-300 font-semibold">Need clarification on key concepts?</p>
                    <p className="text-[11px] text-slate-500">Ask your AI Tutor for simpler analogies, real-world examples, or exam tips!</p>
                  </div>
                )}

                <form onSubmit={handleAskTutor} className="flex items-center gap-2">
                  <input type="text" placeholder={`Ask a doubt about ${activeContent.title}...`}
                    value={tutorQuery} onChange={(e) => setTutorQuery(e.target.value)}
                    className="flex-1 bg-black/40 border border-white/[0.08] rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 transition-all" />
                  <motion.button type="submit" disabled={!tutorQuery.trim() || tutorLoading}
                    whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 disabled:opacity-50 flex items-center gap-1.5">
                    <Send size={13} /> {tutorLoading ? '...' : 'Ask'}
                  </motion.button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Right Column: Roadmap & Navigation ── */}
        <div className="space-y-5">
          <LearningRoadmap />
          <motion.button onClick={() => navigate('/oral-practice')}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-600 text-white font-bold text-xs shadow-xl shadow-indigo-500/25 flex items-center justify-center gap-2">
            <Mic size={16} /> Start Oral Practice Evaluation
          </motion.button>
        </div>
      </div>

      {/* Mindmap Interactive Hierarchy */}
      <MindmapTree learningId={learningJourney.id} initialTopic={learningJourney.topic} />

      {/* Subject Visual Diagrams Modal */}
      <SubjectVisualModal
        isOpen={isVisualModalOpen}
        onClose={() => setIsVisualModalOpen(false)}
        topic={learningJourney.topic}
        unitTitle={activeContent.title}
        category={learningJourney.category}
      />
    </div>
  );
};
