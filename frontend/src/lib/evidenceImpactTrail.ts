import type { Finding, FindingCategory, InvestigationResponse } from "../api/types";

/**
 * Educational mapping from an *observed* finding category to cautious interpretations.
 * Trail steps are only emitted when the API actually returned a finding in that category.
 * Interpretations are not evidence and must never be presented as confirmed outcomes.
 */
export interface ImpactTrailStep {
  id: string;
  findingId: string;
  category: FindingCategory;
  /** Observed fact grounded in the finding title / evidence quote. */
  observedSignal: string;
  evidenceQuote: string | null;
  /** Cautious educational interpretation of possible manipulation. */
  possibleTechnique: string;
  /** Potential student consequence — not a prediction or confirmed harm. */
  possibleStudentImpact: string;
  /** Safer response students can take independently. */
  safeResponse: string;
}

export interface EvidenceImpactTrailModel {
  steps: ImpactTrailStep[];
  emptyReason: string | null;
}

interface CategoryImpactEducation {
  possibleTechnique: string;
  possibleStudentImpact: string;
  safeResponse: string;
}

const CATEGORY_IMPACT: Partial<Record<FindingCategory, CategoryImpactEducation>> = {
  credential_harvest: {
    possibleTechnique:
      "Pressuring someone to reveal passwords or one-time codes before they can verify the sender.",
    possibleStudentImpact:
      "Account takeover risk if login secrets are shared — portal access, email, or campus services could be misused.",
    safeResponse:
      "Do not reply with passwords or OTPs. Open your student portal from a bookmark or typed official address, or contact IT through a channel you already trust.",
  },
  payment_pressure: {
    possibleTechnique:
      "Exploiting urgency or convenience to push irreversible payments (gift cards, crypto, wire).",
    possibleStudentImpact:
      "Direct financial loss that is often difficult to reverse once codes or transfers are sent.",
    safeResponse:
      "Refuse gift-card or wire “fees.” Confirm any payment only through an official aid or marketplace channel you navigate to yourself.",
  },
  too_good_to_be_true: {
    possibleTechnique:
      "Using guaranteed awards or prizes to lower skepticism and rush a follow-up fee or data request.",
    possibleStudentImpact:
      "Paying unverified fees or sharing personal details for an award that may not exist.",
    safeResponse:
      "Treat unsolicited “guaranteed” scholarships as unverified until confirmed on official school financial-aid pages.",
  },
  urgency: {
    possibleTechnique:
      "Compressing decision time so recipients skip independent verification.",
    possibleStudentImpact:
      "Acting under deadline pressure — sharing secrets or money before checking through trusted channels.",
    safeResponse:
      "Pause. Artificial “act within 24 hours” language is common in scams. Verify through an independent official channel first.",
  },
  suspicious_link: {
    possibleTechnique:
      "Hiding or mimicking destinations so a click leads somewhere other than a known official site.",
    possibleStudentImpact:
      "Credential or payment capture on a lookalike page if the link is followed without verification.",
    safeResponse:
      "Do not tap shortened or unfamiliar links from the message. Type a known official address yourself.",
  },
  sensitive_data_request: {
    possibleTechnique:
      "Collecting banking or identity details early under a job, aid, or onboarding story.",
    possibleStudentImpact:
      "Identity theft or unauthorized financial activity if routing numbers, account numbers, or IDs are shared in chat.",
    safeResponse:
      "Never send banking or government ID details over unexpected chat. Use verified employer or campus systems only.",
  },
  impersonation: {
    possibleTechnique:
      "Borrowing the trust of a campus office, brand, or organization to make a request feel legitimate.",
    possibleStudentImpact:
      "Following instructions from a spoofed “IT desk” or office that was never independently verified.",
    safeResponse:
      "Contact the claimed office using a phone number or page from an official site — not contacts supplied only in the message.",
  },
  obfuscation: {
    possibleTechnique:
      "Using spaced, mixed, or confusing wording to slip past casual reading or simple filters.",
    possibleStudentImpact:
      "Missing that a request is unusual because the wording looks “off” but still demands action.",
    safeResponse:
      "Prefer clear official communications. If wording looks deliberately scrambled, verify through a trusted channel before acting.",
  },
  other: {
    possibleTechnique:
      "Combining pressure cues that do not fit a single classic pattern but still request risky action.",
    possibleStudentImpact:
      "Uncertainty that leads either to overreacting or to complying with an unsafe request.",
    safeResponse:
      "If something feels off, stop and confirm using a known official contact method before continuing.",
  },
};

function observedSignalFor(finding: Finding): string {
  const quote = finding.evidence[0]?.quote?.trim();
  if (quote) {
    return `${finding.title} — observed text includes “${quote}”.`;
  }
  return finding.title;
}

export function buildEvidenceImpactTrail(
  report: InvestigationResponse | null,
): EvidenceImpactTrailModel {
  if (!report) {
    return {
      steps: [],
      emptyReason: "No investigation result is available to build an Evidence-to-Impact Trail.",
    };
  }

  if (report.findings.length === 0) {
    return {
      steps: [],
      emptyReason:
        "No findings were returned, so there is no Evidence-to-Impact Trail. Absence of indicators is not a safety guarantee.",
    };
  }

  const ranked = [...report.findings].sort((a, b) => b.weight - a.weight);
  const steps: ImpactTrailStep[] = [];

  for (const finding of ranked) {
    const edu = CATEGORY_IMPACT[finding.category];
    if (!edu) continue;
    steps.push({
      id: `impact.${finding.id}`,
      findingId: finding.id,
      category: finding.category,
      observedSignal: observedSignalFor(finding),
      evidenceQuote: finding.evidence[0]?.quote ?? null,
      possibleTechnique: edu.possibleTechnique,
      possibleStudentImpact: edu.possibleStudentImpact,
      safeResponse: edu.safeResponse,
    });
  }

  if (steps.length === 0) {
    return {
      steps: [],
      emptyReason:
        "Findings were returned, but no educational impact mapping is defined for their categories.",
    };
  }

  return { steps, emptyReason: null };
}
