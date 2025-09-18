import React, { useState, useEffect, useRef } from 'react';
import { AiAction, type Note } from '../types';
import {
  summarizeText,
  improveText,
  brainstormIdeas,
  translateText,
  askAnything,
} from '../services/geminiService';
import AiActionsToolbar from './AiActionsToolbar';
import Icon from './Icon';
import FormattingToolbar from './FormattingToolbar';
import ContextMenu from './ContextMenu';
import TagInput from './TagInput';
import SelectionToolbar, { ActiveFormats } from './SelectionToolbar';
import ShortcutsHelp from './ShortcutsHelp';
import { FONT_SIZES, LINE_HEIGHTS } from '../constants';

// --- EXPORT UTILITY FUNCTIONS ---

const htmlToText = (html: string): string => {
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  return tempDiv.textContent || tempDiv.innerText || '';
};

const htmlToMarkdown = (html: string): string => {
  const tempDiv = document.createElement('div');
  // Basic cleanup of the HTML can help with conversion accuracy
  tempDiv.innerHTML = html.replace(/\n/g, '').replace(/<p><br><\/p>/g, '');

  const walk = (node: Node): string => {
    let markdown = '';
    node.childNodes.forEach((child) => {
      if (child.nodeType === 3) { // Text node
        markdown += child.textContent;
      } else if (child.nodeType === 1) { // Element node
        const el = child as HTMLElement;
        const tagName = el.tagName.toLowerCase();
        const childrenMarkdown = walk(el);

        switch (tagName) {
          case 'h1': markdown += `# ${childrenMarkdown}\n\n`; break;
          case 'h2': markdown += `## ${childrenMarkdown}\n\n`; break;
          case 'h3': markdown += `### ${childrenMarkdown}\n\n`; break;
          case 'p': markdown += `${childrenMarkdown}\n\n`; break;
          case 'strong': case 'b': markdown += `**${childrenMarkdown}**`; break;
          case 'em': case 'i': markdown += `*${childrenMarkdown}*`; break;
          case 'del': case 's': case 'strike': markdown += `~~${childrenMarkdown}~~`; break;
          case 'code': markdown += `\`${childrenMarkdown}\``; break;
          case 'pre': markdown += '```\n' + el.innerText + '\n```\n\n'; break;
          case 'blockquote': markdown += childrenMarkdown.trim().split('\n').map(l => `> ${l}`).join('\n') + '\n\n'; break;
          case 'ul':
            let ulContent = '';
            el.querySelectorAll('li').forEach(li => {
              ulContent += `* ${walk(li).trim()}\n`;
            });
            markdown += ulContent + '\n';
            break;
          case 'ol':
            let olContent = '';
            el.querySelectorAll('li').forEach((li, index) => {
              olContent += `${index + 1}. ${walk(li).trim()}\n`;
            });
            markdown += olContent + '\n';
            break;
          case 'li': markdown += childrenMarkdown; break; // Handled by parent ul/ol
          case 'hr': markdown += '---\n\n'; break;
          case 'br': markdown += '  \n'; break; // Markdown newline
          case 'div':
             if (el.classList.contains('checklist-item')) {
                const isChecked = el.querySelector('input[type="checkbox"]')?.hasAttribute('checked');
                const text = el.querySelector('span')?.innerText || '';
                markdown += `- [${isChecked ? 'x' : ' '}] ${text}\n`;
             } else {
                markdown += childrenMarkdown;
             }
             break;
          default: markdown += childrenMarkdown;
        }
      }
    });
    return markdown;
  };
  return walk(tempDiv).trim().replace(/\n{3,}/g, '\n\n'); // Collapse excess newlines
};

const downloadFile = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// --- END EXPORT UTILS ---


interface NoteEditorProps {
  activeNote: Note | null;
  onUpdateNote: (id: string, updates: Partial<Omit<Note, 'id'>>) => void;
  onToggleSidebar: () => void;
  onGoToDashboard: () => void;
}

const NoteEditor: React.FC<NoteEditorProps> = ({ activeNote, onUpdateNote, onToggleSidebar, onGoToDashboard }) => {
  const [title, setTitle] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState<AiAction | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'Unsaved changes' | 'Saving...' | 'Saved'>('idle');
  const saveTimeoutRef = useRef<number | null>(null);
  const [aiResult, setAiResult] = useState<{ title: string; content: string } | null>(null);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);

  // AI Ask state
  const [showAskAiInput, setShowAskAiInput] = useState(false);
  const [aiQuestion, setAiQuestion] = useState('');
  const [askAiContextText, setAskAiContextText] = useState<string | null>(null);

  // Undo/Redo state
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const isRestoringHistoryRef = useRef(false);
  const historyTimeoutRef = useRef<number | null>(null);
  
  // Context Menu state
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; show: boolean } | null>(null);
  const [selectedText, setSelectedText] = useState<string>('');
  const [isSelectionAction, setIsSelectionAction] = useState(false);
  const selectionRef = useRef<Range | null>(null);

  // Selection Toolbar State
  const [activeFormats, setActiveFormats] = useState<ActiveFormats>({
      bold: false,
      italic: false,
      underline: false,
      strikethrough: false,
      blockType: 'p',
      fontSize: '',
      lineHeight: '',
  });
  const [selectionToolbar, setSelectionToolbar] = useState<{ show: boolean; rect: DOMRect | null } | null>(null);
  const selectionRangeRef = useRef<Range | null>(null);
  const debounceTimeoutRef = useRef<number | null>(null);

  // Export Menu State
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const updateActiveFormats = () => {
    const selection = window.getSelection();
    if (!selection || !editorRef.current || !editorRef.current.contains(selection.anchorNode)) {
      return;
    }

    const formats: ActiveFormats = {
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      strikethrough: document.queryCommandState('strikethrough'),
      blockType: 'p',
      fontSize: '',
      lineHeight: '',
    };

    let node = selection.anchorNode;
    while (node && node !== editorRef.current) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        const tagName = el.tagName.toLowerCase();

        if (['p', 'h1', 'h2', 'h3', 'blockquote', 'pre'].includes(tagName)) {
          formats.blockType = tagName;
          break; // Found the block type, stop traversing up
        }
      }
      node = node.parentNode;
    }
    
    let element = selection.anchorNode?.nodeType === Node.TEXT_NODE
      ? selection.anchorNode.parentElement
      : (selection.anchorNode as HTMLElement);
      
    if (element && editorRef.current.contains(element)) {
        const computedStyle = window.getComputedStyle(element);
        const parentFontSize = FONT_SIZES.find(s => s.value === computedStyle.fontSize);
        if (parentFontSize) formats.fontSize = parentFontSize.value;

        // For line height, getComputedStyle returns px, so we have to find a match
        const computedLineHeight = parseFloat(computedStyle.lineHeight);
        const computedFontSize = parseFloat(computedStyle.fontSize);
        if(!isNaN(computedLineHeight) && !isNaN(computedFontSize) && computedFontSize > 0) {
            const relativeLineHeight = (computedLineHeight / computedFontSize).toFixed(2);
            const parentLineHeight = LINE_HEIGHTS.find(s => parseFloat(s.value).toFixed(2) === relativeLineHeight);
            if(parentLineHeight) formats.lineHeight = parentLineHeight.value;
        }
    }
    setActiveFormats(formats);
  };

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    const handleSelection = () => {
      if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);

      debounceTimeoutRef.current = window.setTimeout(() => {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0 || !editorRef.current?.contains(selection.anchorNode)) {
          setSelectionToolbar(null);
          selectionRangeRef.current = null;
          return;
        }

        updateActiveFormats();
        selectionRangeRef.current = selection.getRangeAt(0).cloneRange();

        if (selection.isCollapsed) {
          setSelectionToolbar(null);
          return;
        }
        
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        
        if (rect.width > 0 || rect.height > 0) {
            setSelectionToolbar({
                show: true,
                rect: rect,
            });
        } else {
            setSelectionToolbar(null);
        }
      }, 100);
    };

    document.addEventListener('selectionchange', handleSelection);
    editor.addEventListener('blur', () => setSelectionToolbar(null));

    return () => {
      document.removeEventListener('selectionchange', handleSelection);
      editor.removeEventListener('blur', () => setSelectionToolbar(null));
      if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);
    };
  }, [activeNote?.id]);

  const pushToHistory = (content: string) => {
    if (historyTimeoutRef.current) clearTimeout(historyTimeoutRef.current);
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(content);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    if (historyTimeoutRef.current) clearTimeout(historyTimeoutRef.current);
    setSaveStatus('idle');

    if (activeNote) {
      setTitle(activeNote.title);
      setTags(activeNote.tags || []);
      const initialContent = activeNote.content || '';
      if (editorRef.current) {
        editorRef.current.innerHTML = initialContent;
      }
      setHistory([initialContent]);
      setHistoryIndex(0);
    } else {
      setTitle('');
      setTags([]);
      if (editorRef.current) editorRef.current.innerHTML = '';
      setHistory([]);
      setHistoryIndex(-1);
    }
  }, [activeNote?.id]);

  const triggerSave = () => {
    setSaveStatus('Unsaved changes');
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = window.setTimeout(() => {
      if (!activeNote || !editorRef.current) return;
      
      setSaveStatus('Saving...');
      onUpdateNote(activeNote.id, {
        title,
        content: editorRef.current.innerHTML
      });
      
      setTimeout(() => {
        setSaveStatus('Saved');
        setTimeout(() => setSaveStatus('idle'), 2000);
      }, 250);

    }, 1500);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    triggerSave();
  };
  
  const handleTagsChange = (newTags: string[]) => {
    setTags(newTags);
    if (activeNote) {
        onUpdateNote(activeNote.id, { tags: newTags });
    }
  };

  const handleContentChange = () => {
    if (isRestoringHistoryRef.current) return;

    triggerSave();
    if (contextMenu) setContextMenu(null);

    if (historyTimeoutRef.current) clearTimeout(historyTimeoutRef.current);
    historyTimeoutRef.current = window.setTimeout(() => {
        if (editorRef.current) {
            const currentContent = editorRef.current.innerHTML;
            if (currentContent !== history[historyIndex]) {
                 pushToHistory(currentContent);
            }
        }
    }, 800);
  };
  
  const handleUndo = () => {
    if (historyIndex > 0) {
      isRestoringHistoryRef.current = true;
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      if (editorRef.current) {
        editorRef.current.innerHTML = history[newIndex];
        triggerSave();
      }
      setTimeout(() => { isRestoringHistoryRef.current = false; }, 50);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      isRestoringHistoryRef.current = true;
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      if (editorRef.current) {
        editorRef.current.innerHTML = history[newIndex];
        triggerSave();
      }
      setTimeout(() => { isRestoringHistoryRef.current = false; }, 50);
    }
  };

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    const handleKeyDown = (e: KeyboardEvent) => {
        const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
        const modKey = isMac ? e.metaKey : e.ctrlKey;

        // Shortcut to open help modal
        if (modKey && e.key === '/') {
            e.preventDefault();
            setIsShortcutsModalOpen(true);
            return;
        }

        const isUndo = modKey && !e.shiftKey && e.key === 'z';
        const isRedo = (isMac && modKey && e.shiftKey && e.key === 'z') || (!isMac && modKey && e.key === 'y');

        if (isUndo) {
            e.preventDefault();
            handleUndo();
            return;
        }
        if (isRedo) {
            e.preventDefault();
            handleRedo();
            return;
        }

        // Block Styles with Alt
        if (modKey && e.altKey) {
            const blockMap: { [key: string]: string } = {
                '0': 'p', '1': 'h1', '2': 'h2', '3': 'h3',
            };
            if (blockMap[e.key]) {
                e.preventDefault();
                handleFormat('formatBlock', blockMap[e.key]);
                return;
            }
        }

        // Formatting with Shift
        if (modKey && e.shiftKey) {
            const formatMap: { [key: string]: () => void } = {
                'X': () => handleFormat('strikethrough'),
                'C': () => handleFormat('inlineCode'),
                'L': () => handleFormat('insertUnorderedList'),
                'O': () => handleFormat('insertOrderedList'),
                'B': () => handleFormat('formatBlock', 'blockquote'),
            };
            if (formatMap[e.key.toUpperCase()]) {
                e.preventDefault();
                formatMap[e.key.toUpperCase()]();
                return;
            }
        }

        // Basic inline formatting
        if (modKey) {
            const formatMap: { [key: string]: string } = {
                'b': 'bold', 'i': 'italic', 'u': 'underline',
            };
            if (formatMap[e.key.toLowerCase()]) {
                e.preventDefault();
                handleFormat(formatMap[e.key.toLowerCase()]);
                return;
            }
        }

        // Handle exiting special blocks like blockquote and pre
        if (e.key === 'Enter' && !e.shiftKey) {
            const selection = window.getSelection();
            if (selection && selection.anchorNode) {
                let node: Node | null = selection.anchorNode;
                while (node && node !== editorRef.current) {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        const element = node as HTMLElement;
                        const tagName = element.tagName.toLowerCase();
                        if (['blockquote', 'pre'].includes(tagName)) {
                            e.preventDefault();
                            const newParagraph = document.createElement('p');
                            newParagraph.innerHTML = '<br>';
                            element.parentNode?.insertBefore(newParagraph, element.nextSibling);
                            const newRange = document.createRange();
                            newRange.setStart(newParagraph, 0);
                            newRange.collapse(true);
                            selection.removeAllRanges();
                            selection.addRange(newRange);
                            return;
                        }
                        if (['p', 'h1', 'h2', 'h3', 'div', 'li'].includes(tagName)) {
                            break;
                        }
                    }
                    node = node.parentNode;
                }
            }
        }
        
        if (contextMenu) setContextMenu(null);
    };

     const handleEditorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' && target.getAttribute('type') === 'checkbox' && target.parentElement?.classList.contains('checklist-item')) {
        const checkbox = target as HTMLInputElement;
        const parent = target.parentElement;
        
        const isChecked = !checkbox.hasAttribute('checked');
        
        if (isChecked) {
          checkbox.setAttribute('checked', '');
          parent.classList.add('completed');
        } else {
          checkbox.removeAttribute('checked');
          parent.classList.remove('completed');
        }
        
        editor.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
      }
    };
    
    editor.addEventListener('keydown', handleKeyDown);
    editor.addEventListener('click', handleEditorClick);
    return () => {
      editor.removeEventListener('keydown', handleKeyDown);
      editor.removeEventListener('click', handleEditorClick);
    };
  }, [history, historyIndex, contextMenu]);


  const handleFormat = (command: string, value?: string) => {
    // Focus and restore selection before executing a command
    if (editorRef.current) {
        editorRef.current.focus();
        if (selectionRangeRef.current) {
            const selection = window.getSelection();
            if (selection) {
                selection.removeAllRanges();
                selection.addRange(selectionRangeRef.current);
            }
        }
    }

    const applyInlineStyle = (styleProp: 'fontSize' | 'lineHeight', styleValue: string) => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      if (selection.isCollapsed) {
        // No text selected, apply to the current block
        let node = selection.getRangeAt(0).startContainer;
        if (node.nodeType === Node.TEXT_NODE) {
            node = node.parentNode!;
        }
        while (node && node !== editorRef.current) {
            const display = window.getComputedStyle(node as Element).display;
            if (['block', 'list-item'].includes(display)) {
                (node as HTMLElement).style[styleProp] = styleValue;
                break;
            }
            node = node.parentNode;
        }
      } else {
        // Text is selected, wrap it in a span
        const range = selection.getRangeAt(0);
        const span = document.createElement('span');
        span.style[styleProp] = styleValue;

        try {
          // This is the most robust way to handle complex selections without a library
          const selectedFragment = range.extractContents();
          span.appendChild(selectedFragment);
          range.insertNode(span);

          // Reselect the new content
          selection.removeAllRanges();
          const newRange = document.createRange();
          newRange.selectNodeContents(span);
          selection.addRange(newRange);
        } catch (e) {
          console.error("Could not apply style:", e);
           // Fallback for simple cases that might fail with extractContents (like across table cells)
           document.execCommand('insertHTML', false, `<span style="${styleProp.replace(/([A-Z])/g, (g) => `-${g[0].toLowerCase()}`)}: ${styleValue}">${selection.toString()}</span>`);
        }
      }
    };

    switch (command) {
        case 'formatBlock':
            document.execCommand('formatBlock', false, value);
            break;
        case 'fontSize':
            if (value) applyInlineStyle('fontSize', value);
            break;
        case 'lineHeight':
            if (value) applyInlineStyle('lineHeight', value);
            break;
        case 'inlineCode': {
            const code = document.createElement('code');
            const selection = window.getSelection();
            if (selection && selection.rangeCount > 0) {
                const range = selection.getRangeAt(0);
                if (!range.collapsed) {
                    try {
                        const contents = range.extractContents();
                        code.appendChild(contents);
                        range.insertNode(code);
                    } catch(e) {
                         console.error("Error wrapping selection in code tag", e);
                         document.execCommand('insertHTML', false, `<code>${selection.toString()}</code>`);
                    }
                }
            }
            break;
        }
        case 'insertChecklist':
             document.execCommand('insertHTML', false, `
                <div class="checklist-item">
                    <input type="checkbox" contenteditable="false" />
                    <span contenteditable="true">&nbsp;</span>
                </div>
            `);
            break;
        default:
            document.execCommand(command, false, value);
            break;
    }

    // After command, update selection ref and UI
    if (editorRef.current) {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        selectionRangeRef.current = selection.getRangeAt(0).cloneRange();
      }
      
      const event = new Event('input', { bubbles: true, cancelable: true });
      editorRef.current.dispatchEvent(event);
      if (contextMenu) setContextMenu(null);
      setTimeout(updateActiveFormats, 50); // Defer format update to next tick
    }
  };

  const handleAiAction = async (action: AiAction, data?: string, fromSelection: boolean = false) => {
    // Handle toggling the Ask AI input from the bottom toolbar
    if (action === AiAction.ASK_AI && !data && !fromSelection) {
      setAskAiContextText(null); // Reset context for a general query
      setShowAskAiInput(!showAskAiInput);
      return;
    }

    // Handle initiating Ask AI from the selection toolbar
    if (action === AiAction.ASK_AI && !data && fromSelection) {
      setAskAiContextText(selectedText); // Set context to the selected text
      setShowAskAiInput(true);
      setContextMenu(null);
      return;
    }
    
    if (!activeNote || !editorRef.current) return;
    
    // For actions other than Ask AI submission, or for Ask AI with a prompt
    const textToProcess = (action === AiAction.ASK_AI) 
      ? (askAiContextText ?? editorRef.current.innerText) // Use selection context if available
      : (fromSelection && selectedText ? selectedText : editorRef.current.innerText);
    
    if (!textToProcess.trim()) {
        setAiResult({
            title: 'Action Required',
            content: 'Please write something in your note before using AI features.'
        });
        return;
    }

    setIsAiLoading(true);
    setLoadingAction(action);
    setIsSelectionAction(fromSelection || !!askAiContextText); // It's a selection action if it came from the menu OR if context is set
    setContextMenu(null);
    
    let loadingLabel = 'AI is working...';

    switch (action) {
      case AiAction.SUMMARIZE: loadingLabel = 'Summarizing...'; break;
      case AiAction.IMPROVE: loadingLabel = 'Improving text...'; break;
      case AiAction.BRAINSTORM: loadingLabel = 'Brainstorming ideas...'; break;
      case AiAction.TRANSLATE: loadingLabel = `Translating...`; break;
      case AiAction.ASK_AI: loadingLabel = `Thinking...`; break;
    }

    setAiResult({
      title: loadingLabel,
      content: `<div class="flex items-center gap-2 text-slate-500 dark:text-slate-400"><div class="animate-spin rounded-full w-4 h-4 border-2 border-current border-t-transparent"></div><span>Please wait...</span></div>`
    });

    let newContent = '';
    let finalLabel = '';

    try {
      switch (action) {
        case AiAction.SUMMARIZE:
          finalLabel = "Summary"
          newContent = await summarizeText(textToProcess);
          break;
        case AiAction.IMPROVE:
          finalLabel = "Improved Text"
          newContent = await improveText(textToProcess);
          break;
        case AiAction.BRAINSTORM:
          finalLabel = "Brainstormed Ideas"
          newContent = await brainstormIdeas(textToProcess);
          break;
        case AiAction.TRANSLATE:
          if (data) {
             finalLabel = `Translation to ${data}`
             newContent = await translateText(textToProcess, data)
          };
          break;
        case AiAction.ASK_AI:
          if (data) {
            const context = askAiContextText ? `Based on the following selected text: "${textToProcess}"` : `Based on the content of the note`;
            finalLabel = `Answer for "${data}"`;
            newContent = await askAnything(`${context}`, data);
          }
          break;
      }

      if (newContent && !newContent.startsWith('Error:')) {
         const formattedAiResult = newContent.replace(/\n/g, '<br/>');
         setAiResult({ title: finalLabel, content: formattedAiResult });
      } else {
        const errorMessage = newContent || 'Sorry, the AI could not generate a response.';
        console.error("AI Action failed:", errorMessage);
        setAiResult({ title: `Error`, content: errorMessage });
      }
    } catch (error) {
      console.error(`Error during AI action '${action}':`, error);
       setAiResult({ title: `Error`, content: 'An unexpected error occurred. Please check your connection and try again.' });
    } finally {
      setIsAiLoading(false);
      setLoadingAction(null);
       if (action === AiAction.ASK_AI) {
        setShowAskAiInput(false);
        setAiQuestion('');
        setAskAiContextText(null);
      }
    }
  };
  
  const handleInsertAiResult = () => {
    if (!aiResult || !editorRef.current || !activeNote) return;

    const currentContent = editorRef.current.innerHTML;
    const separator = currentContent.trim() === '' ? '' : '<br><hr>';
    const updatedContent = `${currentContent}${separator}<p><b>${aiResult.title}:</b><br>${aiResult.content}</p>`;
    
    editorRef.current.innerHTML = updatedContent;
    
    const event = new Event('input', { bubbles: true, cancelable: true });
    editorRef.current.dispatchEvent(event);
    
    setIsSelectionAction(false);
    setAiResult(null);
  };
  
  const handleReplaceAiResult = () => {
    if (!aiResult || !editorRef.current || !selectionRef.current) return;
    
    const selection = window.getSelection();
    if (selection) {
        selection.removeAllRanges();
        selection.addRange(selectionRef.current);
        editorRef.current.focus();
    }
    
    document.execCommand('insertHTML', false, aiResult.content);

    // Clean up
    setAiResult(null);
    selectionRef.current = null;
    setIsSelectionAction(false);
    setContextMenu(null);

    const event = new Event('input', { bubbles: true, cancelable: true });
    editorRef.current?.dispatchEvent(event);
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      setSelectionToolbar(null); // Hide selection toolbar when context menu opens
      const selection = window.getSelection();
      if (selection) {
          selectionRef.current = selection.rangeCount > 0 ? selection.getRangeAt(0).cloneRange() : null;
          setSelectedText(selection.toString());
      } else {
        selectionRef.current = null;
        setSelectedText('');
      }
      setContextMenu({ x: e.clientX, y: e.clientY, show: true });
  };
  
  const handleExport = (format: 'txt' | 'md' | 'html') => {
    if (!activeNote || !editorRef.current) return;
    const noteTitle = activeNote.title || 'Untitled Note';
    const filename = `${noteTitle.toLowerCase().replace(/[^a-z0-9]/g, '-')}.${format}`;
    const htmlContent = editorRef.current.innerHTML;
    let fileContent = '';
    let mimeType = '';

    switch (format) {
        case 'txt':
            fileContent = htmlToText(htmlContent);
            mimeType = 'text/plain';
            break;
        case 'md':
            fileContent = htmlToMarkdown(htmlContent);
            mimeType = 'text/markdown';
            break;
        case 'html':
            fileContent = `<!DOCTYPE html>\n<html>\n<head>\n<title>${noteTitle}</title>\n</head>\n<body>\n${htmlContent}\n</body>\n</html>`;
            mimeType = 'text/html';
            break;
    }
    
    downloadFile(fileContent, filename, mimeType);
    setIsExportMenuOpen(false);
  };
  
  if (!activeNote) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center text-slate-500 bg-white dark:bg-slate-900 h-full p-8 w-full">
        <Icon name="FileText" className="w-24 h-24 text-slate-300 dark:text-slate-700" />
        <h2 className="text-xl font-semibold mt-4 text-slate-600 dark:text-slate-400">Select a note</h2>
        <p className="text-slate-500">Choose a note from the list to start editing.</p>
      </div>
    );
  }
  
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <main className="flex-grow flex flex-col bg-white dark:bg-slate-900 h-full w-full overflow-hidden" onClick={() => setContextMenu(null)}>
      <header className="p-4 border-b border-gray-200 dark:border-slate-700 space-y-3 shrink-0">
        <div className="flex items-center gap-2 sm:gap-4">
           <button 
                onClick={onToggleSidebar}
                className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                aria-label="Toggle sidebar"
            >
                <Icon name="PanelLeft" className="w-6 h-6" />
            </button>
           <button
                onClick={onGoToDashboard}
                title="Back to Dashboard"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex-shrink-0"
                aria-label="Back to dashboard"
            >
                <Icon name="ArrowLeft" className="w-5 h-5" />
                <span className="hidden md:inline font-medium text-sm">Dashboard</span>
            </button>
          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            placeholder="Note Title"
            className="w-full bg-transparent text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
          />
          <div className="flex items-center gap-2 flex-shrink-0 ml-auto">
            <div className="text-sm text-slate-500 dark:text-slate-500 whitespace-nowrap italic w-32 text-right transition-opacity duration-300">
                {saveStatus !== 'idle' && saveStatus}
            </div>
             <button
                onClick={() => setIsShortcutsModalOpen(true)}
                title="Keyboard Shortcuts (Ctrl+/)"
                className="hidden md:block p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                aria-label="Show keyboard shortcuts"
            >
                <Icon name="Keyboard" className="w-5 h-5" />
            </button>
            <div className="relative" ref={exportMenuRef}>
                <button
                    onClick={() => setIsExportMenuOpen(prev => !prev)}
                    title="Export Note"
                    className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                    aria-label="Export note"
                >
                    <Icon name="Download" className="w-5 h-5" />
                </button>
                {isExportMenuOpen && (
                    <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl z-20">
                        <button onClick={() => handleExport('txt')} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-indigo-100 dark:hover:bg-indigo-500/50 rounded-t-lg">
                            as Text (.txt)
                        </button>
                        <button onClick={() => handleExport('md')} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-indigo-100 dark:hover:bg-indigo-500/50">
                            as Markdown (.md)
                        </button>
                        <button onClick={() => handleExport('html')} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-indigo-100 dark:hover:bg-indigo-500/50 rounded-b-lg">
                            as HTML (.html)
                        </button>
                    </div>
                )}
            </div>
          </div>
        </div>
        <TagInput tags={tags} onTagsChange={handleTagsChange} />
      </header>
      <FormattingToolbar
        onFormat={handleFormat}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={canUndo}
        canRedo={canRedo}
        activeFormats={activeFormats}
      />
      <div className="flex-grow relative overflow-y-auto" ref={editorContainerRef}>
        {selectionToolbar?.show && selectionToolbar.rect && (
            <SelectionToolbar
                selectionRect={selectionToolbar.rect}
                containerRef={editorContainerRef}
                activeFormats={activeFormats}
                onFormat={handleFormat}
            />
        )}
        {contextMenu?.show && (
            <ContextMenu
                x={contextMenu.x}
                y={contextMenu.y}
                onAiAction={(action, data) => handleAiAction(action, data, true)}
                onFormat={handleFormat}
                onClose={() => setContextMenu(null)}
            />
        )}
        <div
          ref={editorRef}
          contentEditable={true}
          onInput={handleContentChange}
          onContextMenu={handleContextMenu}
          className="w-full h-full p-4 sm:p-6 bg-transparent text-slate-800 dark:text-slate-300 focus:outline-none editor-content"
          spellCheck="false"
          data-placeholder="Start writing..."
        />
      </div>
      {aiResult && (
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 shrink-0">
          <div className="flex justify-between items-center mb-2 gap-4">
            <h3 className={`text-md font-bold truncate ${aiResult.title === 'Action Required' ? 'text-slate-700 dark:text-slate-300' : 'text-indigo-600 dark:text-indigo-400'}`}>{aiResult.title}</h3>
            {!isAiLoading && (
               <div className="flex items-center gap-2 flex-shrink-0">
                {aiResult.title === 'Action Required' ? (
                   <button
                     onClick={() => setAiResult(null)}
                     className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 transition-colors"
                   >
                     <Icon name="X" className="w-4 h-4" />
                     <span>Close</span>
                   </button>
                ) : (
                  <>
                    {isSelectionAction && (
                       <button
                           onClick={handleReplaceAiResult}
                           className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
                       >
                           <Icon name="Replace" className="w-4 h-4" />
                           <span>Replace Selection</span>
                       </button>
                    )}
                   <button
                     onClick={handleInsertAiResult}
                     className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
                   >
                     <Icon name="Check" className="w-4 h-4" />
                     <span>Insert</span>
                   </button>
                   <button
                     onClick={() => setAiResult(null)}
                     title="Discard"
                     className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 transition-colors"
                   >
                     <Icon name="X" className="w-4 h-4" />
                     <span>Discard</span>
                   </button>
                  </>
                )}
              </div>
            )}
          </div>
          <div className="max-h-48 overflow-y-auto bg-white dark:bg-slate-900 p-3 rounded-md border dark:border-slate-300 dark:border-slate-700 text-sm editor-content">
            <div dangerouslySetInnerHTML={{ __html: aiResult.content }} />
          </div>
        </div>
      )}
      <AiActionsToolbar 
        onAction={(action, data) => handleAiAction(action, data, false)} 
        isLoading={isAiLoading} 
        loadingAction={loadingAction}
        isAskAiVisible={showAskAiInput}
        aiQuestion={aiQuestion}
        setAiQuestion={setAiQuestion}
      />
      <ShortcutsHelp 
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
      />
    </main>
  );
};

export default NoteEditor;