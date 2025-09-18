import React from 'react';
import Icon from './Icon';

interface ShortcutsHelpProps {
  isOpen: boolean;
  onClose: () => void;
}

const ShortcutItem: React.FC<{ keys: string[]; description: string; isMac: boolean }> = ({ keys, description, isMac }) => {
  const specialKeys: { [key: string]: string } = {
    'Cmd': '⌘',
    'Ctrl': 'Ctrl',
    'Alt': '⌥',
    'Shift': '⇧',
    'Enter': '↵',
    '/': '/',
  };

  const renderKey = (key: string) => {
    const keyToRender = isMac ? (key === 'Ctrl' ? 'Cmd' : key) : key;
    return (
      <kbd className="px-2 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm">
        {specialKeys[keyToRender] || keyToRender}
      </kbd>
    );
  };

  return (
    <div className="flex items-center justify-between py-2">
      <p className="text-slate-600 dark:text-slate-300">{description}</p>
      <div className="flex items-center gap-1">
        {keys.map((key, index) => (
          <React.Fragment key={index}>
            {index > 0 && <span className="text-slate-400 dark:text-slate-500">+</span>}
            {renderKey(key)}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

const ShortcutsHelp: React.FC<ShortcutsHelpProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const isMac = typeof window !== 'undefined' ? navigator.platform.toUpperCase().indexOf('MAC') >= 0 : false;

  const formattingShortcuts = [
    { keys: ['Ctrl', 'B'], description: 'Bold' },
    { keys: ['Ctrl', 'I'], description: 'Italic' },
    { keys: ['Ctrl', 'U'], description: 'Underline' },
    { keys: ['Ctrl', 'Shift', 'X'], description: 'Strikethrough' },
    { keys: ['Ctrl', 'Shift', 'C'], description: 'Inline Code' },
  ];

  const blockShortcuts = [
    { keys: ['Ctrl', 'Alt', '0'], description: 'Paragraph' },
    { keys: ['Ctrl', 'Alt', '1'], description: 'Heading 1' },
    { keys: ['Ctrl', 'Alt', '2'], description: 'Heading 2' },
    { keys: ['Ctrl', 'Alt', '3'], description: 'Heading 3' },
    { keys: ['Ctrl', 'Shift', 'L'], description: 'Bulleted List' },
    { keys: ['Ctrl', 'Shift', 'O'], description: 'Numbered List' },
    { keys: ['Ctrl', 'Shift', 'B'], description: 'Blockquote' },
  ];
  
  const generalShortcuts = [
    { keys: ['Ctrl', 'Z'], description: 'Undo' },
    { keys: ['Ctrl', 'Y'], description: 'Redo' },
    { keys: ['Ctrl', '/'], description: 'Show Shortcuts' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-xl shadow-xl p-6 w-full max-w-lg border border-slate-200 dark:border-slate-700 relative"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-indigo-500 flex items-center gap-2">
            <Icon name="Keyboard" className="w-6 h-6" />
            <span>Keyboard Shortcuts</span>
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700"
            aria-label="Close shortcuts"
          >
            <Icon name="X" className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto pr-2">
            <div className="mb-4">
                <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-2">Formatting</h3>
                <div className="divide-y divide-slate-200 dark:divide-slate-700">
                    {formattingShortcuts.map(sc => <ShortcutItem key={sc.description} {...sc} isMac={isMac} />)}
                </div>
            </div>

            <div className="mb-4">
                <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-2">Block Styles</h3>
                 <div className="divide-y divide-slate-200 dark:divide-slate-700">
                    {blockShortcuts.map(sc => <ShortcutItem key={sc.description} {...sc} isMac={isMac} />)}
                </div>
            </div>
            
            <div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-2">General</h3>
                 <div className="divide-y divide-slate-200 dark:divide-slate-700">
                    {generalShortcuts.map(sc => <ShortcutItem key={sc.description} {...sc} isMac={isMac} />)}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ShortcutsHelp;
