import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLearning } from '../context/LearningContext';
import { 
  Bot, 
  Send, 
  Mic, 
  Volume2, 
  User, 
  Sparkles, 
  Lightbulb, 
  BookOpen, 
  RefreshCw 
} from 'lucide-react';
import { tutorApi } from '../services/api';
import { cleanTextForSpeech } from '../utils/speechCleaner';
import { speakWithTeacherVoice } from '../utils/voiceHelper';

export const AITutorPage = () => {
  const { learningJourney, activeUnit, activeContent } = useLearning();
  const [voiceGender, setVoiceGender] = useState(() => {
    return localStorage.getItem('mindforge_preferred_voice_gender') || 'female';
  });

  const handleVoiceGenderChange = (gender) => {
    setVoiceGender(gender);
    try { localStorage.setItem('mindforge_preferred_voice_gender', gender); } catch (e) {}
  };
  const [messages, setMessages] = useState([
    {
      sender: 'tutor',
      text: `Hello! I am your MindForge AI Tutor. I am aware of your current journey in "${learningJourney?.title || 'General Studies'}". Ask me anything—I can explain difficult concepts, provide simple analogies, or give real-world examples!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const quickPrompts = [
    { label: 'Explain simply', query: 'Explain the current topic in simple words for a beginner.' },
    { label: 'Real-world example', query: 'Give a practical real-world example of how these principles are applied.' },
    { label: 'Create an analogy', query: 'Create an intuitive analogy to help me remember this concept.' },
    { label: 'Why is this important?', query: 'Why is this topic significant in this domain?' },
  ];

  const handleSend = async (customQuery = null) => {
    const query = customQuery || inputQuery;
    if (!query.trim()) return;

    const userMsg = {
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!customQuery) setInputQuery('');
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.sender === 'user' ? 'user' : 'model', parts: m.text }));
      const res = await tutorApi.chat(
        query,
        learningJourney?.id || null,
        activeUnit?.id || null,
        history
      );

      const tutorMsg = {
        sender: 'tutor',
        text: res?.answer || "Based on your material: Focus on understanding core definitions and test yourself with oral practice!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, tutorMsg]);
    } catch (err) {
      setMessages(prev => [...prev, {
        sender: 'tutor',
        text: "I am here to help you master this lesson! Feel free to ask for a simpler breakdown or real-world application.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      const cleaned = cleanTextForSpeech(text);
      speakWithTeacherVoice(cleaned, voiceGender, 1.0);
    }
  };

  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputQuery(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-140px)] max-w-5xl mx-auto">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400">
            <Bot size={22} />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-white flex items-center gap-2">
              <span>Contextual AI Tutor</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                ACTIVE LESSON CONTEXT
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              Subject: <span className="font-semibold text-slate-200">{learningJourney?.title || 'General Studies'}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Male / Female Teacher Voice Selection */}
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => handleVoiceGenderChange('female')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 ${
                voiceGender === 'female' 
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              👩 Female Teacher
            </button>
            <button
              type="button"
              onClick={() => handleVoiceGenderChange('male')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 ${
                voiceGender === 'male' 
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              👨 Male Teacher
            </button>
          </div>

          <button
            onClick={() => setMessages([messages[0]])}
            className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800"
          >
            <RefreshCw size={14} /> Clear History
          </button>
        </div>
      </div>

      {/* Quick Prompt Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {quickPrompts.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(chip.query)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-brand-500/40 text-xs text-slate-300 whitespace-nowrap transition-all hover:bg-slate-800/60"
          >
            <Lightbulb size={13} className="text-brand-400" />
            <span>{chip.label}</span>
          </button>
        ))}
      </div>

      {/* Messages Stream */}
      <div className="flex-1 glass-panel p-6 rounded-2xl border border-slate-800 overflow-y-auto space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`
              w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold
              ${msg.sender === 'user' ? 'bg-brand-600 text-white' : 'bg-slate-800 text-brand-400 border border-slate-700'}
            `}>
              {msg.sender === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>

            <div className={`
              max-w-2xl rounded-2xl p-4 text-xs leading-relaxed space-y-2
              ${msg.sender === 'user'
                ? 'bg-brand-600 text-white rounded-tr-none'
                : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'}
            `}>
              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-1.5 text-[10px] text-slate-400 font-medium">
                <span>{msg.sender === 'user' ? 'You' : 'MindForge AI Tutor'}</span>
                <div className="flex items-center gap-2">
                  <span>{msg.timestamp}</span>
                  {msg.sender === 'tutor' && (
                    <button
                      onClick={() => speakText(msg.text)}
                      className="p-1 hover:text-white rounded"
                      title="Read aloud"
                    >
                      <Volume2 size={12} />
                    </button>
                  )}
                </div>
              </div>

              <div className="whitespace-pre-wrap">{msg.text}</div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-brand-400">
              <Bot size={16} />
            </div>
            <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-ping"></span>
              <span>Thinking & Analyzing Lesson Context...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Bar */}
      <div className="relative flex items-center gap-2">
        <button
          onClick={startVoiceInput}
          className={`
            p-3 rounded-xl border text-xs font-semibold flex items-center justify-center transition-all
            ${isListening ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'}
          `}
          title="Voice input"
        >
          <Mic size={18} />
        </button>

        <input
          type="text"
          placeholder="Ask AI Tutor a question..."
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
        />

        <button
          onClick={() => handleSend()}
          disabled={!inputQuery.trim() || loading}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-brand-500/20 disabled:opacity-50 transition-all"
        >
          <span>Ask</span>
          <Send size={14} />
        </button>
      </div>
    </div>
  );
};
