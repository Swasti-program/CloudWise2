'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TRAFFIC_TEMPLATES, WorkloadInput } from './cloudwise/config';

export const DEFAULT_WORKLOAD: WorkloadInput = {
  numUsers: 500,
  storageGb: 100,
  transferGb: 200,
  osControl: false,
  campusOnly: false,
  traffic: [...TRAFFIC_TEMPLATES.collegeErp.traffic],
};

export type DraftScenario = {
  name: string;
  input: WorkloadInput;
};

export type SavedScenario = DraftScenario & {
  id: string;
  createdAt: string;
};

const DRAFT_KEY = 'cloudwise-draft';
const SAVED_KEY = 'cloudwise-scenarios';

const DEFAULT_DRAFT: DraftScenario = { name: 'My Workload', input: DEFAULT_WORKLOAD };

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

type CloudWiseContextValue = {
  draft: DraftScenario;
  setInput: (input: WorkloadInput) => void;
  setName: (name: string) => void;
  reset: () => void;
  scenarios: SavedScenario[];
  saveScenario: (name: string, input: WorkloadInput) => SavedScenario;
  deleteScenario: (id: string) => void;
  getScenario: (id: string) => SavedScenario | undefined;
  loaded: boolean;
};

const CloudWiseContext = createContext<CloudWiseContextValue | null>(null);

export function CloudWiseProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState<DraftScenario>(DEFAULT_DRAFT);
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const d = readJSON<DraftScenario>(DRAFT_KEY, DEFAULT_DRAFT);
    if (d && d.input && Array.isArray(d.input.traffic) && d.input.traffic.length === 24) setDraft(d);
    setScenarios(readJSON<SavedScenario[]>(SAVED_KEY, []));
    setLoaded(true);
  }, []);

  const persistDraft = useCallback((next: DraftScenario) => {
    setDraft(next);
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
  }, []);

  const setInput = useCallback((input: WorkloadInput) => {
    setDraft((prev) => {
      const next = { ...prev, input };
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const setName = useCallback((name: string) => {
    setDraft((prev) => {
      const next = { ...prev, name };
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const reset = useCallback(() => persistDraft(DEFAULT_DRAFT), [persistDraft]);

  const saveScenario = useCallback((name: string, input: WorkloadInput) => {
    const scenario: SavedScenario = {
      id: (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`),
      name: name.trim() || 'Untitled Scenario',
      input,
      createdAt: new Date().toISOString(),
    };
    setScenarios((prev) => {
      const next = [scenario, ...prev].slice(0, 50);
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      return next;
    });
    return scenario;
  }, []);

  const deleteScenario = useCallback((id: string) => {
    setScenarios((prev) => {
      const next = prev.filter((s) => s.id !== id);
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const getScenario = useCallback((id: string) => scenarios.find((s) => s.id === id), [scenarios]);

  return (
    <CloudWiseContext.Provider
      value={{ draft, setInput, setName, reset, scenarios, saveScenario, deleteScenario, getScenario, loaded }}
    >
      {children}
    </CloudWiseContext.Provider>
  );
}

export function useCloudWise(): CloudWiseContextValue {
  const ctx = useContext(CloudWiseContext);
  if (!ctx) throw new Error('useCloudWise must be used inside CloudWiseProvider');
  return ctx;
}
