import React, { useState } from 'react';
import Icon from './Icon';

interface TagInputProps {
  tags: string[];
  onTagsChange: (tags: string[]) => void;
}

const TagInput: React.FC<TagInputProps> = ({ tags, onTagsChange }) => {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim() !== '') {
      e.preventDefault();
      const newTag = inputValue.trim();
      if (!tags.includes(newTag)) {
        onTagsChange([...tags, newTag]);
      }
      setInputValue('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    onTagsChange(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <div className="flex flex-wrap items-center gap-2 p-2 bg-slate-100 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
       <Icon name="Tag" className="w-4 h-4 text-slate-400 dark:text-slate-500 mr-1" />
      {tags.map(tag => (
        <span key={tag} className="flex items-center bg-indigo-100 dark:bg-indigo-500/30 text-indigo-700 dark:text-indigo-200 text-xs font-medium px-2.5 py-1 rounded-full">
          {tag}
          <button
            onClick={() => removeTag(tag)}
            className="ml-1.5 text-indigo-600 dark:text-indigo-200 hover:text-indigo-800 dark:hover:text-white"
            aria-label={`Remove ${tag}`}
          >
            <Icon name="X" className="w-3 h-3" />
          </button>
        </span>
      ))}
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={tags.length > 0 ? 'Add another tag...' : 'Add tags...'}
        className="bg-transparent text-sm text-slate-700 dark:text-slate-300 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none flex-grow"
      />
    </div>
  );
};

export default TagInput;