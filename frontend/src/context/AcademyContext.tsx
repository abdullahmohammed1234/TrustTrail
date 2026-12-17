import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { AcademyCategory } from "../lib/academy/challenges";
import { ACADEMY_CHALLENGES } from "../lib/academy/challenges";

export interface ChallengeAttempt {
  challengeId: string;
  selectedIds: string[];
  correctCount: number;
  relevantCount: number;
  completedAt: number;
}

interface AcademyContextValue {
  attempts: ChallengeAttempt[];
  topicsExplored: AcademyCategory[];
  completedCount: number;
  totalChallenges: number;
  correctIndicators: number;
  relevantIndicators: number;
  recordAttempt: (attempt: Omit<ChallengeAttempt, "completedAt">) => void;
  exploreTopic: (topic: AcademyCategory) => void;
  isCompleted: (challengeId: string) => boolean;
  getAttempt: (challengeId: string) => ChallengeAttempt | undefined;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

export function AcademyProvider({ children }: { children: ReactNode }) {
  const [attempts, setAttempts] = useState<ChallengeAttempt[]>([]);
  const [topicsExplored, setTopicsExplored] = useState<AcademyCategory[]>([]);

  const recordAttempt = useCallback((attempt: Omit<ChallengeAttempt, "completedAt">) => {
    setAttempts((prev) => {
      const next: ChallengeAttempt = { ...attempt, completedAt: Date.now() };
      const without = prev.filter((a) => a.challengeId !== attempt.challengeId);
      return [...without, next];
    });
  }, []);

  const exploreTopic = useCallback((topic: AcademyCategory) => {
    setTopicsExplored((prev) => (prev.includes(topic) ? prev : [...prev, topic]));
  }, []);

  const isCompleted = useCallback(
    (challengeId: string) => attempts.some((a) => a.challengeId === challengeId),
    [attempts],
  );

  const getAttempt = useCallback(
    (challengeId: string) => attempts.find((a) => a.challengeId === challengeId),
    [attempts],
  );

  const correctIndicators = attempts.reduce((sum, a) => sum + a.correctCount, 0);
  const relevantIndicators = attempts.reduce((sum, a) => sum + a.relevantCount, 0);

  const value = useMemo(
    () => ({
      attempts,
      topicsExplored,
      completedCount: attempts.length,
      totalChallenges: ACADEMY_CHALLENGES.length,
      correctIndicators,
      relevantIndicators,
      recordAttempt,
      exploreTopic,
      isCompleted,
      getAttempt,
    }),
    [
      attempts,
      topicsExplored,
      correctIndicators,
      relevantIndicators,
      recordAttempt,
      exploreTopic,
      isCompleted,
      getAttempt,
    ],
  );

  return <AcademyContext.Provider value={value}>{children}</AcademyContext.Provider>;
}

export function useAcademy(): AcademyContextValue {
  const ctx = useContext(AcademyContext);
  if (!ctx) {
    throw new Error("useAcademy must be used within AcademyProvider");
  }
  return ctx;
}
