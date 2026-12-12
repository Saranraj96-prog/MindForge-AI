import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrainCircuit, Eye, EyeOff, Sparkles, ArrowRight, Lock, User, Mail, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';

const passwordStrength = (pw) => {
  if (!pw) return { score: 0, label: '', color: '' };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^a-zA-Z0-9]/.test(pw)) score++;
  if (score <= 1) return { score, label: 'Weak', color: '#ef4444' };
  if (score <= 2) return { score, label: 'Fair', color: '#f59e0b' };
  if (score <= 3) return { score, label: 'Good', color: '#10b981' };
  return { score, label: 'Strong', color: '#6366f1' };
};

export const SignupPage = () => {
  const { register, error, setError, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '', full_name: '' });
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (isAuthenticated) navigate('/home', { replace: true });
    return () => setError(null);
  }, [isAuthenticated]);

  const pwStrength = passwordStrength(form.password);

  const validate = () => {
    const errs = {};
    if (form.username.length < 3) errs.username = 'At least 3 characters required';
    if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email address';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setFieldErrors(fe => ({ ...fe, [e.target.name]: undefined }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const result = await register(form.username, form.email, form.password, form.full_name);
    setSubmitting(false);
    if (result.success) {
      setSuccess(true);
      setTimeout(() => navigate('/login', { replace: true, state: { registered: true, username: form.username } }), 1200);
    }
  };

  return (
    <div className="min-h-screen bg-[#060b16] flex items-center justify-center relative overflow-hidden px-4 py-8">
      {/* Animated background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="orb orb-1" style={{ animationDelay: '-2s' }} />
        <div className="orb orb-2" style={{ animationDelay: '-5s' }} />
        <div className="orb orb-3" style={{ animationDelay: '-1s' }} />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-7">
          <motion.div className="inline-flex items-center gap-3 mb-4" whileHover={{ scale: 1.05 }}>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-500 to-pink-500 p-0.5 shadow-2xl shadow-indigo-500/30">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <BrainCircuit className="w-6 h-6 text-indigo-400" />
              </div>
            </div>
            <div className="text-left">
              <div className="font-extrabold text-2xl tracking-tight text-white">MindForge <span className="gradient-text">AI</span></div>
              <div className="text-[11px] text-slate-400">Adaptive Learning Workspace</div>
            </div>
          </motion.div>
          <h1 className="text-2xl font-extrabold text-white">Create your account</h1>
          <p className="text-sm text-slate-400 mt-1">Join thousands of learners mastering any subject</p>
        </div>

        <div className="glass-panel-auth rounded-3xl p-8 space-y-5">
          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                <AlertCircle size={16} className="shrink-0" /><span>{error}</span>
              </motion.div>
            )}
            {success && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm text-center">
                <CheckCircle2 size={28} />
                <span className="font-bold">Account created! Welcome to MindForge AI 🎉</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5"><User size={13} /> Full Name <span className="text-slate-500">(optional)</span></label>
              <input id="signup-fullname" name="full_name" type="text" value={form.full_name} onChange={handleChange}
                placeholder="Your full name" className="auth-input" />
            </div>

            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5"><User size={13} /> Username</label>
              <input id="signup-username" name="username" type="text" autoComplete="username" value={form.username} onChange={handleChange}
                placeholder="Choose a username (min. 3 chars)" className={`auth-input ${fieldErrors.username ? 'border-red-500/50' : ''}`} required />
              {fieldErrors.username && <p className="text-[11px] text-red-400">{fieldErrors.username}</p>}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5"><Mail size={13} /> Email Address</label>
              <input id="signup-email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange}
                placeholder="your@email.com" className={`auth-input ${fieldErrors.email ? 'border-red-500/50' : ''}`} required />
              {fieldErrors.email && <p className="text-[11px] text-red-400">{fieldErrors.email}</p>}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5"><Lock size={13} /> Password</label>
              <div className="relative">
                <input id="signup-password" name="password" type={showPw ? 'text' : 'password'} autoComplete="new-password"
                  value={form.password} onChange={handleChange}
                  placeholder="At least 6 characters" className={`auth-input pr-10 ${fieldErrors.password ? 'border-red-500/50' : ''}`} required />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {form.password && (
                <div className="space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
                        style={{ background: i <= pwStrength.score ? pwStrength.color : 'rgba(255,255,255,0.1)' }} />
                    ))}
                  </div>
                  <p className="text-[11px]" style={{ color: pwStrength.color }}>{pwStrength.label} password</p>
                </div>
              )}
              {fieldErrors.password && <p className="text-[11px] text-red-400">{fieldErrors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5"><ShieldCheck size={13} /> Confirm Password</label>
              <input id="signup-confirm" name="confirm" type="password" autoComplete="new-password"
                value={form.confirm} onChange={handleChange}
                placeholder="Re-enter your password" className={`auth-input ${fieldErrors.confirm ? 'border-red-500/50' : ''}`} required />
              {fieldErrors.confirm && <p className="text-[11px] text-red-400">{fieldErrors.confirm}</p>}
            </div>

            <motion.button type="submit" disabled={submitting}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-600 text-white font-bold text-sm shadow-xl shadow-indigo-500/25 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-2">
              {submitting ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating account...</>
              ) : (
                <><Sparkles size={16} />Create My Account<ArrowRight size={16} /></>
              )}
            </motion.button>
          </form>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="text-xs text-slate-500">Already have an account?</span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          <NavLink to="/login">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="w-full py-3 rounded-2xl border border-slate-700 hover:border-indigo-500/50 text-slate-300 hover:text-white font-semibold text-sm text-center cursor-pointer transition-all">
              Sign In Instead
            </motion.div>
          </NavLink>
        </div>
      </motion.div>
    </div>
  );
};
