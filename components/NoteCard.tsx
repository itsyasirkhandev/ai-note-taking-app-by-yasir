import React from 'react';
import type { Note, LayoutType } from '../types';
import Icon from './Icon';

interface NoteCardProps {
  note: Note;
  layout: LayoutType;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

const NoteCard: React.FC<NoteCardProps> = ({ note, layout, onSelect, onDelete }) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(note.id);
  };

  const formattedDate = new Date(note.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const stripHtml = (html: string) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || "";
  };

  const contentSnippet = stripHtml(note.content).substring(0, layout === 'grid' ? 120 : 150) + (stripHtml(note.content).length > 120 ? '...' : '');

  if (layout === 'list') {
    return (
      <div
        onClick={() => onSelect(note.id)}
        className="flex items-center justify-between p-4 bg-white dark:bg-slate-800/50 rounded-xl cursor-pointer transition-all duration-200 w-full border border-slate-200 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600 ring-1 ring-transparent hover:ring-indigo-500 hover:shadow-md group"
      >
        <div className="flex-grow truncate pr-4">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 truncate">{note.title || 'Untitled Note'}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 truncate">{contentSnippet || 'No content'}</p>
          <div className="flex items-center gap-4 mt-2 text-xs text-slate-500 dark:text-slate-400">
             <span className="bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 px-2 py-0.5 rounded-full font-medium">{note.category}</span>
             <span>Updated: {formattedDate}</span>
          </div>
        </div>
        <div className="flex-shrink-0">
             <button
                onClick={handleDelete}
                className="text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-opacity p-2 rounded-full hover:bg-red-500/10 opacity-0 group-hover:opacity-100"
                aria-label="Delete note"
            >
                <Icon name="Trash2" className="w-5 h-5" />
            </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => onSelect(note.id)}
      className="bg-white dark:bg-slate-800/50 rounded-xl cursor-pointer transition-all duration-200 flex flex-col group border border-slate-200 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600 ring-1 ring-transparent hover:ring-indigo-500 hover:shadow-lg"
    >
      <div className="p-5 flex-grow">
        <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 px-2 py-0.5 rounded-full inline-block">{note.category}</span>
            <button
                onClick={handleDelete}
                className="text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-red-500/10 -mt-1 -mr-1"
                aria-label="Delete note"
            >
                <Icon name="Trash2" className="w-4 h-4" />
            </button>
        </div>
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 truncate pr-2 mb-2">{note.title || 'Untitled Note'}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 break-words line-clamp-4">{contentSnippet || 'No content'}</p>
      </div>
      <div className="border-t border-slate-200 dark:border-slate-700/50 p-4 bg-slate-50/50 dark:bg-slate-800/20 rounded-b-xl mt-auto">
        {note.tags && note.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
                {note.tags.slice(0, 3).map(tag => (
                    <span key={tag} className="text-xs bg-teal-100 dark:bg-teal-500/20 text-teal-600 dark:text-teal-300 px-2 py-0.5 rounded-full">#{tag}</span>
                ))}
            </div>
        )}
        <p className="text-xs text-slate-500 dark:text-slate-400">Updated: {formattedDate}</p>
      </div>
    </div>
  );
};

export default NoteCard;
