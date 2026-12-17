import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { Channel, InvestigationMode, InvestigationResponse } from "../api/types";

export interface InvestigationInput {
  mode: InvestigationMode;
  message?: string;
  url?: string;
  channel?: Channel;
}

interface InvestigationContextValue {
  report: InvestigationResponse | null;
  analyzedMessage: string | null;
  lastInput: InvestigationInput | null;
  setInvestigationResult: (
    report: InvestigationResponse,
    input: InvestigationInput,
  ) => void;
  clearInvestigation: () => void;
}

const InvestigationContext = createContext<InvestigationContextValue | null>(null);

export function InvestigationProvider({ children }: { children: ReactNode }) {
  const [report, setReport] = useState<InvestigationResponse | null>(null);
  const [analyzedMessage, setAnalyzedMessage] = useState<string | null>(null);
  const [lastInput, setLastInput] = useState<InvestigationInput | null>(null);

  const setInvestigationResult = useCallback(
    (next: InvestigationResponse, input: InvestigationInput) => {
      setReport(next);
      setLastInput(input);
      setAnalyzedMessage(input.mode === "message" ? (input.message ?? null) : null);
    },
    [],
  );

  const clearInvestigation = useCallback(() => {
    setReport(null);
    setAnalyzedMessage(null);
    setLastInput(null);
  }, []);

  const value = useMemo(
    () => ({
      report,
      analyzedMessage,
      lastInput,
      setInvestigationResult,
      clearInvestigation,
    }),
    [report, analyzedMessage, lastInput, setInvestigationResult, clearInvestigation],
  );

  return (
    <InvestigationContext.Provider value={value}>{children}</InvestigationContext.Provider>
  );
}

export function useInvestigation(): InvestigationContextValue {
  const ctx = useContext(InvestigationContext);
  if (!ctx) {
    throw new Error("useInvestigation must be used within InvestigationProvider");
  }
  return ctx;
}
