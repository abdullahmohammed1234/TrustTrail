import type { Finding, FindingCategory, InvestigationResponse } from "../../api/types";
import type { AcademyChallenge, ChallengeIndicator } from "./challenges";

export type LearnerSignalStatus = "correct" | "missed" | "distractor";

export interface LearnerSignalRow {
  indicator: ChallengeIndicator;
  status: LearnerSignalStatus;
  /** Engine categories that *may* relate pedagogically — never proof of a match. */
  relatedCategories: FindingCategory[];
  /** True only when engine returned ≥1 finding in a related category (overlap, not validation). */
  overlapsEngine: boolean;
}

export interface EngineSignalRow {
  finding: Finding;
  /** Pedagogical indicators that share a related category — informational only. */
  relatedIndicatorLabels: string[];
}

export interface SignalComparisonResult {
  learnerRows: LearnerSignalRow[];
  engineRows: EngineSignalRow[];
  summary: {
    correct: number;
    missed: number;
    distractors: number;
    engineFindings: number;
    overlapCount: number;
  };
  learningBlurb: string;
}

/** Optional educational mapping from indicator id → engine categories (not an answer key for the API). */
const INDICATOR_CATEGORY_HINTS: Record<string, FindingCategory[]> = {
  "urgency-deadline": ["urgency"],
  "credential-ask": ["credential_harvest"],
  shortener: ["suspicious_link"],
  guaranteed: ["too_good_to_be_true"],
  "gift-cards": ["payment_pressure"],
  "expire-pressure": ["urgency", "too_good_to_be_true"],
  "bank-early": ["sensitive_data_request"],
  "slots-closing": ["urgency"],
  "student-id": ["sensitive_data_request"],
  "skip-checkout": ["payment_pressure", "other"],
  "gift-codes": ["payment_pressure"],
  "finish-today": ["urgency"],
};

export function relatedCategoriesFor(indicatorId: string): FindingCategory[] {
  return INDICATOR_CATEGORY_HINTS[indicatorId] ?? [];
}

export function buildSignalComparison(
  challenge: AcademyChallenge,
  selectedIds: string[],
  report: InvestigationResponse | null,
): SignalComparisonResult {
  const selected = new Set(selectedIds);
  const engineCategories = new Set((report?.findings ?? []).map((f) => f.category));

  const learnerRows: LearnerSignalRow[] = challenge.indicators.map((indicator) => {
    const chosen = selected.has(indicator.id);
    let status: LearnerSignalStatus;
    if (indicator.suspicious && chosen) status = "correct";
    else if (indicator.suspicious && !chosen) status = "missed";
    else status = "distractor";

    // Distractors that were not selected are omitted from the comparison list.
    const relatedCategories = relatedCategoriesFor(indicator.id);
    const overlapsEngine =
      status !== "distractor" &&
      relatedCategories.some((c) => engineCategories.has(c));

    return { indicator, status, relatedCategories, overlapsEngine };
  }).filter((row) => {
    if (row.status === "distractor") return selected.has(row.indicator.id);
    return true; // always show correct + missed pedagogical signals
  });

  const engineRows: EngineSignalRow[] = (report?.findings ?? []).map((finding) => {
    const relatedIndicatorLabels = challenge.indicators
      .filter((ind) => relatedCategoriesFor(ind.id).includes(finding.category))
      .map((ind) => ind.label);
    return { finding, relatedIndicatorLabels };
  });

  const correct = learnerRows.filter((r) => r.status === "correct").length;
  const missed = learnerRows.filter((r) => r.status === "missed").length;
  const distractors = learnerRows.filter((r) => r.status === "distractor").length;
  const overlapCount = learnerRows.filter((r) => r.overlapsEngine && r.status === "correct").length;

  const learningBlurb =
    report == null
      ? "Educational feedback is available. Engine comparison appears when the investigation API responds."
      : overlapCount > 0
        ? `You and the engine both surfaced cues in ${overlapCount} related categor${overlapCount === 1 ? "y" : "ies"}. Overlap is informational — the answer key does not validate the detector, and the detector does not grade your quiz.`
        : "Your pedagogical selections and the engine findings may emphasize different cues. That difference is expected: teaching indicators and heuristic rules are related but not interchangeable.";

  return {
    learnerRows,
    engineRows,
    summary: {
      correct,
      missed,
      distractors,
      engineFindings: engineRows.length,
      overlapCount,
    },
    learningBlurb,
  };
}
