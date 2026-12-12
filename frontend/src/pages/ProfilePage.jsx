import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useLearning } from '../context/LearningContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { progressApi } from '../services/api';
import {
  User, Download, Volume2, Gauge, Target, ShieldCheck, Settings,
  Sparkles, LogOut, Mail, Calendar, CheckCircle2, Clock, AlertTriangle, Palette, Zap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const cardVariants = {
  hidden: { opacity: 0, y: 15 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } }
};

export const ProfilePage = () => {
  const { learningJourney } = useLearning();
  const { user, logout, getUserInitials, verifyAccount } = useAuth();
  const { theme, setTheme, themes } = useTheme();
  const [speechSpeed, setSpeechSpeed] = useState(1.0);
  const [targetHours, setTargetHours] = useState(5);
  const [verifying, setVerifying] = useState(false);
  const [verifySuccess, setVerifySuccess] = useState(false);
  const navigate = useNavigate();

  const handleDownloadCSV = () => {
    if (!learningJourney) { alert('No active learning journey to export.'); return; }
    const url = progressApi.exportCSVUrl(learningJourney.id);
    window.open(url, '_blank');
  };

  const handleVerify = async () => {
    setVerifying(true);
    const ok = await verifyAccount();
    setVerifying(false);
    if (ok) setVerifySuccess(true);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const initials = getUserInitials();
  const joinDate = user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : null;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* ── Profile Hero Card ── */}
      <motion.div
        variants={cardVariants} initial="hidden" animate="show"
        className="glass-panel p-7 lg:p-8 rounded-3xl border border-indigo-500/15 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(10,16,35,0.95), rgba(139,92,246,0.05))' }}
      >
        {/* Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {/* Avatar */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="relative"
            >
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center font-extrabold text-2xl text-white shadow-xl"
                style={{ background: `linear-gradient(135deg, ${user?.avatar_color || '#6366f1'}, ${user?.avatar_color || '#8b5cf6'}bb)`, boxShadow: `0 0 30px ${user?.avatar_color || '#6366f1'}40` }}
              >
                {initials}
              </div>
              {user?.is_verified && (
                <div className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg">
                  <ShieldCheck size={14} className="text-white" />
                </div>
              )}
            </motion.div>

            {/* User Info */}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-extrabold text-white">{user?.full_name || user?.username}</h1>
                {user?.is_verified ? (
                  <span className="verified-badge"><ShieldCheck size={10} /> Verified</span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">Unverified</span>
                )}
              </div>
              <p className="text-sm text-slate-400 mt-0.5">@{user?.username}</p>
              <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                <span className="flex items-center gap-1"><Mail size={12} /> {user?.email}</span>
                {joinDate && <span className="flex items-center gap-1"><Calendar size={12} /> Joined {joinDate}</span>}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            {!user?.is_verified && !verifySuccess && (
              <motion.button onClick={handleVerify} disabled={verifying}
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow disabled:opacity-50 flex items-center gap-2">
                {verifying ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <CheckCircle2 size={14} />}
                {verifying ? 'Verifying...' : 'Verify Account'}
              </motion.button>
            )}
            {verifySuccess && (
              <span className="px-4 py-2.5 rounded-xl bg-emerald-500/10 text-emerald-300 font-bold text-xs border border-emerald-500/25 flex items-center gap-2">
                <CheckCircle2 size={14} /> Account Verified!
              </span>
            )}
            <motion.button onClick={handleDownloadCSV}
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 flex items-center gap-2">
              <Download size={14} /> Export CSV Report
            </motion.button>
            <motion.button onClick={handleLogout}
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              className="px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 font-bold text-xs border border-red-500/20 flex items-center gap-2">
              <LogOut size={14} /> Sign Out
            </motion.button>
          </div>
        </div>

        {/* Active Journey Progress */}
        {learningJourney && (
          <div className="relative mt-6 pt-5 border-t border-white/[0.05] flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500 mb-0.5">Current Learning Journey</p>
              <p className="text-sm font-bold text-white">{learningJourney.title}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Progress</p>
              <p className="text-lg font-extrabold text-indigo-400">
                {Math.round(((learningJourney.completed_unit_ids?.length || 0) / Math.max(1, learningJourney.units?.length || 1)) * 100)}%
              </p>
            </div>
          </div>
        )}
      </motion.div>

      {/* ── Settings Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Theme Customizer Card */}
        <motion.div variants={cardVariants} initial="hidden" animate="show" transition={{ delay: 0.05 }}
          className="md:col-span-2 glass-panel led-border p-6 rounded-3xl border border-indigo-500/20 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Palette className="text-indigo-400" size={18} /> Workspace Theme & Visual Effects
            </h2>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-gradient-to-r from-indigo-500/20 to-pink-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
              <Zap size={11} className="text-amber-400" /> Moving LED FX Active
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Select a custom color theme. Changes apply dynamically across all workspace layouts, sidebars, and cards.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {themes.map((t) => {
              const isSelected = theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={`relative p-3 rounded-2xl border text-left transition-all duration-200 group flex flex-col justify-between h-24 ${
                    isSelected
                      ? 'border-indigo-400 bg-indigo-500/10 shadow-[0_0_20px_rgba(99,102,241,0.25)] scale-[1.03]'
                      : 'border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05] hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div
                      className="w-6 h-6 rounded-full border border-white/20 shadow-inner"
                      style={{ background: t.previewGradient }}
                    />
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    )}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block truncate">{t.name}</span>
                    <span className="text-[10px] text-slate-400 block truncate">{t.isDark ? 'Dark' : 'Light'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
        {/* Voice Settings */}
        <motion.div variants={cardVariants} initial="hidden" animate="show" transition={{ delay: 0.1 }}
          className="glass-panel p-6 rounded-2xl border border-white/[0.07] space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Volume2 className="text-pink-400" size={17} /> Read Aloud & Voice Preferences
          </h2>
          <div className="space-y-3 text-xs">
            <div className="space-y-2">
              <label className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Gauge size={13} /> Playback Speed ({speechSpeed}x)
              </label>
              <div className="flex items-center gap-1">
                {[0.75, 1.0, 1.25, 1.5, 2.0].map(s => (
                  <button key={s} onClick={() => setSpeechSpeed(s)}
                    className={`flex-1 py-2 rounded-xl font-bold transition-all ${speechSpeed === s
                      ? 'bg-indigo-600 text-white shadow'
                      : 'bg-white/[0.04] border border-white/[0.06] text-slate-400 hover:text-slate-200 hover:bg-white/[0.07]'}`}>
                    {s}x
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              SpeechCleaner pipeline removes Markdown symbols and inserts natural pauses after headings.
            </p>
          </div>
        </motion.div>

        {/* Study Target */}
        <motion.div variants={cardVariants} initial="hidden" animate="show" transition={{ delay: 0.15 }}
          className="glass-panel p-6 rounded-2xl border border-white/[0.07] space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Target className="text-emerald-400" size={17} /> Weekly Study Target
          </h2>
          <div className="space-y-3 text-xs">
            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Clock size={13} /> Target Weekly Hours
              </label>
              <div className="flex items-center gap-2">
                <input type="number" value={targetHours} onChange={(e) => setTargetHours(parseInt(e.target.value) || 5)}
                  min="1" max="60"
                  className="flex-1 bg-black/30 border border-white/[0.07] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500/50 transition-all" />
                <span className="text-slate-400 font-medium">hrs/week</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Analytics engine uses this target to compute your performance index and study velocity.
            </p>
          </div>
        </motion.div>

        {/* Account Security */}
        <motion.div variants={cardVariants} initial="hidden" animate="show" transition={{ delay: 0.2 }}
          className="glass-panel p-6 rounded-2xl border border-white/[0.07] space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="text-indigo-400" size={17} /> Account Security
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              <div className="flex items-center gap-2 text-xs">
                {user?.is_verified
                  ? <><CheckCircle2 size={14} className="text-emerald-400" /><span className="text-emerald-300 font-semibold">Account Verified</span></>
                  : <><AlertTriangle size={14} className="text-amber-400" /><span className="text-amber-300 font-semibold">Account Not Verified</span></>
                }
              </div>
              {!user?.is_verified && (
                <button onClick={handleVerify} disabled={verifying}
                  className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors">
                  Verify Now
                </button>
              )}
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              <div className="flex items-center gap-2 text-xs">
                <CheckCircle2 size={14} className="text-emerald-400" />
                <span className="text-slate-300 font-semibold">JWT Auth Active</span>
              </div>
              <span className="text-[10px] text-slate-500">7-day session</span>
            </div>
          </div>
        </motion.div>

        {/* App Info */}
        <motion.div variants={cardVariants} initial="hidden" animate="show" transition={{ delay: 0.25 }}
          className="glass-panel p-6 rounded-2xl border border-white/[0.07] space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="text-amber-400" size={17} /> About MindForge AI
          </h2>
          <div className="space-y-2 text-xs text-slate-400">
            <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
              <span>Version</span><span className="text-indigo-400 font-bold">v2.0.0</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
              <span>AI Providers</span><span className="text-white font-semibold">Gemini · Groq · OpenAI</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
              <span>Auth Backend</span><span className="text-white font-semibold">MySQL + JWT</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span>Domains</span><span className="text-white font-semibold">Medicine · Law · CS · More</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
