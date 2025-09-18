import React from 'react';
import type { Note } from '../types';
import Icon from './Icon';

interface NoteItemProps {
  note: Note;
  isActive: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

const NoteItem: React.FC<NoteItemProps> = ({ note, isActive, onSelect, onDelete }) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(note.id);
  };

  const formattedDate = new Date(note.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  const stripHtml = (html: string) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || "";
  }

  return (
    <div
      onClick={() => onSelect(note.id)}
      className={`p-3 rounded-lg cursor-pointer transition-colors duration-200 group ${
        isActive ? 'bg-indigo-100 dark:bg-indigo-900/30' : 'hover:bg-slate-200/60 dark:hover:bg-slate-700/50'
      }`}
    >
      <div className="flex justify-between items-start">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 truncate pr-2">{note.title || 'Untitled Note'}</h3>
        <button
          onClick={handleDelete}
          className="text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label="Delete note"
        >
          <Icon name="Trash2" className="w-4 h-4" />
        </button>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 truncate">
        {stripHtml(note.content).substring(0, 40) || 'No content'}
      </p>
       <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">{formattedDate}</p>
    </div>
  );
};

export default NoteItem;