export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export enum AiAction {
  SUMMARIZE = 'summarize',
  IMPROVE = 'improve',
  BRAINSTORM = 'brainstorm',
  TRANSLATE = 'translate',
  ASK_AI = 'ask_ai',
}

export type LayoutType = 'grid' | 'list';

export type SortOption = 'updatedAt' | 'createdAt' | 'title' | 'category';