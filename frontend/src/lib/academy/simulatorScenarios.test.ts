import { describe, expect, it } from "vitest";
import {
  SIMULATOR_SCENARIOS,
  getSimulatorScenario,
} from "./simulatorScenarios";

describe("SIMULATOR_SCENARIOS", () => {
  it("includes the five required student situations", () => {
    const ids = SIMULATOR_SCENARIOS.map((s) => s.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        "sim-scholarship-fee",
        "sim-internship-pay",
        "sim-account-suspend",
        "sim-marketplace",
        "sim-student-org",
      ]),
    );
    expect(SIMULATOR_SCENARIOS).toHaveLength(5);
  });

  it("never marks a choice as the only visible answer before selection (multi-choice stages)", () => {
    for (const scenario of SIMULATOR_SCENARIOS) {
      for (const stage of scenario.stages) {
        expect(stage.choices.length).toBeGreaterThanOrEqual(2);
        const safeties = new Set(stage.choices.map((c) => c.safety));
        expect(safeties.size).toBeGreaterThanOrEqual(1);
        for (const choice of stage.choices) {
          expect(choice.feedback.length).toBeGreaterThan(10);
          expect(choice.supportingEvidence.length).toBeGreaterThan(0);
          expect(choice.recommendedAction.length).toBeGreaterThan(5);
        }
      }
    }
  });

  it("uses multi-stage branching with resolvable nextStageIds", () => {
    for (const scenario of SIMULATOR_SCENARIOS) {
      expect(scenario.stages.length).toBeGreaterThanOrEqual(2);
      const stageIds = new Set(scenario.stages.map((s) => s.id));
      for (const stage of scenario.stages) {
        for (const choice of stage.choices) {
          if (choice.nextStageId !== null) {
            expect(stageIds.has(choice.nextStageId)).toBe(true);
          }
        }
      }
    }
  });

  it("resolves scenarios by id", () => {
    expect(getSimulatorScenario("sim-scholarship-fee")?.title).toMatch(/scholarship/i);
    expect(getSimulatorScenario("missing")).toBeUndefined();
  });
});
