import type { FindingCategory, InvestigationResponse, Severity } from "../api/types";
import { ACADEMY_CHALLENGES } from "./academy/challenges";

export interface ActionStep {
  id: string;
  title: string;
  detail: string;
  /** finding-specific vs general safety */
  kind: "finding" | "general";
  relatedCategories?: FindingCategory[];
}

export interface LearningLink {
  kind: "academy" | "safety";
  href: string;
  label: string;
  reason: string;
}

export interface CloseoutSummary {
  topFindingTitle: string | null;
  safestAction: string;
  verifyIndependently: string;
  learning: LearningLink;
}

export interface ActionCenterModel {
  severity: Severity;
  steps: ActionStep[];
  learning: LearningLink;
  closeout: CloseoutSummary;
  checklist: string[];
}

/** Checks the current engine can perform (not claimed for every request). */
export const ENGINE_CAPABILITIES = [
  "Urgency / deadline language",
  "Credential or OTP requests",
  "Payment / gift-card pressure",
  "Authority impersonation cues",
  "Too-good-to-be-true scholarship language",
  "Sensitive identity / banking asks",
  "URL shorteners and structural URL flags",
  "Lookalike-host heuristics (static brand list)",
  "Channel mismatch hints (e.g. secrets over SMS)",
  "Obfuscation patterns (spaced bait words, mixed-script hints)",
] as const;

export const ENGINE_LIMITATIONS = [
  "No live domain reputation or blocklist lookups",
  "No live threat-intelligence feeds",
  "Submitted URLs are never fetched or detonated",
  "A low score does not mean content is safe",
  "A high score does not confirm criminal activity or a compromised account",
  "Sender identity and mailbox authenticity are not independently verified",
  "Detection accuracy is not independently validated against real-world corpora",
] as const;

const CATEGORY_ACTIONS: Partial<
  Record<FindingCategory, Omit<ActionStep, "id" | "kind" | "relatedCategories">>
> = {
  credential_harvest: {
    title: "Do not share passwords or verification codes",
    detail:
      "Do not reply with portal passwords, OTPs, or MFA codes. Open your student portal from a bookmark or typed official address you already trust.",
  },
  sensitive_data_request: {
    title: "Do not send banking or identity documents in chat",
    detail:
      "Bank routing numbers, account numbers, and government IDs should not be shared from an unexpected message. Use verified employer or campus systems only.",
  },
  payment_pressure: {
    title: "Do not pay an unverified processing fee",
    detail:
      "Refuse gift-card, crypto, or wire “fees.” Confirm any payment through an official financial-aid or marketplace channel you navigate to yourself.",
  },
  suspicious_link: {
    title: "Do not follow an unverified login or payment link",
    detail:
      "Avoid shortened or unfamiliar links in the message. Type a known official site address yourself instead of trusting the embedded URL.",
  },
  impersonation: {
    title: "Verify the alleged office independently",
    detail:
      "Contact the claimed IT desk, aid office, or organization using a phone number or page published on an official site — not contacts from the message alone.",
  },
  urgency: {
    title: "Slow down before acting on a deadline",
    detail:
      "Artificial “within 24 hours” pressure is common in scams. Pause and verify through an independent channel before sharing secrets or money.",
  },
  too_good_to_be_true: {
    title: "Treat guaranteed awards as unverified until confirmed",
    detail:
      "Unsolicited “guaranteed” scholarships or prizes need independent confirmation on official school pages before any fee or personal data is shared.",
  },
  obfuscation: {
    title: "Be cautious of oddly spaced or confusing wording",
    detail:
      "Character-spaced bait words and confusing links are often used to bypass filters. Prefer clear official communications.",
  },
  other: {
    title: "Verify unexpected requests through trusted channels",
    detail:
      "If something feels off, stop and confirm using a known official contact method before continuing.",
  },
};

function categoriesPresent(report: InvestigationResponse): Set<FindingCategory> {
  return new Set(report.findings.map((f) => f.category));
}

export function selectLearningLink(report: InvestigationResponse): LearningLink {
  const cats = categoriesPresent(report);

  if (cats.has("credential_harvest") || (cats.has("impersonation") && cats.has("urgency"))) {
    return {
      kind: "academy",
      href: "/academy/challenge/acct-suspend",
      label: "Academy: Fake university account suspension",
      reason: "Practice spotting lockout pressure and credential asks.",
    };
  }
  if (cats.has("payment_pressure") && (cats.has("too_good_to_be_true") || cats.has("urgency"))) {
    return {
      kind: "academy",
      href: "/academy/challenge/scholarship-fee",
      label: "Academy: Fake scholarship processing fee",
      reason: "Practice recognizing award bait and gift-card fees.",
    };
  }
  if (cats.has("sensitive_data_request") || (cats.has("payment_pressure") && cats.has("urgency"))) {
    // Prefer internship when banking/identity; marketplace when gift cards without too_good
    const hasGift = report.findings.some((f) =>
      f.evidence.some((e) => /gift\s*card/i.test(e.quote)),
    );
    if (hasGift && !cats.has("sensitive_data_request")) {
      return {
        kind: "academy",
        href: "/academy/challenge/marketplace-gift",
        label: "Academy: Marketplace payment scam",
        reason: "Practice refusing off-platform gift-card payments.",
      };
    }
    if (cats.has("sensitive_data_request")) {
      return {
        kind: "academy",
        href: "/academy/challenge/internship-bank",
        label: "Academy: Fraudulent internship offer",
        reason: "Practice spotting early banking and identity requests.",
      };
    }
  }
  if (cats.has("payment_pressure")) {
    return {
      kind: "academy",
      href: "/academy/challenge/marketplace-gift",
      label: "Academy: Marketplace payment scam",
      reason: "Practice safer campus marketplace payment habits.",
    };
  }

  // Fallback safety resources (Academy page anchors via topic titles / safety section)
  if (cats.has("impersonation")) {
    return {
      kind: "safety",
      href: "/academy#safety-heading",
      label: "Student safety: account & org impersonation",
      reason: "Review how to verify campus messages independently.",
    };
  }

  return {
    kind: "safety",
    href: "/academy#safety-heading",
    label: "Open student digital safety guide",
    reason: "Browse practical verification steps for common campus scams.",
  };
}

export function buildActionCenter(report: InvestigationResponse): ActionCenterModel {
  const cats = categoriesPresent(report);
  const steps: ActionStep[] = [];

  const order: FindingCategory[] = [
    "credential_harvest",
    "sensitive_data_request",
    "payment_pressure",
    "suspicious_link",
    "impersonation",
    "urgency",
    "too_good_to_be_true",
    "obfuscation",
    "other",
  ];

  for (const cat of order) {
    if (!cats.has(cat)) continue;
    const base = CATEGORY_ACTIONS[cat];
    if (!base) continue;
    steps.push({
      id: `act.${cat}`,
      kind: "finding",
      relatedCategories: [cat],
      ...base,
    });
  }

  // Always include a general independent-verification step when any findings exist,
  // or a calm verify step for low-signal results.
  if (steps.length === 0) {
    steps.push({
      id: "act.general.low_signal",
      kind: "general",
      title: "Few indicators fired — still verify if something feels wrong",
      detail:
        "A low heuristic score means few rules matched, not that the message is safe. If you are unsure, confirm through an official channel you already trust.",
    });
  } else {
    steps.push({
      id: "act.general.verify",
      kind: "general",
      title: "Verify through an independently obtained official channel",
      detail:
        "Use a bookmark, typed official website, or a phone number from a trusted source — not reply-to addresses or contacts supplied only in this message. TrustTrail is not affiliated with any university.",
    });
  }

  const learning = selectLearningLink(report);
  const top = [...report.findings].sort((a, b) => b.weight - a.weight)[0] ?? null;
  const primaryFindingStep = steps.find((s) => s.kind === "finding") ?? steps[0];

  const closeout: CloseoutSummary = {
    topFindingTitle: top?.title ?? null,
    safestAction: primaryFindingStep.title,
    verifyIndependently:
      "Confirm the request using an official site or contact you obtain independently — never trust only the message thread.",
    learning,
  };

  const checklist = [
    "Review the evidence TrustTrail highlighted",
    "Verify the sender or office through an independent official channel",
    "Avoid sharing passwords, OTPs, banking details, or gift-card codes",
    "Follow the Action Center next steps that match the findings",
    "Practice similar patterns in TrustTrail Academy when ready",
  ];

  return {
    severity: report.severity,
    steps,
    learning,
    closeout,
    checklist,
  };
}

/** Ensure academy challenge ids referenced still exist (dev sanity). */
export function actionCenterAcademyTargetsExist(): boolean {
  const ids = new Set(ACADEMY_CHALLENGES.map((c) => c.id));
  return ["acct-suspend", "scholarship-fee", "internship-bank", "marketplace-gift"].every((id) =>
    ids.has(id),
  );
}
