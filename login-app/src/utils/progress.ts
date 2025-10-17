export const SUPPORTED_ALGOS: string[] = [
  'linear',
  'binary',
  'selection',
  'quick',
  'merge',
  'insertion',
  'bubble',
  'dfs',
  'bfs',
  'bellman',
  'floyd',
  'prim',
  'singly',
  'doubly',
  'circular',
];

const buildKey = (base: string, uid?: string | null) => (uid ? `${base}:${uid}` : base);

export const getCompleted = (uid?: string | null): string[] => {
  try {
    const raw = localStorage.getItem(buildKey('ag-completed', uid));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const isCompleted = (algoId: string, uid?: string | null): boolean => {
  const list = getCompleted(uid);
  return list.includes(algoId);
};

export const markComplete = (algoId: string, uid?: string | null): { percent: number; completed: string[] } => {
  const keyCompleted = buildKey('ag-completed', uid);
  const keyProgress = buildKey('ag-progress', uid);
  const current = getCompleted(uid);
  if (!current.includes(algoId)) {
    current.push(algoId);
    localStorage.setItem(keyCompleted, JSON.stringify(current));
  }
  const total = SUPPORTED_ALGOS.length;
  const percent = Math.max(1, Math.round((current.length / total) * 100));
  localStorage.setItem(keyProgress, String(percent));
  return { percent, completed: current };
};

export const getProgressPercent = (uid?: string | null): number => {
  const raw = localStorage.getItem(buildKey('ag-progress', uid));
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};


