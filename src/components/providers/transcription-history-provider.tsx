import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

export type TranscriptionHistoryItem = {
  id: string;
  text: string;
  createdAt: number;
  model: string;
};

interface TranscriptionHistoryContextState {
  history: TranscriptionHistoryItem[];
  addToHistory: (text: string, model: string) => TranscriptionHistoryItem;
  removeFromHistory: (id: string) => void;
  clearHistory: () => void;
  updateHistoryItem: (id: string, text: string) => void;
}

const STORAGE_KEY = 'murmur-transcription-history';

function loadHistory(): TranscriptionHistoryItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load history from localStorage:', error);
  }
  return [];
}

function saveHistory(history: TranscriptionHistoryItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Failed to save history to localStorage:', error);
  }
}

const TranscriptionHistoryContext = createContext<
  TranscriptionHistoryContextState | undefined
>(undefined);

interface TranscriptionHistoryProviderProps {
  children: React.ReactNode;
}

export function TranscriptionHistoryProvider({
  children,
}: TranscriptionHistoryProviderProps) {
  const [history, setHistory] =
    useState<TranscriptionHistoryItem[]>(loadHistory);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  const addToHistory = useCallback(
    (text: string, model: string): TranscriptionHistoryItem => {
      const item: TranscriptionHistoryItem = {
        id: crypto.randomUUID(),
        text,
        createdAt: Date.now(),
        model,
      };
      setHistory((prev) => [item, ...prev]);
      return item;
    },
    []
  );

  const removeFromHistory = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const updateHistoryItem = useCallback((id: string, text: string) => {
    setHistory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, text } : item))
    );
  }, []);

  const value: TranscriptionHistoryContextState = {
    history,
    addToHistory,
    removeFromHistory,
    clearHistory,
    updateHistoryItem,
  };

  return (
    <TranscriptionHistoryContext.Provider value={value}>
      {children}
    </TranscriptionHistoryContext.Provider>
  );
}

export function useTranscriptionHistory() {
  const context = useContext(TranscriptionHistoryContext);
  if (context === undefined) {
    throw new Error(
      'useTranscriptionHistory must be used within a TranscriptionHistoryProvider'
    );
  }
  return context;
}
