import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GitFork, Sparkles, ChevronRight, BookOpen, Layers, Zap, Info } from 'lucide-react';
import { learningApi, documentApi } from '../../services/api';

export const MindmapTree = ({ learningId, docId, initialTopic }) => {
  const [mindmapData, setMindmapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedNodes, setExpandedNodes] = useState({});
  const [selectedNode, setSelectedNode] = useState(null);

  useEffect(() => {
    fetchMindmap();
  }, [learningId, docId, initialTopic]);

  const fetchMindmap = async () => {
    setLoading(true);
    try {
      let res;
      if (learningId) {
        res = await learningApi.getMindmap(learningId);
      } else if (docId) {
        res = await documentApi.getMindmap(docId);
      }
      if (res && res.nodes) {
        setMindmapData(res);
        // Expand all top-level nodes by default
        const initExpanded = {};
        res.nodes.forEach((n, idx) => {
          initExpanded[n.id || idx] = true;
        });
        setExpandedNodes(initExpanded);
      } else {
        setMindmapData(buildFallbackMindmap(initialTopic || 'Active Material'));
      }
    } catch (err) {
      console.warn("Failed to fetch AI mindmap, using dynamic fallback", err);
      setMindmapData(buildFallbackMindmap(initialTopic || 'Active Material'));
    } finally {
      setLoading(false);
    }
  };

  const buildFallbackMindmap = (topicName) => {
    return {
      topic: topicName,
      nodes: [
        {
          id: 'node-1',
          label: `Core Principles of ${topicName}`,
          description: `Primary structural concepts, operational mechanics, and foundational definitions extracted for ${topicName}.`,
          children: [
            { id: 'node-1-1', label: 'Primary Concepts & Definitions', description: `Key terminology and base rules.` },
            { id: 'node-1-2', label: 'Theoretical Framework', description: `Underlying principles and foundational equations.` }
          ]
        },
        {
          id: 'node-2',
          label: `Architectures & Operational Workflows`,
          description: `Sequential execution pathways, component interactions, and structural flow.`,
          children: [
            { id: 'node-2-1', label: 'Sequential Process Steps', description: `Step-by-step operational lifecycle.` },
            { id: 'node-2-2', label: 'Domain Applications', description: `Practical implementations and real-world scenarios.` }
          ]
        },
        {
          id: 'node-3',
          label: `Optimization & Practical Mastery`,
          description: `Best practices, performance evaluation, and advanced tuning strategies.`,
          children: [
            { id: 'node-3-1', label: 'Performance Metrics', description: `Evaluation indices and analytical testing.` },
            { id: 'node-3-2', label: 'Advanced Revision Topics', description: `Key topics identified for active recall review.` }
          ]
        }
      ]
    };
  };

  const toggleNode = (nodeId) => {
    setExpandedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  if (loading) {
    return (
      <div className="glass-panel p-8 rounded-2xl text-center space-y-3 border border-slate-800">
        <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-semibold text-brand-300">Constructing AI Concept Mindmap from Content...</p>
      </div>
    );
  }

  if (!mindmapData) return null;

  return (
    <div className="glass-panel p-6 lg:p-8 rounded-3xl border border-slate-800 space-y-6 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900">
      {/* Mindmap Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-300 border border-brand-500/20">
            <GitFork size={12} className="rotate-90" /> Interactive Dynamic AI Mindmap
          </div>
          <h3 className="text-lg font-black text-white mt-1">
            {mindmapData.topic || initialTopic || 'Subject Mindmap'}
          </h3>
          <p className="text-xs text-slate-400">Content-extracted hierarchical concept tree generated directly from source material.</p>
        </div>

        <button
          onClick={fetchMindmap}
          className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto transition-all"
        >
          <Sparkles size={14} className="text-amber-400" />
          <span>Regenerate Mindmap</span>
        </button>
      </div>

      {/* Mindmap Interactive Tree View */}
      <div className="space-y-6 pt-2">
        {/* Root Central Node Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-brand-900/40 via-indigo-900/30 to-slate-900 border border-brand-500/40 flex items-center gap-3 shadow-lg shadow-brand-500/10">
          <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white font-black text-sm shadow-md">
            <BookOpen size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-brand-300 uppercase tracking-widest">Root Concept</span>
            <div className="text-sm font-extrabold text-white">{mindmapData.topic}</div>
          </div>
        </div>

        {/* Tree Branches */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mindmapData.nodes.map((branch, idx) => {
            const isExpanded = expandedNodes[branch.id || idx];
            return (
              <motion.div
                key={branch.id || idx}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.1 }}
                className="glass-panel p-5 rounded-2xl border border-slate-800/80 bg-slate-950/60 flex flex-col justify-between hover:border-brand-500/30 transition-all space-y-4"
              >
                <div>
                  <div 
                    onClick={() => toggleNode(branch.id || idx)}
                    className="flex items-start justify-between gap-2 cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center text-xs font-bold">
                        {idx + 1}
                      </span>
                      <h4 className="text-xs font-extrabold text-white group-hover:text-brand-300 transition-colors">
                        {branch.label}
                      </h4>
                    </div>

                    <ChevronRight 
                      size={16} 
                      className={`text-slate-400 transition-transform ${isExpanded ? 'rotate-90 text-brand-400' : ''}`} 
                    />
                  </div>

                  {branch.description && (
                    <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                      {branch.description}
                    </p>
                  )}
                </div>

                {/* Sub-Children Nodes */}
                <AnimatePresence>
                  {isExpanded && branch.children && branch.children.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="pt-3 border-t border-slate-800/80 space-y-2"
                    >
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                        Sub-concepts ({branch.children.length})
                      </span>
                      <div className="space-y-1.5">
                        {branch.children.map((child, cIdx) => (
                          <div
                            key={child.id || cIdx}
                            onClick={() => setSelectedNode(child)}
                            className={`
                              p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-start gap-2
                              ${selectedNode?.id === child.id 
                                ? 'bg-brand-500/20 border-brand-500 text-brand-200' 
                                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'}
                            `}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 shrink-0"></span>
                            <div>
                              <div className="font-bold text-[11px]">{child.label}</div>
                              {child.description && (
                                <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2 leading-tight">
                                  {child.description}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Selected Node Details Drawer */}
      {selectedNode && (
        <div className="p-4 rounded-2xl bg-brand-950/40 border border-brand-500/30 flex items-center justify-between text-xs text-brand-200">
          <div className="flex items-center gap-2">
            <Info size={16} className="text-brand-400 shrink-0" />
            <div>
              <span className="font-bold">{selectedNode.label}:</span> {selectedNode.description || 'Core sub-concept extracted directly from document content.'}
            </div>
          </div>
          <button 
            onClick={() => setSelectedNode(null)}
            className="text-[10px] px-2 py-1 bg-slate-900 rounded-lg text-slate-400 hover:text-white shrink-0 ml-2"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};
