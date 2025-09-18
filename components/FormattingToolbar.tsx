import React from 'react';
import Icon from './Icon';
import { FONT_SIZES, LINE_HEIGHTS, BLOCK_TYPES } from '../constants';

interface FormattingToolbarProps {
  onFormat: (command: string, value?: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  activeFormats: {
    blockType: string;
    fontSize: string;
    lineHeight: string;
    bold: boolean;
    italic: boolean;
    underline: boolean;
    strikethrough: boolean;
  };
}

const FormattingToolbar: React.FC<FormattingToolbarProps> = ({ onFormat, onUndo, onRedo, canUndo, canRedo, activeFormats }) => {
  const formatButtons = [
    { command: 'bold', icon: 'Bold', active: activeFormats.bold },
    { command: 'italic', icon: 'Italic', active: activeFormats.italic },
    { command: 'underline', icon: 'Underline', active: activeFormats.underline },
    { command: 'strikethrough', icon: 'Strikethrough', active: activeFormats.strikethrough },
  ];

  const listButtons = [
    { command: 'insertUnorderedList', title: 'Bulleted List', icon: 'List' },
    { command: 'insertOrderedList', title: 'Numbered List', icon: 'ListOrdered' },
    { command: 'insertChecklist', title: 'Checklist', icon: 'CheckSquare' },
  ];

  const alignButtons = [
    { command: 'justifyLeft', icon: 'AlignLeft' },
    { command: 'justifyCenter', icon: 'AlignCenter' },
    { command: 'justifyRight', icon: 'AlignRight' },
  ];

  const handleSelectChange = (handler: (value: string) => void) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (e.target.value) {
      handler(e.target.value);
    }
  };

  return (
    <div className="flex items-center gap-2 p-2 bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex-wrap shrink-0 sticky top-0 z-10 backdrop-blur-sm">
       <button 
        onClick={onUndo} 
        disabled={!canUndo} 
        title="Undo (Ctrl+Z)"
        className="p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Icon name="Undo2" className="w-5 h-5" />
      </button>
      <button 
        onClick={onRedo} 
        disabled={!canRedo} 
        title="Redo (Ctrl+Y)"
        className="p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Icon name="Redo2" className="w-5 h-5" />
      </button>

      <div className="h-5 w-px bg-slate-300 dark:bg-slate-600 mx-1"></div>

      <select 
        value={activeFormats.blockType}
        onChange={handleSelectChange((value) => onFormat('formatBlock', value))} 
        className="bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-slate-300 dark:border-slate-600"
        aria-label="Block type"
      >
        {BLOCK_TYPES.map(type => <option key={type.name} value={type.value}>{type.name}</option>)}
      </select>

      <select 
        value={activeFormats.fontSize}
        onChange={handleSelectChange((value) => onFormat('fontSize', value))} 
        className="bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-slate-300 dark:border-slate-600"
        aria-label="Font size"
      >
        <option value="">Font Size</option>
        {FONT_SIZES.map(size => <option key={size.name} value={size.value}>{size.name}</option>)}
      </select>
      
      <select 
        value={activeFormats.lineHeight}
        onChange={handleSelectChange((value) => onFormat('lineHeight', value))}
        className="bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-slate-300 dark:border-slate-600"
        aria-label="Line height"
      >
        <option value="">Line Height</option>
        {LINE_HEIGHTS.map(lh => <option key={lh.name} value={lh.value}>{lh.name}</option>)}
      </select>

      <div className="h-5 w-px bg-slate-300 dark:bg-slate-600 mx-1"></div>

      {formatButtons.map(({command, icon, active}) => (
        <button key={command} onClick={() => onFormat(command)} title={command.charAt(0).toUpperCase() + command.slice(1)} 
        className={`p-2 rounded-md transition-colors ${active ? 'bg-indigo-200 dark:bg-indigo-500/50' : 'hover:bg-slate-200 dark:hover:bg-slate-700'} text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white`}>
          <Icon name={icon as any} className="w-5 h-5" />
        </button>
      ))}

      <div className="h-5 w-px bg-slate-300 dark:bg-slate-600 mx-1"></div>
      
      {listButtons.map(({command, icon, title}) => (
        <button key={command} onClick={() => onFormat(command)} title={title} className={`p-2 rounded-md transition-colors ${document.queryCommandState(command) ? 'bg-indigo-200 dark:bg-indigo-500/50' : 'hover:bg-slate-200 dark:hover:bg-slate-700'} text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white`}>
          <Icon name={icon as any} className="w-5 h-5" />
        </button>
      ))}
      
      <div className="h-5 w-px bg-slate-300 dark:bg-slate-600 mx-1"></div>

      {alignButtons.map(({command, icon}) => (
        <button key={command} onClick={() => onFormat(command)} title={command.replace('justify', '')} className={`p-2 rounded-md transition-colors ${document.queryCommandState(command) ? 'bg-indigo-200 dark:bg-indigo-500/50' : 'hover:bg-slate-200 dark:hover:bg-slate-700'} text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white`}>
          <Icon name={icon as any} className="w-5 h-5" />
        </button>
      ))}
      
      <div className="h-5 w-px bg-slate-300 dark:bg-slate-600 mx-1"></div>
      
      <button onClick={() => onFormat('inlineCode')} title="Inline Code" className={`p-2 rounded-md transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white`}>
          <Icon name="Code" className="w-5 h-5" />
      </button>

      <button onClick={() => onFormat('insertHorizontalRule')} title="Horizontal Rule" className={`p-2 rounded-md transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white`}>
          <Icon name="Minus" className="w-5 h-5" />
      </button>

      <div className="h-5 w-px bg-slate-300 dark:bg-slate-600 mx-1"></div>

      <button onClick={() => onFormat('removeFormat')} title="Clear Formatting" className={`p-2 rounded-md transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white`}>
          <Icon name="Eraser" className="w-5 h-5" />
      </button>
    </div>
  );
};

export default FormattingToolbar;