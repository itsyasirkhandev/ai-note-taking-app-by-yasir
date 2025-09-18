import React, { useState, useRef, useEffect } from 'react';
import Icon from './Icon';
import { AiAction } from '../types';
import { TRANSLATION_LANGUAGES, BLOCK_TYPES } from '../constants';

interface ContextMenuProps {
  x: number;
  y: number;
  onAiAction: (action: AiAction, data?: string) => void;
  onFormat: (command: string, value?: string) => void;
  onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, onAiAction, onFormat, onClose }) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // Sub-menu states
  const [isTranslateMenuOpen, setIsTranslateMenuOpen] = useState(false);
  const [isStyleMenuOpen, setIsStyleMenuOpen] = useState(false);
  const [isListMenuOpen, setIsListMenuOpen] = useState(false);
  
  // Sub-menu position states
  const [translateMenuPosition, setTranslateMenuPosition] = useState<'right' | 'left'>('right');
  const [styleMenuPosition, setStyleMenuPosition] = useState<'right' | 'left'>('right');
  const [listMenuPosition, setListMenuPosition] = useState<'right' | 'left'>('right');
  
  // Sub-menu button refs
  const translateButtonRef = useRef<HTMLButtonElement>(null);
  const styleButtonRef = useRef<HTMLButtonElement>(null);
  const listButtonRef = useRef<HTMLButtonElement>(null);

  const [position, setPosition] = useState({ top: y, left: x });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (menuRef.current) {
        const menuRect = menuRef.current.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        let newLeft = x;
        let newTop = y;

        if (x + menuRect.width > viewportWidth) newLeft = viewportWidth - menuRect.width - 10; 
        if (y + menuRect.height > viewportHeight) newTop = viewportHeight - menuRect.height - 10;
        if (newLeft < 10) newLeft = 10;
        if (newTop < 10) newTop = 10;

        setPosition({ top: newTop, left: newLeft });
      }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('scroll', onClose, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('scroll', onClose, true);
    };
  }, [x, y, onClose]);

  const handleAiActionClick = (action: AiAction, data?: string) => {
    onAiAction(action, data);
    onClose();
  };

  const handleFormatClick = (command: string, value?: string) => {
    onFormat(command, value);
    onClose();
  }
  
  const handleSubMenuToggle = (
      e: React.MouseEvent,
      buttonRef: React.RefObject<HTMLButtonElement>,
      setIsOpen: React.Dispatch<React.SetStateAction<boolean>>,
      setPosition: React.Dispatch<React.SetStateAction<'left' | 'right'>>
    ) => {
    e.stopPropagation();
    if (buttonRef.current) {
        const buttonRect = buttonRef.current.getBoundingClientRect();
        const subMenuWidth = 150; 
        if (buttonRect.right + subMenuWidth > window.innerWidth) {
            setPosition('left');
        } else {
            setPosition('right');
        }
    }
    setIsOpen(prev => !prev);
  };


  const aiActions = [
    { action: AiAction.IMPROVE, label: 'Improve Writing', icon: 'FilePenLine' },
    { action: AiAction.SUMMARIZE, label: 'Summarize', icon: 'AlignJustify' },
    { action: AiAction.BRAINSTORM, label: 'Brainstorm Ideas', icon: 'Lightbulb' },
    { action: AiAction.ASK_AI, label: 'Ask AI...', icon: 'Sparkles' },
  ];

  const SubMenuButton: React.FC<{
    buttonRef: React.RefObject<HTMLButtonElement>;
    onClick: (e: React.MouseEvent) => void;
    icon: string;
    label: string;
    isOpen: boolean;
    children: React.ReactNode;
    position: 'left' | 'right';
  }> = ({ buttonRef, onClick, icon, label, isOpen, children, position }) => (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={onClick}
        onMouseEnter={onClick}
        onMouseLeave={() => (buttonRef.current as any).parentElement.querySelector('.submenu-content')?.addEventListener('mouseleave', () => (buttonRef.current as any).click())}
        className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-500/50 text-slate-700 dark:text-slate-200 flex items-center justify-between gap-3 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Icon name={icon as any} className="w-4 h-4" />
          <span>{label}</span>
        </div>
        <Icon name="ChevronRight" className="w-4 h-4" />
      </button>
      {isOpen && (
        <div className={`submenu-content absolute top-0 w-40 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-lg z-30 p-1 ${
          position === 'right' ? 'left-full ml-1' : 'right-full mr-1'
        }`}>
          {children}
        </div>
      )}
    </div>
  );

  return (
    <div
      ref={menuRef}
      style={{ top: position.top, left: position.left }}
      className="fixed z-50 w-56 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg shadow-2xl p-2"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="p-1">
        <p className="px-2 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Format</p>
      </div>
      <div className="flex items-center gap-1 px-3 py-1 flex-wrap">
        <button onClick={() => handleFormatClick('bold')} title="Bold" className="p-2 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-500/50 text-slate-700 dark:text-slate-200"><Icon name="Bold" className="w-4 h-4" /></button>
        <button onClick={() => handleFormatClick('italic')} title="Italic" className="p-2 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-500/50 text-slate-700 dark:text-slate-200"><Icon name="Italic" className="w-4 h-4" /></button>
        <button onClick={() => handleFormatClick('underline')} title="Underline" className="p-2 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-500/50 text-slate-700 dark:text-slate-200"><Icon name="Underline" className="w-4 h-4" /></button>
        <button onClick={() => handleFormatClick('strikethrough')} title="Strikethrough" className="p-2 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-500/50 text-slate-700 dark:text-slate-200"><Icon name="Strikethrough" className="w-4 h-4" /></button>
        <button onClick={() => handleFormatClick('inlineCode')} title="Inline Code" className="p-2 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-500/50 text-slate-700 dark:text-slate-200"><Icon name="Code" className="w-4 h-4" /></button>
      </div>
      <SubMenuButton
        buttonRef={styleButtonRef}
        onClick={(e) => handleSubMenuToggle(e, styleButtonRef, setIsStyleMenuOpen, setStyleMenuPosition)}
        isOpen={isStyleMenuOpen}
        position={styleMenuPosition}
        icon="Heading"
        label="Style"
      >
        {BLOCK_TYPES.map(block => (
            <button key={block.value} onClick={() => handleFormatClick('formatBlock', block.value)} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-500/50 text-slate-700 dark:text-slate-200">{block.name}</button>
        ))}
      </SubMenuButton>
      <SubMenuButton
        buttonRef={listButtonRef}
        onClick={(e) => handleSubMenuToggle(e, listButtonRef, setIsListMenuOpen, setListMenuPosition)}
        isOpen={isListMenuOpen}
        position={listMenuPosition}
        icon="List"
        label="Lists"
      >
          <button onClick={() => handleFormatClick('insertUnorderedList')} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-500/50 text-slate-700 dark:text-slate-200 flex items-center gap-2"><Icon name="List" className="w-4 h-4"/> Bulleted</button>
          <button onClick={() => handleFormatClick('insertOrderedList')} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-500/50 text-slate-700 dark:text-slate-200 flex items-center gap-2"><Icon name="ListOrdered" className="w-4 h-4"/> Numbered</button>
          <button onClick={() => handleFormatClick('insertChecklist')} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-500/50 text-slate-700 dark:text-slate-200 flex items-center gap-2"><Icon name="CheckSquare" className="w-4 h-4"/> Checklist</button>
      </SubMenuButton>

      <div className="h-px w-full bg-slate-200 dark:bg-slate-700 my-1"></div>
      
      <div className="p-1">
        <p className="px-2 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">AI Actions</p>
      </div>
      {aiActions.map(({ action, label, icon }) => (
        <button
          key={action}
          onClick={() => handleAiActionClick(action)}
          className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-500/50 text-slate-700 dark:text-slate-200 flex items-center gap-3 transition-colors"
        >
          <Icon name={icon as any} className="w-4 h-4" />
          <span>{label}</span>
        </button>
      ))}
      <div className="h-px w-full bg-slate-200 dark:bg-slate-700 my-1"></div>
       <SubMenuButton
        buttonRef={translateButtonRef}
        onClick={(e) => handleSubMenuToggle(e, translateButtonRef, setIsTranslateMenuOpen, setTranslateMenuPosition)}
        isOpen={isTranslateMenuOpen}
        position={translateMenuPosition}
        icon="Languages"
        label="Translate"
      >
        {TRANSLATION_LANGUAGES.map(lang => (
            <button key={lang.code} onClick={() => handleAiActionClick(AiAction.TRANSLATE, lang.code)} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-500/50 text-slate-700 dark:text-slate-200">{lang.name}</button>
        ))}
      </SubMenuButton>
    </div>
  );
};

export default ContextMenu;