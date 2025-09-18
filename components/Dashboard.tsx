import React, { useState, useMemo } from 'react';
import type { Note, LayoutType, SortOption } from '../types';
import { CATEGORIES } from '../constants';
import useLocalStorage from '../hooks/useLocalStorage';
import NoteCard from './NoteCard';
import Icon from './Icon';

interface DashboardProps {
  notes: Note[];
  onSelectNote: (id: string) => void;
  onAddNote: () => void;
  onDeleteNote: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ notes, onSelectNote, onAddNote, onDeleteNote }) => {
  const [layout, setLayout] = useLocalStorage<LayoutType>('notes-layout', 'grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [tagFilter, setTagFilter] = useState('All');
  const [sortOption, setSortOption] = useState<SortOption>('updatedAt');

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    notes.forEach(note => {
      note.tags?.forEach(tag => tags.add(tag));
    });
    return ['All', ...Array.from(tags).sort()];
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const stripHtml = (html: string) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        return doc.body.textContent || "";
    }

    return notes.filter(note => {
      const lowercasedQuery = searchQuery.toLowerCase();
      const searchMatch = !searchQuery ||
        note.title.toLowerCase().includes(lowercasedQuery) ||
        stripHtml(note.content).toLowerCase().includes(lowercasedQuery);

      const categoryMatch = categoryFilter === 'All' || note.category === categoryFilter;
      const tagMatch = tagFilter === 'All' || note.tags?.includes(tagFilter);

      return searchMatch && categoryMatch && tagMatch;
    });
  }, [notes, searchQuery, categoryFilter, tagFilter]);

  const sortedNotes = useMemo(() => {
    return [...filteredNotes].sort((a, b) => {
        switch (sortOption) {
            case 'createdAt':
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            case 'title':
                return a.title.localeCompare(b.title);
            case 'category':
                return a.category.localeCompare(b.category);
            case 'updatedAt':
            default:
                return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        }
    });
  }, [filteredNotes, sortOption]);

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-950">
      <header className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
            <div className="flex items-center gap-3 self-start sm:self-center">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Yasir's Notes</h1>
                 <span className="text-sm font-medium bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-full">{notes.length} notes</span>
            </div>
            <button
                onClick={onAddNote}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-sm hover:shadow-md w-full sm:w-auto"
                >
                <Icon name="Plus" className="w-4 h-4" />
                <span>New Note</span>
            </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="relative col-span-1 sm:col-span-2 md:col-span-3 lg:col-span-2">
            <input
              type="search"
              placeholder="Search notes by title or content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 rounded-lg pl-10 pr-3 py-2 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-slate-300 dark:border-slate-700"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Icon name="Search" className="w-5 h-5 text-slate-400 dark:text-slate-500" />
            </div>
          </div>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-slate-300 dark:border-slate-700">
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={tagFilter} onChange={e => setTagFilter(e.target.value)} className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-slate-300 dark:border-slate-700">
            {allTags.map(t => <option key={t} value={t}>{t === 'All' ? 'All Tags' : `#${t}`}</option>)}
          </select>
          <div className="flex items-center gap-1 bg-slate-200 dark:bg-slate-800 p-1 rounded-lg justify-self-start sm:justify-self-end col-span-1">
            <button onClick={() => setLayout('grid')} title="Grid View" className={`p-1.5 rounded-md transition-colors ${layout === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-700'}`}>
                <Icon name="LayoutGrid" className="w-5 h-5" />
            </button>
              <button onClick={() => setLayout('list')} title="List View" className={`p-1.5 rounded-md transition-colors ${layout === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-700'}`}>
                <Icon name="List" className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>
      <main className="flex-grow overflow-y-auto p-4 sm:p-6">
        {sortedNotes.length > 0 ? (
          <div className={layout === 'grid'
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
            : 'flex flex-col gap-4'
          }>
            {sortedNotes.map(note => (
              <NoteCard
                key={note.id}
                note={note}
                layout={layout}
                onSelect={onSelectNote}
                onDelete={onDeleteNote}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 dark:text-slate-500 text-center rounded-xl bg-slate-100 dark:bg-slate-900/50 py-12">
             <Icon name="Files" className="w-16 h-16 mb-4 text-slate-400 dark:text-slate-600" />
            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300">No Notes Found</h2>
            <p className="max-w-md mt-1">It looks like there are no notes matching your filters. Try adjusting your search or create a new note!</p>
          </div>
        )}
      </main>
      <footer className="p-4 text-center text-sm text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 shrink-0 bg-slate-100/80 dark:bg-slate-950/80">
        Made with
        <span className="text-red-500 mx-1" aria-label="love">❤️</span>
        by{' '}
        <a
          href="https://yasir.qzz.io/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          Yasir
        </a>
      </footer>
    </div>
  );
};

export default Dashboard;