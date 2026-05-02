if (import.meta.hot) { import.meta.hot.decline(); }

import { useState, useEffect, useCallback, useRef } from "react";
import confetti from "canvas-confetti";

export type GameState = {
  xp: number;
  level: number;
  streak: number;
  lastVisit: string;
  badges: string[];
  completedChallenges: string[];
  completedLessons: string[];
  chosenPath: "analyst" | "engineer" | null;
};

const STORAGE_KEY = "datapath-xp";
const SESSION_KEY = "datapath-session-id";

// ── Anonymous session ID (survives page reloads, unique per browser) ──
function getSessionId(): string {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

const initialState: GameState = {
  xp: 0,
  level: 1,
  streak: 0,
  lastVisit: "",
  badges: [],
  completedChallenges: [],
  completedLessons: [],
  chosenPath: null,
};

function calcLevel(xp: number) { return Math.floor(xp / 100) + 1; }

// ── API helpers ───────────────────────────────────────────────────────
const BASE = "/api/datapath";

async function fetchProgress(sessionId: string): Promise<GameState | null> {
  try {
    const res = await fetch(`${BASE}/progress?sessionId=${encodeURIComponent(sessionId)}`);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.found) return null;
    return {
      xp: data.xp ?? 0,
      level: data.level ?? 1,
      streak: data.streak ?? 0,
      lastVisit: data.lastVisit ?? "",
      badges: data.badges ?? [],
      completedChallenges: data.completedChallenges ?? [],
      completedLessons: data.completedLessons ?? [],
      chosenPath: data.chosenPath ?? null,
    };
  } catch {
    return null;
  }
}

async function saveProgress(sessionId: string, state: GameState): Promise<void> {
  try {
    await fetch(`${BASE}/progress`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, ...state }),
    });
  } catch {
    // Fallback to localStorage only
  }
}

// ── Hook ──────────────────────────────────────────────────────────────
export function useGameState() {
  const sessionId = getSessionId();
  const [gameState, setGameState] = useState<GameState>(() => {
    // Start from localStorage immediately (no flash)
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return { ...initialState, ...JSON.parse(stored) };
    } catch { /* ignore */ }
    return initialState;
  });
  const [synced, setSynced] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── On mount: load from DB, override localStorage if DB is newer ──
  useEffect(() => {
    fetchProgress(sessionId).then((remote) => {
      if (remote) {
        // Merge: take whichever has more XP (prevents rollback if offline edits happened)
        setGameState((local) => {
          const merged = remote.xp >= local.xp ? remote : local;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          return merged;
        });
      }
      setSynced(true);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Persist to localStorage immediately, debounce DB saves ───────
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    if (!synced) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveProgress(sessionId, gameState);
    }, 1500);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, [gameState, sessionId, synced]);

  // ── Daily streak / visit XP ───────────────────────────────────────
  useEffect(() => {
    if (!synced) return;
    const today = new Date().toISOString().split("T")[0];
    if (gameState.lastVisit === today) return;

    setGameState((prev) => {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
      const newStreak = prev.lastVisit === yesterday ? prev.streak + 1 : 1;
      const newXp = prev.xp + 5;
      const newLevel = calcLevel(newXp);

      if (newLevel > prev.level) {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ["#b23bf2", "#00e5ff", "#00ff88"] });
      }
      return { ...prev, lastVisit: today, streak: newStreak, xp: newXp, level: newLevel };
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [synced]);

  // ── Actions ───────────────────────────────────────────────────────
  const addXp = useCallback((amount: number) => {
    setGameState((prev) => {
      const newXp = prev.xp + amount;
      const newLevel = calcLevel(newXp);
      if (newLevel > prev.level) {
        confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ["#b23bf2", "#00e5ff", "#00ff88"] });
      }
      return { ...prev, xp: newXp, level: newLevel };
    });
  }, []);

  const addBadge = useCallback((badgeId: string) => {
    setGameState((prev) => {
      if (prev.badges.includes(badgeId)) return prev;
      confetti({ particleCount: 100, spread: 60, origin: { y: 0.5 }, colors: ["#ffd700", "#ffaa00", "#ff8800"] });
      return { ...prev, badges: [...prev.badges, badgeId] };
    });
  }, []);

  const completeLesson = useCallback((lessonId: string, xpReward = 20) => {
    setGameState((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      const newXp = prev.xp + xpReward;
      const newLevel = calcLevel(newXp);
      if (newLevel > prev.level) {
        confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ["#b23bf2", "#00e5ff", "#00ff88"] });
      }
      return { ...prev, completedLessons: [...prev.completedLessons, lessonId], xp: newXp, level: newLevel };
    });
  }, []);

  const completeChallenge = useCallback((challengeId: string, xpReward: number, badgeId?: string) => {
    setGameState((prev) => {
      if (prev.completedChallenges.includes(challengeId)) return prev;
      return { ...prev, completedChallenges: [...prev.completedChallenges, challengeId] };
    });
    addXp(xpReward);
    if (badgeId) setTimeout(() => addBadge(badgeId), 500);
  }, [addXp, addBadge]);

  const setPath = useCallback((path: "analyst" | "engineer") => {
    setGameState((prev) => ({ ...prev, chosenPath: path }));
  }, []);

  return {
    gameState,
    synced,
    addXp,
    addBadge,
    completeLesson,
    completeChallenge,
    setPath,
  };
}
