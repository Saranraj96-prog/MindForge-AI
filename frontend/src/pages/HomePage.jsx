import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLearning } from '../context/LearningContext';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles, UploadCloud, BookOpen, ArrowRight, BrainCircuit,
  Search, Zap, FlaskConical, Scale, Cpu, Atom, Globe, BookOpenText
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SAMPLE_TOPICS = [
  { title: 'Human Anatomy & Physiology', category: 'Medicine', icon: FlaskConical, color: '#0d9488', bg: 'from-teal-500/10 to-teal-900/5', border: 'border-teal-500/20 hover:border-teal-400/40', badge: 'bg-teal-500/10 text-teal-300', emoji: '🫀' },
  { title: 'Indus Valley & Ancient Civilizations', category: 'Archaeology', icon: Globe, color: '#f59e0b', bg: 'from-amber-500/10 to-amber-900/5', border: 'border-amber-500/20 hover:border-amber-400/40', badge: 'bg-amber-500/10 text-amber-300', emoji: '🏺' },
  { title: 'Contract Law & Torts', category: 'Law', icon: Scale, color: '#3b82f6', bg: 'from-blue-500/10 to-blue-900/5', border: 'border-blue-500/20 hover:border-blue-400/40', badge: 'bg-blue-500/10 text-blue-300', emoji: '⚖️' },
  { title: 'Machine Learning & Neural Networks', category: 'Computer Science', icon: Cpu, color: '#8b5cf6', bg: 'from-violet-500/10 to-violet-900/5', border: 'border-violet-500/20 hover:border-violet-400/40', badge: 'bg-violet-500/10 text-violet-300', emoji: '🤖' },
  { title: 'Quantum Mechanics & Wave Functions', category: 'Physics', icon: Atom, color: '#06b6d4', bg: 'from-cyan-500/10 to-cyan-900/5', border: 'border-cyan-500/20 hover:border-cyan-400/40', badge: 'bg-cyan-500/10 text-cyan-300', emoji: '⚛️' },
  { title: 'World History & Political Movements', category: 'History', icon: BookOpenText, color: '#ec4899', bg: 'from-pink-500/10 to-pink-900/5', border: 'border-pink-500/20 hover:border-pink-400/40', badge: 'bg-pink-500/10 text-pink-300', emoji: '🌍' },
];

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } }
};

export const HomePage = () => {
  const { startJourney, loading, learningJourney } = useLearning();
  const { user } = useAuth();
  const [topicInput, setTopicInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();

  const handleStart = async (e) => {
    e.preventDefault();
    if (!topicInput.trim() && !selectedFile) return;
    const topic = topicInput.trim() || (selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, '') : 'Custom Topic');
    await startJourney(topic, selectedFile);
    navigate('/learn');
  };

  const handleTopicClick = async (topic) => {
    setTopicInput(topic.title);
    await startJourney(topic.title);
    navigate('/learn');
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return '☀️ Good morning';
    if (h < 17) return '🌤️ Good afternoon';
    return '🌙 Good evening';
  };

  const completedUnits = learningJourney?.completed_unit_ids?.length || 0;
  const totalUnits = learningJourney?.units?.length || 0;

  const hoursLearnt = (completedUnits * 0.5).toFixed(1) + 'h';
  const progressPct = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) + '%' : '0%';
  const coursesOngoing = (learningJourney && completedUnits < totalUnits) ? 1 : 0;
  const coursesComplete = (learningJourney && totalUnits > 0 && completedUnits >= totalUnits) ? 1 : 0;

  const userStats = [
    { label: 'Hours Learnt', value: hoursLearnt, icon: '⏱️' },
    { label: 'Progress', value: progressPct, icon: '📊' },
    { label: 'Courses Ongoing', value: coursesOngoing, icon: '📚' },
    { label: 'Courses Complete', value: coursesComplete, icon: '🎓' },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* ── Greeting ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <p className="text-sm text-slate-400">{greeting()}, <span className="text-white font-bold">{user?.full_name || user?.username || 'Learner'}</span> 👋</p>
          <h1 className="text-2xl font-extrabold text-white mt-0.5">
            What would you like to <span className="gradient-text">learn today?</span>
          </h1>
        </div>
        {/* User Stats row */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {userStats.map(s => (
            <div key={s.label} className="flex flex-col items-center px-3 py-2 glass-panel rounded-2xl border border-white/[0.06] hover:border-indigo-500/20 transition-all shrink-0">
              <span className="text-base mb-0.5">{s.icon}</span>
              <span className="text-xs font-extrabold text-white">{s.value}</span>
              <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">{s.label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Hero Input Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="relative rounded-3xl overflow-hidden border border-indigo-500/15 led-border"
        style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.06) 0%, rgba(10,16,35,0.95) 60%, rgba(139,92,246,0.06) 100%)' }}
      >
        {/* Glow spots */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative p-8 lg:p-10 space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-bold">
            <BrainCircuit size={13} />
            <span>Adaptive AI Learning Workspace</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
            MindForge AI builds a personalized, step-by-step curriculum for <em>any subject</em>—Medicine, History, Law, CS, Physics, Archaeology, and more.
          </p>

          {/* Search form */}
          <form onSubmit={handleStart} className="space-y-3 max-w-2xl">
            <div className={`relative transition-all duration-300 ${focused ? 'scale-[1.01]' : ''}`}>
              <div className={`flex items-center bg-[#06091a] border rounded-2xl overflow-hidden transition-all duration-300 ${focused ? 'border-indigo-500/60 shadow-[0_0_30px_rgba(99,102,241,0.15)]' : 'border-white/[0.08]'}`}>
                <Search className="w-4 h-4 text-slate-500 ml-5 shrink-0" />
                <input
                  type="text"
                  id="topic-input"
                  placeholder="Enter any topic (e.g. Human Anatomy, Machine Learning, Contract Law...)"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  className="flex-1 bg-transparent px-4 py-4 text-sm text-white placeholder-slate-500 focus:outline-none"
                />
                <motion.button
                  type="submit"
                  disabled={loading || (!topicInput.trim() && !selectedFile)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="m-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 disabled:opacity-50 transition-all flex items-center gap-1.5"
                >
                  {loading ? (
                    <><div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Building...</>
                  ) : (
                    <><Zap size={13} /> Start Learning</>
                  )}
                </motion.button>
              </div>
            </div>

            {/* File Upload */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-xs">
              <div className="flex items-center gap-2 text-slate-400">
                <UploadCloud size={16} className="text-indigo-400" />
                <span>Or upload notes / textbooks (PDF, DOCX, PPTX, TXT, Images):</span>
              </div>
              <label className="px-3.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.08] border border-white/[0.08] text-slate-200 text-xs font-semibold cursor-pointer transition-all">
                {selectedFile ? `📄 ${selectedFile.name}` : 'Browse File'}
                <input type="file" onChange={(e) => setSelectedFile(e.target.files[0])} accept=".pdf,.docx,.pptx,.txt,.png,.jpg" className="hidden" />
              </label>
            </div>
          </form>
        </div>
      </motion.div>

      {/* ── Topic Cards ── */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="text-amber-400" size={15} />
          <h2 className="text-sm font-bold text-white">Explore Suggested Learning Journeys</h2>
        </div>

        <motion.div
          variants={containerVariants} initial="hidden" animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {SAMPLE_TOPICS.map((topic, idx) => {
            const Icon = topic.icon;
            return (
              <motion.div
                key={idx}
                variants={cardVariants}
                whileHover={{ y: -5, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleTopicClick(topic)}
                className={`glass-panel p-5 rounded-2xl border cursor-pointer space-y-3 transition-all bg-gradient-to-br ${topic.bg} ${topic.border} card-lift`}
              >
                <div className="flex items-start justify-between">
                  <div className="p-2.5 rounded-xl" style={{ background: topic.color + '20' }}>
                    <Icon size={18} style={{ color: topic.color }} />
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${topic.badge} border border-white/5`}>
                    {topic.category}
                  </span>
                </div>

                <div>
                  <div className="text-base mb-0.5">{topic.emoji}</div>
                  <h3 className="text-sm font-bold text-white leading-snug">{topic.title}</h3>
                </div>

                <div className="flex items-center gap-1 text-xs font-semibold pt-1" style={{ color: topic.color }}>
                  <span>Start AI Path</span>
                  <ArrowRight size={12} />
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* ── Active Journey Resume Banner ── */}
      <AnimatePresence>
        {learningJourney && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="glass-panel p-5 rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-950/20 via-slate-900 to-emerald-950/10 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-emerald-500/10">
                <BookOpen size={18} className="text-emerald-400" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Active Journey</span>
                <h3 className="text-sm font-bold text-white">{learningJourney.title}</h3>
                <p className="text-xs text-slate-400">{learningJourney.units?.length || 0} Units · {learningJourney.category}</p>
              </div>
            </div>
            <motion.button
              onClick={() => navigate('/learn')}
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center gap-1.5 shrink-0"
            >
              <BookOpen size={13} /> Resume Course
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
