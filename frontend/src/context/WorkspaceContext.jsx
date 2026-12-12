import React, { createContext, useContext, useState, useEffect } from 'react';
import { documentApi, progressApi } from '../services/api';

const WorkspaceContext = createContext();

export const WorkspaceProvider = ({ children }) => {
  const [documents, setDocuments] = useState([]);
  const [activeDoc, setActiveDoc] = useState(null);
  const [activeAnalysis, setActiveAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [progressData, setProgressData] = useState(null);

  // Default fallback sample documents if backend isn't loaded yet
  const sampleDocs = [
    {
      id: 'doc-ml-101',
      title: 'Machine Learning & Neural Networks Guide.pdf',
      category: 'Artificial Intelligence',
      file_type: 'pdf',
      upload_date: '2026-08-01',
      size_kb: 1240,
      progress: 85,
      study_time_minutes: 110,
      content: `Machine learning is a subfield of AI focused on learning algorithms. Gradient Descent optimizes parameter weights via loss function minimization. Convolutional Neural Networks process spatial image features while Transformers model sequential sequence tokens with self-attention.`
    },
    {
      id: 'doc-qc-202',
      title: 'Quantum Computing & Qubit Mechanics.pptx',
      category: 'Quantum Physics',
      file_type: 'pptx',
      upload_date: '2026-08-04',
      size_kb: 3450,
      progress: 40,
      study_time_minutes: 65,
      content: `Quantum computing leverages superposition and entanglement to execute algorithms exponentially faster. A qubit state |ψ⟩ = α|0⟩ + β|1⟩ represents a linear combination of basis vectors.`
    },
    {
      id: 'doc-dsa-303',
      title: 'Data Structures & Algorithmic Complexity.docx',
      category: 'Computer Science',
      file_type: 'docx',
      upload_date: '2026-08-06',
      size_kb: 890,
      progress: 60,
      study_time_minutes: 80,
      content: `Algorithmic analysis evaluates Big-O execution time. Binary search operates in O(log N) while hash tables achieve O(1) average lookup.`
    }
  ];

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const data = await documentApi.getDocuments(searchQuery);
      if (data && data.length > 0) {
        setDocuments(data);
        if (!activeDoc) {
          selectDocument(data[0].id);
        }
      } else {
        setDocuments(sampleDocs);
        if (!activeDoc) {
          selectDocument(sampleDocs[0].id);
        }
      }
    } catch (err) {
      setDocuments(sampleDocs);
      if (!activeDoc) {
        selectDocument(sampleDocs[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  const selectDocument = async (id) => {
    try {
      const detail = await documentApi.getDocumentById(id);
      if (detail && detail.document) {
        setActiveDoc(detail.document);
        setActiveAnalysis(detail.analysis);
      } else {
        const found = sampleDocs.find(d => d.id === id) || sampleDocs[0];
        setActiveDoc(found);
        setActiveAnalysis({
          summary: found.content,
          key_concepts: [
            { title: "Core Principles", description: "Foundational concepts discussed in document", importance: "High" },
            { title: "Application Methods", description: "Practical execution framework", importance: "Medium" }
          ],
          definitions: [
            { term: "Primary Concept", definition: "Core subject matter analyzed by AI tutor." }
          ],
          revision_notes: ["Review primary equations", "Complete active recall flashcards"],
          formulas: [
            { name: "Performance Metric", formula: "P = Accuracy * 100", explanation: "Measures retention rate." }
          ],
          code_snippets: [
            { title: "Example Logic", language: "python", code: "# Sample code snippet\nprint('MindForge AI')", explanation: "Demonstrates algorithmic flow." }
          ],
          faqs: [
            { question: "What is the main topic?", answer: found.content.substring(0, 150) + "..." }
          ],
          keywords: ["Learning", "AI", "Analysis", "Data"]
        });
      }
    } catch (err) {
      console.warn("Select doc error", err);
    }
  };

  const uploadFile = async (file, category) => {
    try {
      const res = await documentApi.uploadDocument(file, category);
      if (res && res.document) {
        setDocuments(prev => [res.document, ...prev]);
        setActiveDoc(res.document);
        setActiveAnalysis(res.analysis);
        return res;
      }
    } catch (err) {
      console.error("Upload error", err);
      // Fallback local file reader
      const text = await file.text();
      const newDoc = {
        id: `doc-local-${Date.now()}`,
        title: file.name,
        category: category || 'General Studies',
        file_type: file.name.split('.').pop(),
        upload_date: new Date().toISOString().split('T')[0],
        size_kb: Math.round(file.size / 1024),
        progress: 10,
        study_time_minutes: 5,
        content: text
      };
      setDocuments(prev => [newDoc, ...prev]);
      setActiveDoc(newDoc);
      setActiveAnalysis({
        summary: text.substring(0, 400) + '...',
        key_concepts: [{ title: 'Document Core', description: 'Main topics extracted from uploaded text.', importance: 'High' }],
        definitions: [{ term: 'Subject', definition: text.substring(0, 100) }],
        revision_notes: ['Read summary', 'Take practice quiz'],
        formulas: [{ name: 'Efficiency', formula: 'E = Output / Input', explanation: 'Ratio formula' }],
        code_snippets: [],
        faqs: [{ question: 'What is this document?', answer: text.substring(0, 120) }],
        keywords: ['Uploaded', 'Document', 'Study']
      });
    }
  };

  const refreshProgress = async () => {
    try {
      const res = await progressApi.getDashboard();
      if (res) {
        setProgressData(res);
      }
    } catch (err) {
      console.warn("Progress API error", err);
    }
  };

  useEffect(() => {
    fetchDocuments();
    refreshProgress();
  }, [searchQuery]);

  return (
    <WorkspaceContext.Provider value={{
      documents,
      activeDoc,
      activeAnalysis,
      loading,
      searchQuery,
      setSearchQuery,
      selectDocument,
      uploadFile,
      fetchDocuments,
      progressData,
      refreshProgress
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => useContext(WorkspaceContext);
