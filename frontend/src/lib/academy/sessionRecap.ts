import { ACADEMY_CHALLENGES, getChallenge, suspiciousIndicatorIds } from "./challenges";
import type { ChallengeAttempt } from "../../context/AcademyContext";

export interface SessionRecap {
  challengesAttempted: number;
  totalChallenges: number;
  correctSelections: number;
  relevantIndicators: number;
  missedIndicators: number;
  distractorsSelected: number;
  topicsNeedingReview: string[];
  disclaimer: string;
}

/**
 * Session-only educational activity summary derived from in-memory attempts.
 * Not a claim of long-term learning improvement.
 */
export function buildSessionRecap(attempts: ChallengeAttempt[]): SessionRecap {
  let correctSelections = 0;
  let relevantIndicators = 0;
  let missedIndicators = 0;
  let distractorsSelected = 0;
  const topicsNeedingReview: string[] = [];

  for (const attempt of attempts) {
    const challenge = getChallenge(attempt.challengeId);
    if (!challenge) continue;

    const relevantIds = suspiciousIndicatorIds(challenge);
    const selected = new Set(attempt.selectedIds);
    correctSelections += attempt.correctCount;
    relevantIndicators += attempt.relevantCount;
    missedIndicators += relevantIds.filter((id) => !selected.has(id)).length;
    distractorsSelected += attempt.selectedIds.filter((id) => !relevantIds.includes(id)).length;

    if (attempt.correctCount < attempt.relevantCount) {
      topicsNeedingReview.push(challenge.categoryLabel);
    }
  }

  return {
    challengesAttempted: attempts.length,
    totalChallenges: ACADEMY_CHALLENGES.length,
    correctSelections,
    relevantIndicators,
    missedIndicators,
    distractorsSelected,
    topicsNeedingReview: [...new Set(topicsNeedingReview)],
    disclaimer:
      "Session-level learning activity only — resets on reload. Not proof of long-term skill improvement.",
  };
}
