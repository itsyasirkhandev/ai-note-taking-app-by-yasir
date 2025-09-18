import React from 'react';
import type { Note } from '../types';
import NoteItem from './NoteItem';

interface NoteListProps {
  notes: Note[];
  activeNoteId: string | null;
  onSelectNote: (id: string) => void;
  onDeleteNote: (id: string) => void;
}

const NoteList: React.FC<NoteListProps> = ({ notes, activeNoteId, onSelectNote, onDeleteNote }) => {
  if (notes.length === 0) {
    return (
      <div className="text-center p-8 text-slate-500 dark:text-slate-500">
        <p>No notes in this category.</p>
        <p className="text-sm">Create a new one!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 p-2">
      {notes.map((note) => (
        <NoteItem
          key={note.id}
          note={note}
          isActive={note.id === activeNoteId}
          onSelect={onSelectNote}
          onDelete={onDeleteNote}
        />
      ))}
    </div>
  );
};

export default NoteList;