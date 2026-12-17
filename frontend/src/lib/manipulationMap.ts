import type { FindingCategory } from "../api/types";
import type {
  EvidenceImpactTrailModel,
  ImpactTrailStep,
} from "./evidenceImpactTrail";

/**
 * Relationship view derived from the Evidence-to-Impact Trail.
 * Does not invent findings — only regroups trail steps for pedagogy.
 */

export interface ManipulationMapEvidenceNode {
  id: string;
  findingId: string;
  category: FindingCategory;
  label: string;
  quote: string | null;
  techniqueKey: string;
}

export interface ManipulationMapTechniqueCluster {
  key: string;
  technique: string;
  category: FindingCategory;
  evidenceIds: string[];
  consequenceIds: string[];
  actionIds: string[];
}

export interface ManipulationMapConsequenceNode {
  id: string;
  text: string;
  techniqueKey: string;
}

export interface ManipulationMapActionNode {
  id: string;
  text: string;
  techniqueKey: string;
}

export interface ManipulationMapEdge {
  id: string;
  from: string;
  to: string;
  kind: "evidence-to-technique" | "technique-to-consequence" | "technique-to-action";
}

export interface ManipulationMapModel {
  evidence: ManipulationMapEvidenceNode[];
  techniques: ManipulationMapTechniqueCluster[];
  consequences: ManipulationMapConsequenceNode[];
  actions: ManipulationMapActionNode[];
  edges: ManipulationMapEdge[];
  emptyReason: string | null;
  /** Plain-language summary for assistive tech / non-visual reading. */
  readableSummary: string;
}

function techniqueKeyFor(step: ImpactTrailStep): string {
  return `${step.category}::${step.possibleTechnique}`;
}

/**
 * Build a Manipulation Map from an existing Evidence-to-Impact trail model.
 * Multiple findings that share the same educational technique text collapse into one tactic cluster.
 */
export function buildManipulationMap(
  trail: EvidenceImpactTrailModel,
): ManipulationMapModel {
  if (trail.emptyReason || trail.steps.length === 0) {
    return {
      evidence: [],
      techniques: [],
      consequences: [],
      actions: [],
      edges: [],
      emptyReason:
        trail.emptyReason ??
        "No Evidence-to-Impact steps are available to build a Manipulation Map.",
      readableSummary:
        trail.emptyReason ??
        "No map is available because no impact trail steps were produced.",
    };
  }

  const evidence: ManipulationMapEvidenceNode[] = [];
  const techniques = new Map<string, ManipulationMapTechniqueCluster>();
  const consequences: ManipulationMapConsequenceNode[] = [];
  const actions: ManipulationMapActionNode[] = [];
  const edges: ManipulationMapEdge[] = [];

  for (const step of trail.steps) {
    const tKey = techniqueKeyFor(step);
    const evidenceId = `ev.${step.findingId}`;
    evidence.push({
      id: evidenceId,
      findingId: step.findingId,
      category: step.category,
      label: step.observedSignal,
      quote: step.evidenceQuote,
      techniqueKey: tKey,
    });

    let cluster = techniques.get(tKey);
    if (!cluster) {
      cluster = {
        key: tKey,
        technique: step.possibleTechnique,
        category: step.category,
        evidenceIds: [],
        consequenceIds: [],
        actionIds: [],
      };
      techniques.set(tKey, cluster);
    }
    cluster.evidenceIds.push(evidenceId);

    edges.push({
      id: `edge.ev-tech.${step.findingId}`,
      from: evidenceId,
      to: `tech.${tKey}`,
      kind: "evidence-to-technique",
    });

    const consequenceId = `conseq.${step.findingId}`;
    consequences.push({
      id: consequenceId,
      text: step.possibleStudentImpact,
      techniqueKey: tKey,
    });
    cluster.consequenceIds.push(consequenceId);
    edges.push({
      id: `edge.tech-conseq.${step.findingId}`,
      from: `tech.${tKey}`,
      to: consequenceId,
      kind: "technique-to-consequence",
    });

    const actionId = `act.${step.findingId}`;
    actions.push({
      id: actionId,
      text: step.safeResponse,
      techniqueKey: tKey,
    });
    cluster.actionIds.push(actionId);
    edges.push({
      id: `edge.tech-act.${step.findingId}`,
      from: `tech.${tKey}`,
      to: actionId,
      kind: "technique-to-action",
    });
  }

  const techniqueList = [...techniques.values()];
  const readableParts = techniqueList.map((t, i) => {
    const evLabels = t.evidenceIds
      .map((id) => evidence.find((e) => e.id === id)?.label)
      .filter(Boolean);
    const conseq = t.consequenceIds
      .map((id) => consequences.find((c) => c.id === id)?.text)
      .filter(Boolean);
    const acts = t.actionIds
      .map((id) => actions.find((a) => a.id === id)?.text)
      .filter(Boolean);
    return (
      `Cluster ${i + 1}: ${evLabels.length} observed signal(s) support the possible technique “${t.technique}”. ` +
      `Potential student impact(s): ${conseq.join(" | ")}. ` +
      `Protective action(s): ${acts.join(" | ")}.`
    );
  });

  return {
    evidence,
    techniques: techniqueList,
    consequences,
    actions,
    edges,
    emptyReason: null,
    readableSummary:
      "Manipulation Map groups observed API findings by shared educational technique. " +
      "Techniques and consequences are interpretations, not confirmed attacks. " +
      readableParts.join(" "),
  };
}
