export interface Spell {
  id: string;
  label: string;
  prompt: string;
  colorClass: string; // Tailwind gradient classes
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isError?: boolean;
}

export interface ToolConfig {
  googleSearch: boolean;
  codeExecution: boolean;
}

export interface AppState {
  messages: ChatMessage[];
  spells: Spell[];
  totalTokensUsed: number;
  isLoading: boolean;
  tools: ToolConfig;
}

// 2 Million Token Context Window (Gemini 1.5 Pro/Flash standard)
export const MAX_CONTEXT_TOKENS = 2000000;

export const DEFAULT_SPELLS: Spell[] = [
  { id: '1', label: 'Summarize', prompt: 'Summarize the text above in a concise bulleted list.', colorClass: 'bg-gradient-to-br from-blue-400 to-blue-700' },
  { id: '2', label: 'Creative', prompt: 'Rewrite the previous response in a highly creative and flowery style.', colorClass: 'bg-gradient-to-br from-purple-400 to-purple-700' },
  { id: '3', label: 'Code', prompt: 'Convert the logic discussed into clean TypeScript code.', colorClass: 'bg-gradient-to-br from-emerald-400 to-emerald-700' },
  { id: '4', label: 'Debug', prompt: 'Analyze the provided code for bugs and potential edge cases.', colorClass: 'bg-gradient-to-br from-red-400 to-red-700' },
];

export const SPHERE_COLORS = [
  { label: 'Frost', class: 'bg-gradient-to-br from-cyan-300 to-blue-600' },
  { label: 'Fire', class: 'bg-gradient-to-br from-orange-300 to-red-600' },
  { label: 'Nature', class: 'bg-gradient-to-br from-lime-300 to-green-600' },
  { label: 'Arcane', class: 'bg-gradient-to-br from-fuchsia-300 to-purple-800' },
  { label: 'Shadow', class: 'bg-gradient-to-br from-gray-400 to-slate-800' },
  { label: 'Holy', class: 'bg-gradient-to-br from-yellow-200 to-amber-500' },
];