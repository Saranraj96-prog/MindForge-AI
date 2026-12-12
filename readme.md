# 🧠 MindForge AI - Dynamic Pedagogical Learning & Oral Practice Platform

> **An intelligent, domain-agnostic learning workspace that transforms user topics and reference materials into dynamically sequenced curricula, real-time simultaneous oral practice evaluations, interactive mindmaps, and adaptive learning analytics.**

---

## ⚡ Quick Start Guide

### 1️⃣ Start the Backend Server (FastAPI on Port 8000)
Open a terminal and execute:
```bash
cd backend
python main.py
```
*The backend automatically starts on `http://127.0.0.1:8000` with CORS enabled and data file reload exclusions.*

### 2️⃣ Start the Frontend Server (React Vite on Port 5173)
Open a second terminal and execute:
```bash
cd frontend
npm run dev
```

### 3️⃣ Open the Application
Navigate to **`http://localhost:5173`** (or `http://<your-local-ip>:5173`) in your browser.

---

## 🌟 Key Features

### 1. 🎓 Dynamic Pedagogical Curriculum Generation
- **Domain-Agnostic Intelligence**: Automatically detects whether your subject is Animation, Computer Science, Engineering, Medicine, Law, History, Business, or General Studies.
- **Hierarchical Concept & Prerequisite Dependency Engine**: First extracts all major concepts, sub-concepts, formulas, and operational mechanisms, building a prerequisite graph (`Foundations` $\to$ `Intermediate Mechanics` $\to$ `Advanced Applications & Synthesis`).
- **Flexible $N$-Unit Architecture**: No artificial fixed 3 or 5 unit limits. Dynamically generates exactly as many units ($N \ge 1$) as pedagogically necessary to cover the topic completely.
- **Rich Unit Metadata Schema**: Every unit includes:
  - 3–5 Measurable Learning Objectives
  - Unit Prerequisites & Core Concept Chips
  - Operational Mechanisms & Step-by-Step Workflows
  - Domain-Specific Real-World Examples
  - Common Misconceptions & Clarifications
  - Unit Summary & Flashcards
  - Mastery Criteria & Connection to Next Unit

---

### 2. 🎙 Oral Practice Engine with Real-Time Speech-to-Text & 80% Threshold
- **Simultaneous Real-Time Speech Recognition**: Spoken words appear live on screen word-by-word as you speak into your microphone.
- **Strict 80% Pass Threshold**: Oral responses require $\ge 80\%$ semantic similarity score to pass.
- **Interactive Redo Question CTA**: If a response scores under 80%, an animated *"Redo This Question (Achieve 80%+)"* button allows you to retry the exact same question to master it.
- **Dynamic Preparation Time Analysis**: Automatically analyzes question complexity, word count, and concept depth to assign exact preparation time (60s – 600s).
- **Clean Model Answers**: Model answers are written in clear, conversational bullet points enriched with real-world examples (free of raw markdown header clutter).
- **Cross-Origin & HTTP Compatibility**: Microphones on unsecure HTTP IP origins supported with Web Speech API fallback, text fallback, and browser flag diagnostic guidance (`chrome://flags/#unsafely-treat-insecure-origin-as-secure`).

---

### 3. 🗺 Interactive Mindmap Knowledge Graph
- **Visual Node Hierarchy**: Automatically generates interactive mindmap trees (`MindmapPage.jsx`) breaking topics down into core nodes, sub-concepts, and key mechanisms.
- **Controls & Search**: Node expansion/collapse, search term filtering, zoom controls, and export tools.

---

### 4. 📂 Multi-Format Document Ingestion & Grounding
- Supports uploading **PDF**, **DOCX**, **PPTX**, **TXT**, and **Images** (with OCR support via Pillow/Tesseract).
- Uploaded study material grounds 100% of generated curriculum unit titles, subtopics, and oral practice questions directly in your source files.

---

### 5. 🤖 Multi-LLM Provider Failover Architecture
- **Provider Failover Manager** (`provider_abstraction.py`): Ensures 99.9% uptime by automatically cascading requests across tier-1 AI providers:
  1. **Google Gemini API** (`gemini-2.5-flash` / `gemini-3.6-flash`)
  2. **Groq API** (`llama-3.3-70b-versatile` & `whisper-large-v3-turbo`)
  3. **OpenRouter API** (`google/gemini-2.0-flash-001`)
  4. **OpenAI API** (`gpt-4o-mini` & `whisper-1`)

---

### 6. 📊 Persistent Local Storage & Analytics
- **Data Persistence**: Journeys, unit lesson content, and oral results automatically persist in [backend/data/learning_store.json](file:///c:/Users/Admin/Desktop/Genai%20class/project/project4/backend/data/learning_store.json) and browser `localStorage`.
- **Zero-Loss Reloader Exclusion**: Backend Uvicorn reloader configured to exclude `data/*` to guarantee zero server reboots or dropped state on database writes.
- **Learning Analytics Engine**: Uses **Pandas** and **NumPy** to calculate study streaks, quiz scores, accuracy percentages, and weak topic recommendations.

---

## 🚀 Architectural Workflow

```text
User Topic Input / Document Upload
                │
                ▼
Text Extraction (PDF / DOCX / PPTX / TXT / Image OCR)
                │
                ▼
Hierarchical Concept & Prerequisite Dependency Engine
                │
                ▼
Dynamic N-Unit Curriculum & Roadmap Generation
                │
                ▼
Interactive Units & Mindmap Knowledge Graph
                │
                ▼
Simultaneous Real-Time Oral Practice (80% Pass Threshold & Redo)
                │
                ▼
Pandas & NumPy Analytics Logging & Progress Persistence
```

---

## 🛠 Tech Stack

### Frontend
- **Framework**: React.js 18 (Vite Build Engine)
- **Styling**: Vanilla CSS, Modern Dark Glassmorphism, Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Web APIs**: Web Speech API (`SpeechRecognition`), Web Audio API (`AudioContext`, `AnalyserNode`)

### Backend
- **Framework**: FastAPI (Python 3.10+)
- **Server**: Uvicorn (ASGI)
- **Document Processing**: `PyPDF2`, `python-docx`, `python-pptx`, `Pillow`
- **Data & Analytics**: `Pandas`, `NumPy`
- **HTTP Client**: `requests`

### AI & Speech Infrastructure
- **LLM Providers**: Google Gemini API, Groq, OpenRouter, OpenAI
- **Speech-to-Text**: Browser Web Speech API + Groq Whisper (`whisper-large-v3-turbo`) + OpenAI Whisper (`whisper-1`)

---

## 📦 Directory Structure

```text
project4/
├── backend/
│   ├── ai/
│   │   └── provider_abstraction.py   # Multi-LLM Provider Failover Engine
│   ├── data/
│   │   ├── learning_store.json       # Persisted learning journeys & unit contents
│   │   └── analytics_store.json      # Pandas/NumPy analytics log store
│   ├── routes/
│   │   ├── learning.py               # Curriculum & unit endpoints
│   │   ├── oral_practice.py          # Oral practice, audio transcription & evaluation
│   │   ├── mindmap.py                # Mindmap generator routes
│   │   ├── tutor.py                  # AI Chat & Voice Tutor routes
│   │   └── progress.py               # Analytics dashboard routes
│   ├── services/
│   │   ├── ai_engine.py              # Pedagogical graph & unit generator engine
│   │   ├── analytics_engine.py       # Pandas/NumPy analytics processing
│   │   └── document_processor.py     # PDF/DOCX/PPTX/TXT/OCR parser
│   ├── main.py                       # FastAPI application entrypoint
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── learning/             # SyllabusChainAnimation & LearningRoadmap
│   │   │   ├── oral/                 # OralPracticeView & Audio Waveforms
│   │   │   ├── mindmap/              # Mindmap visualizer components
│   │   │   ├── common/               # UI components, badges & buttons
│   │   │   └── layout/               # Header, Navbar & Layout wrappers
│   │   ├── context/
│   │   │   └── LearningContext.jsx   # Global state & localStorage persistence
│   │   ├── pages/                    # HomePage, LearnPage, OralPracticePage, etc.
│   │   ├── services/                 # API client service integration
│   │   ├── App.jsx                   # React Router routing setup
│   │   └── index.css                 # Master design system & utilities
│   ├── package.json
│   └── vite.config.js
│
└── README.md                         # Project documentation
```

---

## 📄 Environment Configuration

Create a `.env` file inside the `backend` directory (or set environment variables):

```env
# Primary LLM API Keys (At least one required for failover)
GEMINI_API_KEY=your_gemini_api_key_here
GROQ_API_KEY=your_groq_api_key_here
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENAI_API_KEY=your_openai_api_key_here

# Model Overrides (Optional)
GEMINI_MODEL=gemini-2.5-flash
GROQ_MODEL=llama-3.3-70b-versatile
```

---

## 📄 License

This project is licensed under the MIT License.