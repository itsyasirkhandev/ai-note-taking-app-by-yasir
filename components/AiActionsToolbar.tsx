import React, { useState } from 'react';
import { AiAction } from '../types';
import { TRANSLATION_LANGUAGES } from '../constants';
import Icon from './Icon';
import Spinner from './Spinner';

interface AiActionsToolbarProps {
  onAction: (action: AiAction, data?: string) => void;
  isLoading: boolean;
  loadingAction: AiAction | null;
  isAskAiVisible: boolean;
  aiQuestion: string;
  setAiQuestion: (question: string) => void;
}

const AiActionsToolbar: React.FC<AiActionsToolbarProps> = ({ 
    onAction, 
    isLoading, 
    loadingAction,
    isAskAiVisible,
    aiQuestion,
    setAiQuestion
}) => {
  const [showTranslateOptions, setShowTranslateOptions] = useState(false);
  
  const handleLanguageSelect = (langCode: string) => {
    onAction(AiAction.TRANSLATE, langCode);
    setShowTranslateOptions(false);
  };
  
  const handleAskAiSubmit = () => {
    if (aiQuestion.trim()) {
        onAction(AiAction.ASK_AI, aiQuestion);
    }
  };

  const actionButtons = [
    { action: AiAction.SUMMARIZE, label: "Summarize", icon: "AlignJustify" },
    { action: AiAction.IMPROVE, label: "Improve Writing", icon: "FilePenLine" },
    { action: AiAction.BRAINSTORM, label: "Brainstorm Ideas", icon: "Lightbulb" },
  ];

  return (
    <div className="border-t border-slate-200 dark:border-slate-700 shrink-0 sticky bottom-0 z-10">
      <div className="flex items-center gap-2 p-2 sm:p-3 bg-slate-100/80 dark:bg-slate-800/80 backdrop-blur-sm flex-wrap">
        {actionButtons.map(({ action, label, icon }) => {
          const isThisActionLoading = isLoading && loadingAction === action;
          return (
            <button
              key={action}
              onClick={() => onAction(action)}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 px-2 sm:px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 transition-colors border border-slate-300 dark:border-slate-600"
              title={label}
            >
              {isThisActionLoading ? <Spinner size="sm" /> : <Icon name={icon as any} className="w-4 h-4" />}
              <span className="hidden sm:inline">{label}</span>
            </button>
          )
        })}

        <div className="relative">
          <button
            onClick={() => setShowTranslateOptions(!showTranslateOptions)}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 px-2 sm:px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 transition-colors border border-slate-300 dark:border-slate-600"
            title="Translate"
          >
            {isLoading && loadingAction === AiAction.TRANSLATE ? <Spinner size="sm" /> : <Icon name="Languages" className="w-4 h-4" />}
            <span className="hidden sm:inline">Translate</span>
          </button>
          {showTranslateOptions && (
            <div className="absolute bottom-full mb-2 w-40 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-lg z-10">
              {TRANSLATION_LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageSelect(lang.code)}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-indigo-100 dark:hover:bg-indigo-500/50"
                >
                  {lang.name}
                </button>
              ))}
            </div>
          )}
        </div>
        
        <div className="relative">
          <button
            onClick={() => onAction(AiAction.ASK_AI)}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 px-2 sm:px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 transition-colors border border-slate-300 dark:border-slate-600"
            title="Ask AI"
          >
            {isLoading && loadingAction === AiAction.ASK_AI ? <Spinner size="sm" /> : <Icon name="Sparkles" className="w-4 h-4" />}
            <span className="hidden sm:inline">Ask AI</span>
          </button>
        </div>
      </div>
       {isAskAiVisible && (
        <div className="p-2 sm:p-3 bg-slate-100 dark:bg-slate-800 flex gap-2">
            <input 
                type="text"
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAskAiSubmit()}
                placeholder="Ask AI anything about the note (or selection)..."
                className="w-full bg-white dark:bg-slate-700 rounded-lg px-3 py-2 text-sm placeholder-slate-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-slate-300 dark:border-slate-600"
                autoFocus
            />
            <button
                onClick={handleAskAiSubmit}
                disabled={isLoading || !aiQuestion.trim()}
                className="px-3 sm:px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors"
            >
                Submit
            </button>
        </div>
      )}
    </div>
  );
};

export default AiActionsToolbar;