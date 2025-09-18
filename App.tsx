import React, { useState, useMemo, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import NoteEditor from './components/NoteEditor';
import useLocalStorage from './hooks/useLocalStorage';
import type { Note } from './types';
import { CATEGORIES } from './constants';
import Modal from './components/Modal';
import Dashboard from './components/Dashboard';

// Main App Logic Component
function AppLogic() {
  const navigate = useNavigate();
  const [notes, setNotes] = useLocalStorage<Note[]>('gemini-notes', []);
  const [activeCategory, setActiveCategory] = useState<string>(CATEGORIES[0]);
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(typeof window !== 'undefined' && window.innerWidth >= 768);

  const handleAddNote = () => {
    const now = new Date().toISOString();
    const newNote: Note = {
      id: `note-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      title: 'Untitled Note',
      content: '',
      category: activeCategory, 
      tags: [],
      createdAt: now,
      updatedAt: now,
    };
    setNotes(prevNotes => [newNote, ...prevNotes]);
    navigate(`/editor/${newNote.id}`);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };
  
  const confirmDelete = (id: string) => {
    setNoteToDelete(id);
  };

  const handleDeleteNote = () => {
    if (!noteToDelete) return;
    const noteToDelete_copy = noteToDelete;
    setNotes(notes.filter(note => note.id !== noteToDelete));
    setNoteToDelete(null);
    // Navigate to dashboard after deletion
    navigate('/dashboard');
  };
  
  const handleUpdateNote = (id: string, updates: Partial<Omit<Note, 'id'>>) => {
    setNotes(notes.map(note => 
      note.id === id 
        ? { ...note, ...updates, updatedAt: new Date().toISOString() } 
        : note
    ));
  };
  
  const handleSelectNote = (id: string) => {
    const noteToSelect = notes.find(n => n.id === id);
    if(noteToSelect) {
        setActiveCategory(noteToSelect.category);
        navigate(`/editor/${id}`);
        if (window.innerWidth < 768) { // Only close sidebar on mobile
             setIsSidebarOpen(false);
        }
    }
  };

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  }

  // Dashboard Route Component
  const DashboardRoute = () => (
    <Dashboard 
      notes={notes}
      onAddNote={handleAddNote}
      onSelectNote={handleSelectNote}
      onDeleteNote={confirmDelete}
    />
  );

  // Editor Route Component
  const EditorRoute = () => {
    const { noteId } = useParams<{ noteId: string }>();
    const activeNote = useMemo(() => {
      return notes.find(note => note.id === noteId) || null;
    }, [notes, noteId]);

    // If note doesn't exist, redirect to dashboard
    if (noteId && !activeNote) {
      return <Navigate to="/dashboard" replace />;
    }

    return (
      <div className="flex h-full w-full overflow-hidden">
        <Sidebar
          notes={notes}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          activeNoteId={noteId || null}
          onSelectNote={handleSelectNote}
          onAddNote={handleAddNote}
          onDeleteNote={confirmDelete}
          onGoToDashboard={handleGoToDashboard}
          isOpen={isSidebarOpen}
        />
        {isSidebarOpen && window.innerWidth < 768 && (
          <div 
            className="fixed inset-0 z-30 bg-black/40 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          ></div>
        )}
        <NoteEditor 
          activeNote={activeNote} 
          onUpdateNote={handleUpdateNote}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onGoToDashboard={handleGoToDashboard}
        />
      </div>
    );
  };

  return (
    <div className="h-screen bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans antialiased">
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardRoute />} />
        <Route path="/editor/:noteId" element={<EditorRoute />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      
      <Modal
        isOpen={!!noteToDelete}
        onClose={() => setNoteToDelete(null)}
        onConfirm={handleDeleteNote}
        title="Delete Note"
      >
        Are you sure you want to delete this note? This action cannot be undone.
      </Modal>
    </div>
  );
}

// Main App Component with Router
function App() {
  return (
    <Router>
      <AppLogic />
    </Router>
  );
}

export default App;
