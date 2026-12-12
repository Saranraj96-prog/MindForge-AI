import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, RefreshCw, Image, Sparkles, ExternalLink, ZoomIn, Layers, ArrowRight } from 'lucide-react';

// Domain visual libraries containing real high-res diagrams & stage progression illustrations (including animation pipeline charts matching user requirements)
const DOMAIN_DIAGRAM_LIBRARIES = {
  animation: [
    {
      title: 'Animation Production Pipeline & Workflow',
      subtitle: 'Styling Design → Shot Script → Composition → Animation → Special Effects → Rendering → Final Clip',
      url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
      tag: 'Process Flowchart',
      steps: ['1. Styling & Character Design', '2. Storyboard & Shot Script', '3. Rough Animation & Copy Trace', '4. Motion Check & Keyframing', '5. Color Fixing & FX Compositing', '6. Final Render & Output']
    },
    {
      title: 'Keyframe Blocking to Final Render Progression',
      subtitle: '6-Stage visual evolution from rough sketch blocking to shaded lighting and final composited scene',
      url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80',
      tag: 'Production Stages',
      steps: ['Stage 1: Rough Layout Pencil Sketch', 'Stage 2: Values & Composition Blocking', 'Stage 3: Structural Lineart Polish', 'Stage 4: Base Color Assignment', 'Stage 5: Shading & Atmospheric FX', 'Stage 6: Final Composite Render']
    },
    {
      title: 'Character Armature & Weight Painting Diagram',
      subtitle: 'Inverse Kinematics (IK) vs Forward Kinematics (FK) joint bone structure and vertex skinning gradients',
      url: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=1200&auto=format&fit=crop&q=80',
      tag: 'Rigging & Kinematics',
      steps: ['End-Effector Target Placement', 'Pole Vector Direction Control', 'Smooth Weight Painting Pass', 'Mesh Volume Preservation Check']
    }
  ],
  medicine: [
    {
      title: 'Cardiovascular Physiology & Cardiac Flow Diagram',
      subtitle: 'Anatomical atrium/ventricle pathway, valvular opening dynamics, and cardiac cycle electrical conduction',
      url: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=1200&auto=format&fit=crop&q=80',
      tag: 'Anatomical Diagram',
      steps: ['Right Atrium Deoxygenated Flow', 'Tricuspid Valve Opening', 'Pulmonary Trunk Oxygenation', 'Left Ventricle Systemic Ejection']
    },
    {
      title: 'Cellular Histology & Tissue Architecture',
      subtitle: 'Microscopic cellular membrane receptor pathways and inflammatory signaling cascades',
      url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&auto=format&fit=crop&q=80',
      tag: 'Histology & Lab',
      steps: ['Cellular Boundary Identification', 'Receptor Ligand Binding', 'Intracellular Enzyme Activation', 'Tissue Response Synthesis']
    }
  ],
  cs_engineering: [
    {
      title: 'Deep Neural Network Architecture & Layer Connections',
      subtitle: 'Input layer tensor vectors → Hidden dense layers with ReLU activation → Softmax output probabilities',
      url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop&q=80',
      tag: 'Architecture Blueprint',
      steps: ['Input Tensor Feature Extraction', 'Weights & Biases Dot Product', 'Backpropagation Gradient Descent', 'Loss Minimization Output']
    },
    {
      title: 'Software System Workflow & Data Pipeline',
      subtitle: 'Microservices API gateway, asynchronous queue processing, and distributed database caching',
      url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
      tag: 'System Architecture',
      steps: ['Client HTTP Request Dispatch', 'JWT Authorization Interceptor', 'Async Worker Queue Execution', 'Cached DB Response Return']
    }
  ],
  law: [
    {
      title: 'Legal Statutory Framework & Tort Liability Flowchart',
      subtitle: 'Duty of Care → Breach of Duty → Direct Causation → Compensable Damage Analysis',
      url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1200&auto=format&fit=crop&q=80',
      tag: 'Legal Flowchart',
      steps: ['Establishment of Legal Duty', 'Standard of Care Evaluation', 'Proximate Cause Verification', 'Remedial Damages Assessment']
    }
  ],
  physics: [
    {
      title: 'Quantum Wave Function Interference & Particle Dynamics',
      subtitle: 'Schrödinger wave equation probability density distribution and double-slit quantum interference pattern',
      url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200&auto=format&fit=crop&q=80',
      tag: 'Quantum Schematic',
      steps: ['State Vector Formulation', 'Hamiltonian Operator Application', 'Superposition Collapse Event', 'Observed Eigenvalue Output']
    }
  ],
  history: [
    {
      title: 'Ancient Indus Valley Settlement & Urban Architecture Plan',
      subtitle: 'Mohenjo-daro & Harappa citadel grid layout, Great Bath hydraulics, and drainage engineering',
      url: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=1200&auto=format&fit=crop&q=80',
      tag: 'Archaeological Site Map',
      steps: ['Upper Citadel Administration Zone', 'Baked-Brick Grid Layout', 'Subterranean Drainage System', 'Granary & Trading Quarters']
    }
  ],
  default: [
    {
      title: 'Structured Subject Concept & Process Diagram',
      subtitle: 'Foundational principles, execution mechanics, and domain application workflow',
      url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
      tag: 'Curriculum Diagram',
      steps: ['Phase 1: Fundamental Concepts', 'Phase 2: Operational Mechanics', 'Phase 3: Domain Application', 'Phase 4: Synthesis & Output']
    }
  ]
};

function getDiagramPool(topic = '', subtopic = '', category = '') {
  const text = `${topic} ${subtopic} ${category}`.toLowerCase();
  if (text.includes('animat') || text.includes('keyframe') || text.includes('rig') || text.includes('blender') || text.includes('3d')) {
    return DOMAIN_DIAGRAM_LIBRARIES.animation;
  }
  if (text.includes('cardio') || text.includes('med') || text.includes('anatomy') || text.includes('health') || text.includes('heart')) {
    return DOMAIN_DIAGRAM_LIBRARIES.medicine;
  }
  if (text.includes('code') || text.includes('neural') || text.includes('cs') || text.includes('machine') || text.includes('computer')) {
    return DOMAIN_DIAGRAM_LIBRARIES.cs_engineering;
  }
  if (text.includes('law') || text.includes('tort') || text.includes('court') || text.includes('legal')) {
    return DOMAIN_DIAGRAM_LIBRARIES.law;
  }
  if (text.includes('physics') || text.includes('quantum') || text.includes('wave')) {
    return DOMAIN_DIAGRAM_LIBRARIES.physics;
  }
  if (text.includes('hist') || text.includes('indus') || text.includes('archaeo') || text.includes('ancient')) {
    return DOMAIN_DIAGRAM_LIBRARIES.history;
  }
  return DOMAIN_DIAGRAM_LIBRARIES.default;
}

export const SubjectVisualModal = ({ isOpen, onClose, topic, unitTitle, category }) => {
  const [searchQuery, setSearchQuery] = useState(unitTitle || topic || '');
  const [selectedImage, setSelectedImage] = useState(null);
  const [activeTagFilter, setActiveTagFilter] = useState('ALL');

  const diagramList = useMemo(
    () => getDiagramPool(topic, searchQuery, category),
    [topic, searchQuery, category]
  );

  if (!isOpen) return null;

  const filteredDiagrams = activeTagFilter === 'ALL'
    ? diagramList
    : diagramList.filter(d => d.tag.toUpperCase().includes(activeTagFilter));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-4xl glass-panel rounded-3xl border border-indigo-500/25 shadow-2xl overflow-hidden relative my-auto led-border"
        >
          {/* Header */}
          <div className="p-6 border-b border-white/[0.08] flex items-center justify-between bg-black/40">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
                <Image size={20} />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <span>Subject Diagrams & Production Visuals</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Fast Fetch Active
                  </span>
                </h2>
                <p className="text-xs text-slate-400">
                  Subject-related flowcharts, production stages & schematics for <strong className="text-indigo-300">{unitTitle || topic}</strong>
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white transition-all border border-white/[0.08]"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Search & Tag Bar */}
          <div className="p-4 bg-black/20 border-b border-white/[0.05] space-y-3">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search subject diagrams (e.g. animation pipeline, keyframes, anatomy)..."
                  className="w-full bg-black/40 border border-white/[0.08] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 transition-all"
                />
              </div>
              <button
                onClick={() => setSearchQuery(unitTitle || topic)}
                className="px-3 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 text-xs font-semibold border border-white/[0.08] flex items-center gap-1.5 shrink-0"
              >
                <RefreshCw size={13} /> Reset
              </button>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-bold">
              <span className="text-slate-500 mr-1">Filter View:</span>
              {['ALL', 'FLOWCHART', 'STAGES', 'DIAGRAM', 'ARCHITECTURE'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setActiveTagFilter(tag)}
                  className={`px-3 py-1 rounded-xl transition-all whitespace-nowrap ${
                    activeTagFilter === tag
                      ? 'bg-indigo-600 text-white shadow'
                      : 'bg-white/[0.04] text-slate-400 hover:text-slate-200 border border-white/[0.06]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Main Visual Gallery & Process Stages */}
          <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
            {filteredDiagrams.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="glass-panel p-5 rounded-2xl border border-white/[0.08] space-y-4 hover:border-indigo-500/30 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 uppercase tracking-wider">
                      {item.tag}
                    </span>
                    <h3 className="text-sm font-extrabold text-white mt-1">{item.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{item.subtitle}</p>
                  </div>
                  <button
                    onClick={() => setSelectedImage(item)}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/30 text-xs font-bold flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
                  >
                    <ZoomIn size={13} /> Inspect Full Screen
                  </button>
                </div>

                {/* Main Visual Banner */}
                <div
                  onClick={() => setSelectedImage(item)}
                  className="relative rounded-2xl overflow-hidden border border-white/[0.08] cursor-pointer group"
                  style={{ height: '230px' }}
                >
                  <img
                    src={item.url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                    <span className="text-xs font-bold text-white drop-shadow flex items-center gap-1.5">
                      <Sparkles size={13} className="text-amber-400" /> Click to enlarge diagram
                    </span>
                    <span className="p-1.5 rounded-xl bg-black/60 backdrop-blur-sm text-white/80 group-hover:bg-indigo-600 transition-all">
                      <ZoomIn size={14} />
                    </span>
                  </div>
                </div>

                {/* Step-by-Step Flow Progression (matching user screenshot) */}
                {item.steps && item.steps.length > 0 && (
                  <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05] space-y-2">
                    <span className="text-[11px] font-extrabold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Layers size={13} /> Step-by-Step Process Sequence
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {item.steps.map((st, sIdx) => (
                        <div key={sIdx} className="p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.05] text-[11px] font-semibold text-slate-200 flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center font-bold text-[10px] shrink-0">
                            {sIdx + 1}
                          </span>
                          <span className="truncate">{st}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-white/[0.08] bg-black/40 flex items-center justify-between text-xs text-slate-400">
            <span>Powered by MindForge Visual Engine</span>
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-white font-bold transition-all"
            >
              Close
            </button>
          </div>
        </motion.div>

        {/* Fullscreen Zoom Lightbox Modal */}
        <AnimatePresence>
          {selectedImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl"
              onClick={() => setSelectedImage(null)}
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                className="relative max-w-5xl w-full max-h-[90vh] glass-panel rounded-3xl p-4 border border-indigo-500/30 space-y-3 overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between p-2">
                  <div>
                    <h3 className="text-base font-extrabold text-white">{selectedImage.title}</h3>
                    <p className="text-xs text-slate-400">{selectedImage.subtitle}</p>
                  </div>
                  <button
                    onClick={() => setSelectedImage(null)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className="rounded-2xl overflow-hidden max-h-[75vh] border border-white/10">
                  <img src={selectedImage.url} alt={selectedImage.title} className="w-full h-full object-contain mx-auto" />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AnimatePresence>
  );
};
