import { useState, useEffect, useCallback } from "react";
import confetti from "canvas-confetti";

export type GameState = {
  xp: number;
  level: number;
  streak: number;
  lastVisit: string;
  badges: string[];
  completedChallenges: string[];
  chosenPath: "analyst" | "engineer" | null;
};

const STORAGE_KEY = "datapath-xp";

const initialState: GameState = {
  xp: 0,
  level: 1,
  streak: 0,
  lastVisit: "",
  badges: [],
  completedChallenges: [],
  chosenPath: null,
};

export function useGameState() {
  const [gameState, setGameState] = useState<GameState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return { ...initialState, ...parsed };
      }
    } catch (e) {
      console.error("Failed to parse gamestate", e);
    }
    return initialState;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
  }, [gameState]);

  // Check daily streak
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    if (gameState.lastVisit !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
      
      setGameState((prev) => {
        let newStreak = prev.streak;
        if (prev.lastVisit === yesterday) {
          newStreak += 1;
        } else if (prev.lastVisit !== today) {
          newStreak = 1; // reset streak if missed a day
        }

        // Daily visit XP
        const newXp = prev.lastVisit !== today ? prev.xp + 5 : prev.xp;
        const newLevel = Math.floor(newXp / 100) + 1;

        if (newLevel > prev.level) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#b23bf2', '#00e5ff', '#00ff88']
          });
        }

        return {
          ...prev,
          lastVisit: today,
          streak: newStreak,
          xp: newXp,
          level: newLevel,
        };
      });
    }
  }, []);

  const addXp = useCallback((amount: number) => {
    setGameState((prev) => {
      const newXp = prev.xp + amount;
      const newLevel = Math.floor(newXp / 100) + 1;
      
      if (newLevel > prev.level) {
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#b23bf2', '#00e5ff', '#00ff88']
        });
      }

      return {
        ...prev,
        xp: newXp,
        level: newLevel,
      };
    });
  }, []);

  const addBadge = useCallback((badgeId: string) => {
    setGameState((prev) => {
      if (prev.badges.includes(badgeId)) return prev;
      
      confetti({
        particleCount: 100,
        spread: 60,
        origin: { y: 0.5 },
        colors: ['#ffd700', '#ffaa00', '#ff8800']
      });

      return {
        ...prev,
        badges: [...prev.badges, badgeId],
      };
    });
  }, []);

  const completeChallenge = useCallback((challengeId: string, xpReward: number, badgeId?: string) => {
    setGameState((prev) => {
      if (prev.completedChallenges.includes(challengeId)) return prev;

      const newState = {
        ...prev,
        completedChallenges: [...prev.completedChallenges, challengeId],
      };

      return newState;
    });

    addXp(xpReward);
    if (badgeId) {
      setTimeout(() => addBadge(badgeId), 500); // Stagger badge confetti
    }
  }, [addXp, addBadge]);

  const setPath = useCallback((path: "analyst" | "engineer") => {
    setGameState((prev) => ({ ...prev, chosenPath: path }));
  }, []);

  return {
    gameState,
    addXp,
    addBadge,
    completeChallenge,
    setPath,
  };
}