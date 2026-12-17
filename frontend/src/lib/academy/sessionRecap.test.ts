import { describe, expect, it } from "vitest";
import { buildSessionRecap } from "./sessionRecap";

describe("buildSessionRecap", () => {
  it("summarizes attempts without claiming long-term outcomes", () => {
    const recap = buildSessionRecap([
      {
        challengeId: "acct-suspend",
        selectedIds: ["credential-ask", "polite-tone"],
        correctCount: 1,
        relevantCount: 3,
        completedAt: 1,
      },
    ]);
    expect(recap.challengesAttempted).toBe(1);
    expect(recap.correctSelections).toBe(1);
    expect(recap.missedIndicators).toBe(2);
    expect(recap.distractorsSelected).toBe(1);
    expect(recap.topicsNeedingReview).toContain("Account warnings");
    expect(recap.disclaimer.toLowerCase()).toMatch(/not proof of long-term/);
  });

  it("returns empty activity for no attempts", () => {
    const recap = buildSessionRecap([]);
    expect(recap.challengesAttempted).toBe(0);
    expect(recap.missedIndicators).toBe(0);
    expect(recap.topicsNeedingReview).toHaveLength(0);
  });
});
