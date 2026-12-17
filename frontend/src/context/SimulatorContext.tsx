import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { AcademyCategory } from "../lib/academy/challenges";
import {
  SIMULATOR_SCENARIOS,
  type DecisionSafety,
} from "../lib/academy/simulatorScenarios";

export interface SimulatorDecisionRecord {
  scenarioId: string;
  stageId: string;
  choiceId: string;
  safety: DecisionSafety;
  at: number;
}

export interface SimulatorScenarioProgress {
  scenarioId: string;
  category: AcademyCategory;
  decisions: SimulatorDecisionRecord[];
  safeCount: number;
  unsafeOrRiskyCount: number;
  completed: boolean;
  completedAt: number | null;
}

interface SimulatorContextValue {
  progress: SimulatorScenarioProgress[];
  scenariosAttempted: number;
  scenariosCompleted: number;
  totalScenarios: number;
  decisionsMade: number;
  safeDecisions: number;
  areasNeedingReview: AcademyCategory[];
  recordDecision: (input: {
    scenarioId: string;
    category: AcademyCategory;
    stageId: string;
    choiceId: string;
    safety: DecisionSafety;
    completesScenario: boolean;
  }) => void;
  getProgress: (scenarioId: string) => SimulatorScenarioProgress | undefined;
  resetSession: () => void;
}

const SimulatorContext = createContext<SimulatorContextValue | null>(null);

export function SimulatorProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<SimulatorScenarioProgress[]>([]);

  const recordDecision = useCallback(
    (input: {
      scenarioId: string;
      category: AcademyCategory;
      stageId: string;
      choiceId: string;
      safety: DecisionSafety;
      completesScenario: boolean;
    }) => {
      setProgress((prev) => {
        const existing = prev.find((p) => p.scenarioId === input.scenarioId);
        const decision: SimulatorDecisionRecord = {
          scenarioId: input.scenarioId,
          stageId: input.stageId,
          choiceId: input.choiceId,
          safety: input.safety,
          at: Date.now(),
        };

        if (!existing) {
          const created: SimulatorScenarioProgress = {
            scenarioId: input.scenarioId,
            category: input.category,
            decisions: [decision],
            safeCount: input.safety === "safe" ? 1 : 0,
            unsafeOrRiskyCount: input.safety === "safe" ? 0 : 1,
            completed: input.completesScenario,
            completedAt: input.completesScenario ? Date.now() : null,
          };
          return [...prev, created];
        }

        const decisions = [...existing.decisions, decision];
        return prev.map((p) =>
          p.scenarioId !== input.scenarioId
            ? p
            : {
                ...p,
                decisions,
                safeCount: p.safeCount + (input.safety === "safe" ? 1 : 0),
                unsafeOrRiskyCount:
                  p.unsafeOrRiskyCount + (input.safety === "safe" ? 0 : 1),
                completed: p.completed || input.completesScenario,
                completedAt:
                  input.completesScenario && !p.completed
                    ? Date.now()
                    : p.completedAt,
              },
        );
      });
    },
    [],
  );

  const getProgress = useCallback(
    (scenarioId: string) => progress.find((p) => p.scenarioId === scenarioId),
    [progress],
  );

  const resetSession = useCallback(() => setProgress([]), []);

  const value = useMemo(() => {
    const decisionsMade = progress.reduce((sum, p) => sum + p.decisions.length, 0);
    const safeDecisions = progress.reduce((sum, p) => sum + p.safeCount, 0);
    const areasNeedingReview = [
      ...new Set(
        progress
          .filter((p) => p.unsafeOrRiskyCount > 0)
          .map((p) => p.category),
      ),
    ];
    return {
      progress,
      scenariosAttempted: progress.length,
      scenariosCompleted: progress.filter((p) => p.completed).length,
      totalScenarios: SIMULATOR_SCENARIOS.length,
      decisionsMade,
      safeDecisions,
      areasNeedingReview,
      recordDecision,
      getProgress,
      resetSession,
    };
  }, [progress, recordDecision, getProgress, resetSession]);

  return (
    <SimulatorContext.Provider value={value}>{children}</SimulatorContext.Provider>
  );
}

export function useSimulator(): SimulatorContextValue {
  const ctx = useContext(SimulatorContext);
  if (!ctx) {
    throw new Error("useSimulator must be used within SimulatorProvider");
  }
  return ctx;
}
