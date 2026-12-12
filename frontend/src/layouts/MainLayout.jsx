import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLearning } from '../context/LearningContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  BrainCircuit,
  Home,
  BookOpenCheck,
  Bot,
  Mic,
  BarChart3,
  User,
  Sparkles,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  ChevronRight,
  Zap,
  Palette
} from 'lucide-react';

const navItems = [
  { path: '/home',          label: 'Home',          icon: Home,         desc: 'Dashboard' },
  { path: '/learn',         label: 'Learn',         icon: BookOpenCheck, desc: 'AI Curriculum' },
  { path: '/ai-tutor',      label: 'AI Tutor',      icon: Bot,          desc: 'Doubt Solver' },
  { path: '/oral-practice', label: 'Oral Practice', icon: Mic,          desc: 'Voice Eval',   hot: true },
  { path: '/progress',      label: 'Progress',      icon: BarChart3,    desc: 'Analytics' },
  { path: '/profile',       label: 'Profile',       icon: User,         desc: 'Settings' },
];

export const MainLayout = ({ children }) => {
  const { learningJourney } = useLearning();
  const { user, logout, getUserInitials } = useAuth();
  const { theme, setTheme, themes } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const initials = getUserInitials();

  return (
    <div className="min-h-screen flex flex-col bg-[#060b16] text-slate-100">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="orb orb-1" style={{ opacity: 0.5 }} />
        <div className="orb orb-2" style={{ opacity: 0.4 }} />
      </div>

      {/* ─── Top Header ─── */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#060b16]/80 backdrop-blur-2xl px-4 lg:px-6 py-3 flex items-center justify-between">
        {/* Left: Hamburger + Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-400 hover:text-white rounded-xl bg-white/5 hover:bg-white/10 transition-all"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <NavLink to="/home" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-500 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-[#060b16] rounded-[10px] flex items-center justify-center">
                <BrainCircuit className="w-4 h-4 text-indigo-400 group-hover:rotate-12 transition-transform" />
              </div>
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight gradient-text">MindForge AI</span>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">PRO</span>
              </div>
              <p className="text-[10px] text-slate-500">Adaptive AI Learning</p>
            </div>
          </NavLink>
        </div>

        {/* Center: Active Journey badge */}
        <div className="hidden lg:flex items-center gap-2">
          {learningJourney && (
            <motion.div
              initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 bg-indigo-500/5 border border-indigo-500/15 rounded-xl px-3 py-1.5 text-xs"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <BookOpenCheck className="w-3.5 h-3.5 text-indigo-400" />
              <span className="max-w-[160px] truncate font-semibold text-slate-200">{learningJourney.title}</span>
            </motion.div>
          )}
        </div>

        {/* Right: Theme Switcher + User */}
        <div className="flex items-center gap-2">
          {/* Quick Theme Switcher */}
          <div className="relative group">
            <button
              className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-slate-300 hover:text-white transition-all flex items-center gap-1 text-xs"
              title="Change Workspace Theme"
            >
              <Palette size={15} className="text-indigo-400" />
            </button>

            {/* Theme Dropdown */}
            <div className="absolute right-0 top-full mt-2 w-48 glass-panel rounded-2xl border border-white/[0.1] p-1.5 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all duration-200 shadow-2xl z-50 translate-y-1 group-hover:translate-y-0">
              <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Select Theme
              </div>
              <div className="space-y-0.5">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                      theme === t.id
                        ? 'bg-indigo-600 text-white font-bold'
                        : 'text-slate-300 hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full border border-white/20" style={{ background: t.previewGradient }} />
                      <span>{t.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* User Avatar */}
          {user && (
            <div className="relative group">
              <button className="w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-sm text-white shadow-md transition-all hover:scale-105"
                style={{ background: `linear-gradient(135deg, ${user.avatar_color || '#6366f1'}, ${user.avatar_color || '#8b5cf6'}cc)` }}
              >
                {initials}
              </button>
              {/* Dropdown */}
              <div className="absolute right-0 top-full mt-2 w-52 glass-panel rounded-2xl border border-white/[0.08] p-2 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all duration-200 shadow-xl z-50 translate-y-1 group-hover:translate-y-0">
                <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
                  <p className="text-xs font-bold text-white">{user.username}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                  {user.is_verified ? (
                    <span className="verified-badge mt-1"><ShieldCheck size={10} /> Verified</span>
                  ) : (
                    <span className="text-[10px] text-amber-400/80 mt-1 block">⚠ Not verified</span>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all font-semibold"
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <div className="flex flex-1 relative z-10 overflow-hidden">
        {/* ─── Sidebar ─── */}
        <AnimatePresence>
          {(true) && (
            <aside className={`
              fixed lg:static inset-y-0 left-0 z-30 w-60 flex flex-col
              border-r border-white/[0.05]
              bg-[#07091a]/90 backdrop-blur-2xl
              transition-transform duration-300
              ${mobileMenuOpen ? 'translate-x-0 top-[57px]' : '-translate-x-full lg:translate-x-0'}
            `}>
              {/* Active Topic */}
              <div className="p-4 border-b border-white/[0.05]">
                <div className="section-label mb-2">Active Subject</div>
                <div className="p-2.5 rounded-xl bg-indigo-500/5 border border-indigo-500/15 text-xs font-bold text-slate-200 truncate flex items-center gap-2">
                  <Zap size={12} className="text-indigo-400 shrink-0" />
                  <span className="truncate">{learningJourney?.topic || 'None — Start a Journey'}</span>
                </div>
              </div>

              {/* Nav Links */}
              <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`
                        group relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all
                        ${isActive
                          ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/25 nav-active-glow'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'}
                      `}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-1.5 rounded-lg transition-all ${isActive ? 'bg-indigo-500/15' : 'bg-transparent group-hover:bg-white/[0.05]'}`}>
                          <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                        </div>
                        <div>
                          <div>{item.label}</div>
                          <div className="text-[10px] text-slate-500 font-normal">{item.desc}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {item.hot && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-pink-500/15 text-pink-400 border border-pink-500/25">
                            VOICE
                          </span>
                        )}
                        {isActive && <ChevronRight size={12} className="text-indigo-400" />}
                      </div>
                    </NavLink>
                  );
                })}
              </nav>

              {/* User Card in Sidebar */}
              {user && (
                <div className="p-3 border-t border-white/[0.05]">
                  <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-xs text-white shrink-0"
                      style={{ background: `linear-gradient(135deg, ${user.avatar_color || '#6366f1'}, ${user.avatar_color || '#8b5cf6'}cc)` }}
                    >
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-white truncate">{user.username}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {user.is_verified
                          ? <span className="text-[9px] text-emerald-400 font-semibold flex items-center gap-0.5"><ShieldCheck size={9} /> Verified</span>
                          : <span className="text-[9px] text-amber-400/70">Unverified</span>
                        }
                      </div>
                    </div>
                    <button onClick={handleLogout} className="text-slate-500 hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-red-500/10">
                      <LogOut size={13} />
                    </button>
                  </div>

                  {/* Domain labels */}
                  <p className="text-[10px] text-slate-600 mt-2 px-1">Medicine • Law • Archaeology • CS • History</p>
                </div>
              )}
            </aside>
          )}
        </AnimatePresence>

        {/* Mobile overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setMobileMenuOpen(false)} />
        )}

        {/* ─── Main Content ─── */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-7">
          {children}
        </main>
      </div>
    </div>
  );
};
