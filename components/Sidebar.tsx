import React, { useMemo, useState } from 'react';
import { CATEGORIES } from '../constants';
import type { Note } from '../types';
import NoteList from './NoteList';
import Icon from './Icon';

interface SidebarProps {
  notes: Note[];
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  activeNoteId: string | null;
  onSelectNote: (id: string) => void;
  onAddNote: () => void;
  onDeleteNote: (id: string) => void;
  onGoToDashboard: () => void;
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  notes,
  activeCategory,
  setActiveCategory,
  activeNoteId,
  onSelectNote,
  onAddNote,
  onDeleteNote,
  onGoToDashboard,
  isOpen,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    notes.forEach(note => {
      note.tags?.forEach(tag => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [notes]);

  const handleCategoryClick = (category: string) => {
    setActiveTag(null);
    setSearchQuery('');
    setActiveCategory(category);
  };
  
  const handleTagClick = (tag: string) => {
    setActiveCategory('');
    setSearchQuery('');
    setActiveTag(tag);
  };

  const filteredNotes = useMemo(() => {
    let notesToFilter = [...notes];
    
    if (searchQuery.trim() !== '') {
      const lowercasedQuery = searchQuery.toLowerCase();
      const stripHtml = (html: string) => {
          const doc = new DOMParser().parseFromString(html, 'text/html');
          return doc.body.textContent || "";
      }
      return notesToFilter.filter(note =>
        note.title.toLowerCase().includes(lowercasedQuery) ||
        stripHtml(note.content).toLowerCase().includes(lowercasedQuery)
      );
    }
    
    if (activeTag) {
      return notesToFilter.filter(note => note.tags?.includes(activeTag));
    }
    
    if (activeCategory) {
      return notesToFilter.filter(note => note.category === activeCategory);
    }
    
    return [];
  }, [notes, searchQuery, activeTag, activeCategory]);

  const sortedNotes = useMemo(() => {
    return filteredNotes.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [filteredNotes]);
  
  const displayTitle = searchQuery ? `Search Results (${filteredNotes.length})` : activeTag ? `#${activeTag}` : activeCategory;

  return (
    <aside className={`
      bg-slate-100 dark:bg-slate-900 
      flex flex-col h-full shrink-0
      transition-all duration-300 ease-in-out
      md:relative
      ${isOpen 
        ? 'w-full max-w-sm md:w-1/3 lg:w-1/4 xl:w-1/5 border-r border-slate-200 dark:border-slate-700' 
        : 'w-0 border-r-0'
      }
      ${!isOpen && 'max-w-0'}
      fixed z-40 inset-y-0 left-0 md:static
    `}>
      <div className={`
        flex flex-col h-full overflow-hidden w-full max-w-sm md:max-w-none
        ${isOpen ? 'opacity-100' : 'opacity-0'}
        transition-opacity duration-150 ease-in
      `}>
          <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center shrink-0">
            <button
                onClick={onGoToDashboard}
                title="Go to Dashboard"
                className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors p-2 rounded-full -ml-2"
            >
                <Icon name="Home" className="w-5 h-5" />
                <span className="font-semibold text-lg">Notes</span>
            </button>
            <button
              onClick={onAddNote}
              className="p-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 transition-colors duration-200"
              aria-label="Add new note"
            >
              <Icon name="Plus" className="w-5 h-5" />
            </button>
          </div>
          <div className="p-2 border-b border-slate-200 dark:border-slate-700 shrink-0">
            <div className="relative">
              <input
                type="search"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-slate-800/50 rounded-lg pl-9 pr-3 py-2 text-sm placeholder-slate-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-slate-300 dark:border-transparent"
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Icon name="Search" className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          </div>
          <div className="flex-grow overflow-y-auto">
            <div className="p-3 border-b border-slate-200 dark:border-slate-700">
              <h2 className="px-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Categories</h2>
              <nav className="flex flex-wrap gap-2">
                {CATEGORIES.map(category => (
                  <button
                    key={category}
                    onClick={() => handleCategoryClick(category)}
                    className={`px-3 py-1 text-sm rounded-full transition-colors duration-200 ${
                      activeCategory === category
                        ? 'bg-indigo-600 text-white font-semibold'
                        : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </nav>
            </div>
            {allTags.length > 0 && (
              <div className="p-3 border-b border-slate-200 dark:border-slate-700">
                <h2 className="px-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Tags</h2>
                <nav className="flex flex-wrap gap-2">
                  {allTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => handleTagClick(tag)}
                      className={`px-3 py-1 text-sm rounded-full transition-colors duration-200 ${
                        activeTag === tag
                          ? 'bg-teal-500 text-white font-semibold'
                          : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      #{tag}
                    </button>
                  ))}
                </nav>
              </div>
            )}
            <div className="p-4">
                <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">{displayTitle}</h2>
            </div>
            <NoteList
              notes={sortedNotes}
              activeNoteId={activeNoteId}
              onSelectNote={onSelectNote}
              onDeleteNote={onDeleteNote}
            />
          </div>
          <div className="p-4 border-t border-slate-200 dark:border-slate-700 shrink-0 text-center text-sm text-slate-500 dark:text-slate-400">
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
          </div>
      </div>
    </aside>
  );
};

export default Sidebar;