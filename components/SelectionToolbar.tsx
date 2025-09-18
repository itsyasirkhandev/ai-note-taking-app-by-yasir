import React, { useLayoutEffect, useRef, useState, useEffect } from 'react';
import Icon from './Icon';
import { BLOCK_TYPES } from '../constants';

export interface ActiveFormats {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  blockType: string;
  fontSize: string;
  lineHeight: string;
}

interface SelectionToolbarProps {
  selectionRect: DOMRect;
  containerRef: React.RefObject<HTMLDivElement>;
  activeFormats: ActiveFormats;
  onFormat: (command: string, value?: string) => void;
}

const SelectionToolbar: React.FC<SelectionToolbarProps> = ({ selectionRect, containerRef, activeFormats, onFormat }) => {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const blockMenuRef = useRef<HTMLDivElement>(null);
  const blockButtonRef = useRef<HTMLButtonElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({ opacity: 0 });
  const [isBlockMenuOpen, setBlockMenuOpen] = useState(false);
  const [blockMenuPosition, setBlockMenuPosition] = useState<'top' | 'bottom'>('top');

  useLayoutEffect(() => {
    if (toolbarRef.current && containerRef.current) {
      const toolbarNode = toolbarRef.current;
      const containerNode = containerRef.current;

      const toolbarRect = toolbarNode.getBoundingClientRect();
      const containerRect = containerNode.getBoundingClientRect();

      const TOOLBAR_HEIGHT = toolbarRect.height;
      const TOOLBAR_MARGIN = 10;

      // Calculate position relative to the container, including scroll offset
      const selectionTop = selectionRect.top - containerRect.top + containerNode.scrollTop;
      const selectionLeft = selectionRect.left - containerRect.left + containerNode.scrollLeft;

      // Default position: centered above selection
      let finalTop = selectionTop - TOOLBAR_HEIGHT - TOOLBAR_MARGIN;
      let finalLeft = selectionLeft + selectionRect.width / 2;

      // Adjust if it overflows the top of the container's scroll area
      if (finalTop < containerNode.scrollTop) {
        finalTop = selectionTop + selectionRect.height + TOOLBAR_MARGIN;
      }

      // Adjust horizontal position to stay within container bounds
      const halfToolbarWidth = toolbarRect.width / 2;
      const containerVisibleWidth = containerNode.clientWidth;
      
      if (finalLeft - halfToolbarWidth < 5) { // 5px padding
        finalLeft = halfToolbarWidth + 5;
      } else if (finalLeft + halfToolbarWidth > containerVisibleWidth - 5) {
        finalLeft = containerVisibleWidth - halfToolbarWidth - 5;
      }

      setStyle({
        opacity: 1,
        top: `${finalTop}px`,
        left: `${finalLeft}px`,
        transform: 'translateX(-50%)',
        transition: 'opacity 0.1s ease-in, top 0.1s ease-out',
      });
    }
  }, [selectionRect, containerRef]);

  useLayoutEffect(() => {
    if (isBlockMenuOpen && blockMenuRef.current && blockButtonRef.current && containerRef.current) {
        const menuRect = blockMenuRef.current.getBoundingClientRect();
        const buttonRect = blockButtonRef.current.getBoundingClientRect();
        const containerRect = containerRef.current.getBoundingClientRect();

        // Check if rendering above the button (default) would overflow the container's top
        if (buttonRect.top - menuRect.height < containerRect.top) {
            setBlockMenuPosition('bottom');
        } else {
            setBlockMenuPosition('top');
        }
    }
  }, [isBlockMenuOpen, containerRef]);

  const handleBlockFormat = (value: string) => {
    onFormat('formatBlock', value);
    setBlockMenuOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(event.target as Node)) {
        setBlockMenuOpen(false);
      }
    };
    if (isBlockMenuOpen) {
      // Use setTimeout to avoid capturing the same click that opened the menu
      setTimeout(() => document.addEventListener('mousedown', handleClickOutside), 0);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isBlockMenuOpen]);


  const formatButtons = [
    { command: 'bold', icon: 'Bold', active: activeFormats.bold },
    { command: 'italic', icon: 'Italic', active: activeFormats.italic },
    { command: 'underline', icon: 'Underline', active: activeFormats.underline },
    { command: 'strikethrough', icon: 'Strikethrough', active: activeFormats.strikethrough },
  ];

  const listButtons = [
    { command: 'insertUnorderedList', title: 'Bulleted List', icon: 'List' },
    { command: 'insertOrderedList', title: 'Numbered List', icon: 'ListOrdered' },
  ];
  
  const currentBlockType = BLOCK_TYPES.find(b => b.value === activeFormats.blockType.toLowerCase()) || BLOCK_TYPES[0];

  return (
    <div
      ref={toolbarRef}
      style={style}
      className="absolute z-30 flex items-center gap-1 p-1 bg-slate-900/80 dark:bg-slate-800/80 backdrop-blur-sm border border-slate-700 dark:border-slate-600 rounded-lg shadow-2xl"
      onMouseDown={(e) => e.preventDefault()} // Prevent editor from losing focus when clicking toolbar
    >
      <div className="relative">
        <button
          ref={blockButtonRef}
          onClick={() => setBlockMenuOpen(prev => !prev)}
          className="flex items-center gap-1 text-white dark:text-slate-200 rounded-md px-2 py-1 text-sm hover:bg-slate-700 dark:hover:bg-slate-600 w-32 justify-between"
          aria-haspopup="true"
          aria-expanded={isBlockMenuOpen}
        >
          <span>{currentBlockType.name}</span>
          <Icon name="ChevronDown" className="w-4 h-4" />
        </button>
        {isBlockMenuOpen && (
          <div 
            ref={blockMenuRef}
            className={`absolute left-0 w-36 bg-slate-800 border border-slate-600 rounded-md shadow-lg p-1 z-40
                ${blockMenuPosition === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'}
            `}
           >
            {BLOCK_TYPES.map(type => (
              <button
                key={type.name}
                onClick={() => handleBlockFormat(type.value)}
                className={`w-full text-left px-2 py-1.5 text-sm rounded transition-colors text-slate-200 hover:bg-indigo-600 ${
                  activeFormats.blockType.toLowerCase() === type.value ? 'bg-indigo-600 font-semibold' : ''
                }`}
              >
                {type.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="h-4 w-px bg-slate-600 dark:bg-slate-500 mx-1"></div>

      {formatButtons.map(({ command, icon, active }) => (
        <button
          key={command}
          onClick={() => onFormat(command)}
          title={command.charAt(0).toUpperCase() + command.slice(1)}
          className={`p-2 rounded-md transition-colors ${active ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700 dark:hover:bg-slate-600'}`}
        >
          <Icon name={icon as any} className="w-4 h-4" />
        </button>
      ))}

      <div className="h-4 w-px bg-slate-600 dark:bg-slate-500 mx-1"></div>
      
      {listButtons.map(({ command, icon, title }) => (
        <button
          key={command}
          onClick={() => onFormat(command)}
          title={title}
          className={`p-2 rounded-md transition-colors ${document.queryCommandState(command) ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700 dark:hover:bg-slate-600'}`}
        >
          <Icon name={icon as any} className="w-4 h-4" />
        </button>
      ))}
    </div>
  );
};

export default SelectionToolbar;