import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image, RefreshCw, Sparkles } from 'lucide-react';

// High resolution curated Unsplash images per domain
const DOMAIN_IMAGES = {
  cardio: [
    'https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&auto=format&fit=crop&q=80'
  ],
  medicine: [
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=1200&auto=format&fit=crop&q=80'
  ],
  animat: [
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=1200&auto=format&fit=crop&q=80'
  ],
  law: [
    'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1453728013993-6d66e9c9123a?w=1200&auto=format&fit=crop&q=80'
  ],
  computer: [
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80'
  ],
  physics: [
    'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507668077129-56e32842fceb?w=1200&auto=format&fit=crop&q=80'
  ],
  history: [
    'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1200&auto=format&fit=crop&q=80'
  ],
  default: [
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&auto=format&fit=crop&q=80'
  ]
};

function getDomainImage(topic = '', subtopic = '', category = '', seed = 0) {
  const text = `${topic} ${subtopic} ${category}`.toLowerCase();
  let pool = DOMAIN_IMAGES.default;

  if (text.includes('cardio') || text.includes('heart') || text.includes('valve')) {
    pool = DOMAIN_IMAGES.cardio;
  } else if (text.includes('animat') || text.includes('keyframe') || text.includes('rig') || text.includes('blender')) {
    pool = DOMAIN_IMAGES.animat;
  } else if (text.includes('med') || text.includes('anatomy') || text.includes('bio') || text.includes('doctor')) {
    pool = DOMAIN_IMAGES.medicine;
  } else if (text.includes('law') || text.includes('tort') || text.includes('legal') || text.includes('contract')) {
    pool = DOMAIN_IMAGES.law;
  } else if (text.includes('code') || text.includes('machine') || text.includes('neural') || text.includes('cs') || text.includes('computer')) {
    pool = DOMAIN_IMAGES.computer;
  } else if (text.includes('physics') || text.includes('quantum') || text.includes('wave')) {
    pool = DOMAIN_IMAGES.physics;
  } else if (text.includes('hist') || text.includes('civil') || text.includes('archaeo') || text.includes('indus')) {
    pool = DOMAIN_IMAGES.history;
  }

  const idx = Math.abs(seed) % pool.length;
  return pool[idx];
}

export const TopicImage = ({ topic, subtopic, category, title }) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [seed, setSeed] = useState(0);

  const imageUrl = useMemo(
    () => getDomainImage(topic, subtopic, category, seed),
    [topic, subtopic, category, seed]
  );

  const handleRefresh = () => {
    setLoaded(false);
    setError(false);
    setSeed(s => s + 1);
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden group shadow-xl border border-white/[0.08] led-border" style={{ height: '220px' }}>
      {/* Loading skeleton */}
      <AnimatePresence>
        {!loaded && !error && (
          <motion.div
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 animate-shimmer flex items-center justify-center"
          >
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-400 rounded-full animate-spin" />
              <span className="text-[11px] text-slate-400">Loading Subject Visual...</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Image */}
      {!error && (
        <motion.img
          src={imageUrl}
          alt={`${topic} — ${subtopic}`}
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: loaded ? 1 : 0, scale: loaded ? 1 : 1.05 }}
          transition={{ duration: 0.6 }}
          className="w-full h-full object-cover"
          style={{ display: 'block' }}
        />
      )}

      {/* Fallback Graphic if Image Load Fails */}
      {error && (
        <div className="w-full h-full bg-gradient-to-tr from-slate-950 via-indigo-950/40 to-slate-900 p-6 flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="text-indigo-400" size={18} />
            <span className="text-xs font-bold text-indigo-300 uppercase tracking-widest">{category || 'Subject Diagram'}</span>
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-white">{title}</h3>
            <p className="text-xs text-slate-400 mt-1">{subtopic || topic}</p>
          </div>
        </div>
      )}

      {/* Gradient overlay */}
      {loaded && !error && (
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
      )}

      {/* Caption & Controls */}
      {loaded && !error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="absolute bottom-0 left-0 right-0 p-5 flex items-end justify-between"
        >
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-300/90 mb-0.5 block">{category || 'Curriculum Visual'}</span>
            <p className="text-sm font-extrabold text-white leading-tight drop-shadow">{title}</p>
          </div>

          <button
            onClick={handleRefresh}
            className="p-2 rounded-xl bg-black/60 backdrop-blur-md text-white/80 hover:text-white hover:bg-indigo-600 transition-all opacity-0 group-hover:opacity-100 shadow-lg"
            title="Switch Visual Variant"
          >
            <RefreshCw size={14} />
          </button>
        </motion.div>
      )}

      {/* Visual Badge */}
      {loaded && !error && (
        <div className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5 shadow-lg">
          <Sparkles size={11} className="text-amber-400" />
          <span>Subject Diagram & Visual</span>
        </div>
      )}
    </div>
  );
};
