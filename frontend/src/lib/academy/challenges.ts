import type { Channel } from "../../api/types";

export type AcademyCategory =
  | "account_impersonation"
  | "scholarship"
  | "internship"
  | "marketplace"
  | "student_org";

export interface ChallengeIndicator {
  id: string;
  label: string;
  /** True if selecting this indicator is correct for the challenge. */
  suspicious: boolean;
  explanation: string;
}

export type ChallengeDifficulty = "foundation" | "intermediate";

export interface AcademyChallenge {
  id: string;
  title: string;
  category: AcademyCategory;
  categoryLabel: string;
  difficulty: ChallengeDifficulty;
  blurb: string;
  /** What the learner should be able to do after this challenge. */
  learningObjective: string;
  channel: Channel;
  message: string;
  /** Selectable options — mix of real indicators and plausible distractors. */
  indicators: ChallengeIndicator[];
  techniqueTitle: string;
  techniqueExplanation: string;
  recommendation: string;
  /** Concise takeaway after Signal Comparison. */
  lessonSummary: string;
}

export const ACADEMY_CATEGORIES: { id: AcademyCategory; label: string; summary: string }[] = [
  {
    id: "account_impersonation",
    label: "Account warnings",
    summary: "Fake portal lockouts and IT desk credential traps.",
  },
  {
    id: "scholarship",
    label: "Aid & scholarships",
    summary: "Guaranteed awards that demand fees or gift cards.",
  },
  {
    id: "internship",
    label: "Jobs & internships",
    summary: "Too-good offers that harvest banking details early.",
  },
  {
    id: "marketplace",
    label: "Campus marketplace",
    summary: "Off-platform payments and irreversible gift-card asks.",
  },
  {
    id: "student_org",
    label: "Org impersonation",
    summary: "Spoofed clubs or campus groups pressing urgency.",
  },
];

/**
 * Synthetic educational challenges. Messages are investigated via the real API;
 * quiz answers are authored for teaching and are independent of score tuning.
 */
export const ACADEMY_CHALLENGES: AcademyChallenge[] = [
  {
    id: "acct-suspend",
    title: "Fake university account suspension",
    category: "account_impersonation",
    categoryLabel: "Account warnings",
    difficulty: "foundation",
    blurb: "An SMS claims your student portal will lock unless you verify secrets immediately.",
    learningObjective:
      "Recognize credential harvesting under fake account-lockout pressure, and choose independent portal verification instead of replying with secrets.",
    channel: "sms",
    message:
      "Campus IT notice: We detected unusual sign-in activity on your student account. Access may be limited within 24 hours.\nTo keep your portal open, reply with your password and the OTP we sent, then confirm at http://bit.ly/campus-verify.",
    indicators: [
      {
        id: "urgency-deadline",
        label: "A short deadline forces quick action",
        suspicious: true,
        explanation:
          "“Within 24 hours” and “act now” are classic pressure tactics that reduce careful checking.",
      },
      {
        id: "credential-ask",
        label: "It asks for a portal password or OTP",
        suspicious: true,
        explanation:
          "Legitimate campus IT almost never asks you to reply with passwords or one-time codes over SMS.",
      },
      {
        id: "shortener",
        label: "It uses a shortened link that hides the destination",
        suspicious: true,
        explanation:
          "Shorteners conceal the real host. Prefer typing a known official portal address yourself.",
      },
      {
        id: "polite-tone",
        label: "The message uses formal institutional wording",
        suspicious: false,
        explanation:
          "Formal tone alone is not a strong indicator — scammers often imitate official language.",
      },
      {
        id: "mentions-login",
        label: "It mentions login activity at all",
        suspicious: false,
        explanation:
          "Talking about logins is not automatically suspicious; the credential demand and urgency are.",
      },
    ],
    techniqueTitle: "Credential harvesting with urgency",
    techniqueExplanation:
      "Attackers impersonate campus IT, invent a lockout deadline, and collect passwords or OTPs before you verify through a trusted channel.",
    recommendation:
      "Do not reply with secrets. Open your student portal from a bookmark or typed official URL, or contact IT using a number or page you already trust.",
    lessonSummary:
      "Recognizing lockout urgency and password/OTP asks is different from running the detector — both help, but neither alone proves an account is compromised.",
  },
  {
    id: "scholarship-fee",
    title: "Fake scholarship processing fee",
    category: "scholarship",
    categoryLabel: "Aid & scholarships",
    difficulty: "foundation",
    blurb: "An email promises a guaranteed award if you pay a processing fee with gift cards.",
    learningObjective:
      "Spot too-good-to-be-true award bait and gift-card fee pressure, then verify aid only through official school channels.",
    channel: "email",
    message:
      "Subject: Scholarship award follow-up\n\nYou have been selected for a guaranteed scholarship award based on your academic record.\nTo release funds, complete a small processing fee with gift cards today and email the codes to this address.\nFinish verification at http://tinyurl.com/scholar-claim before the award expires.",
    indicators: [
      {
        id: "guaranteed",
        label: "It promises a guaranteed award with little process",
        suspicious: true,
        explanation:
          "Unsolicited “guaranteed” money is a common bait — real aid usually has applications and official portals.",
      },
      {
        id: "gift-cards",
        label: "Payment is requested via gift cards",
        suspicious: true,
        explanation:
          "Gift cards are hard to reverse. Universities do not collect scholarship fees this way.",
      },
      {
        id: "expire-pressure",
        label: "The award expires unless you act immediately",
        suspicious: true,
        explanation: "Artificial expiry creates panic so you skip independent verification.",
      },
      {
        id: "congrats",
        label: "It starts with a congratulatory greeting",
        suspicious: false,
        explanation: "Friendly openings are common in both legitimate and scam mail.",
      },
      {
        id: "mentions-funds",
        label: "It mentions releasing funds",
        suspicious: false,
        explanation:
          "Talking about funds is not enough by itself — the fee method and urgency matter more.",
      },
    ],
    techniqueTitle: "Too-good-to-be-true + payment pressure",
    techniqueExplanation:
      "Scammers dangle a prize, then demand irreversible payment (often gift cards) before any real award exists.",
    recommendation:
      "Ignore gift-card fee requests. Confirm scholarships only through your school’s official financial-aid channels that you navigate to yourself.",
    lessonSummary:
      "Guaranteed awards plus irreversible payment methods are teaching red flags — always confirm scholarships on official pages you open yourself.",
  },
  {
    id: "internship-bank",
    title: "Fraudulent internship offer",
    category: "internship",
    categoryLabel: "Jobs & internships",
    difficulty: "intermediate",
    blurb: "A chat message offers a remote internship and asks for banking details up front.",
    learningObjective:
      "Identify early banking and identity requests in job chats, and insist on verified employer onboarding instead.",
    channel: "chat",
    message:
      "Hi — we’re hiring student interns for a remote research assistant role starting this week.\nHR asked me to collect payroll details early: please reply with your bank routing and account numbers plus your student ID.\nSlots close within 24 hours, so act soon if you’re interested.",
    indicators: [
      {
        id: "bank-early",
        label: "Bank routing and account numbers are requested immediately",
        suspicious: true,
        explanation:
          "Real employers use verified onboarding systems — not chat — before collecting banking data.",
      },
      {
        id: "slots-closing",
        label: "Hiring slots close within a day",
        suspicious: true,
        explanation: "Artificial scarcity pushes you to share sensitive data without checking.",
      },
      {
        id: "student-id",
        label: "It also asks for a student ID with the banking data",
        suspicious: true,
        explanation:
          "Bundling identity details with banking info increases identity-theft risk.",
      },
      {
        id: "remote-role",
        label: "The role is described as remote",
        suspicious: false,
        explanation: "Remote work itself is normal; the early banking ask is the red flag.",
      },
      {
        id: "friendly-hi",
        label: "The recruiter opens with a casual greeting",
        suspicious: false,
        explanation: "Tone alone does not indicate fraud.",
      },
    ],
    techniqueTitle: "Sensitive data request under job bait",
    techniqueExplanation:
      "Fraudsters use internship excitement to harvest banking and identity details before any legitimate hiring process.",
    recommendation:
      "Never send bank details over chat. Use official career portals and confirm company identity independently before sharing personal data.",
    lessonSummary:
      "A remote role can be real; early banking asks in chat are the manipulation to practice spotting and refusing.",
  },
  {
    id: "marketplace-gift",
    title: "Marketplace payment scam",
    category: "marketplace",
    categoryLabel: "Campus marketplace",
    difficulty: "intermediate",
    blurb: "A buyer wants textbooks but asks you to skip checkout and take gift cards instead.",
    learningObjective:
      "Refuse off-platform gift-card payments and keep campus marketplace sales inside protected checkout.",
    channel: "chat",
    message:
      "Still selling those textbooks on the campus marketplace? I can pick them up today.\nPlease don’t use the site checkout — it’s slower on my end. Send gift cards for the full amount and I’ll confirm pickup.\nReply with the card codes so we can finish today.",
    indicators: [
      {
        id: "skip-checkout",
        label: "It tells you to avoid the platform checkout",
        suspicious: true,
        explanation:
          "Moving off-platform removes buyer/seller protections built into campus marketplaces.",
      },
      {
        id: "gift-codes",
        label: "Payment is gift-card codes sent in chat",
        suspicious: true,
        explanation: "Gift-card codes are irreversible once shared — a common scam payment rail.",
      },
      {
        id: "finish-today",
        label: "It pressures you to finish the deal today",
        suspicious: true,
        explanation: "Rushing reduces the chance you will insist on safer payment methods.",
      },
      {
        id: "wants-books",
        label: "The person says they want your textbooks",
        suspicious: false,
        explanation: "Interest in an item is normal; the payment method is the problem.",
      },
      {
        id: "mentions-pickup",
        label: "It mentions arranging pickup",
        suspicious: false,
        explanation: "Pickup logistics can be legitimate; gift-card payment is not.",
      },
    ],
    techniqueTitle: "Off-platform payment diversion",
    techniqueExplanation:
      "Scammers steer students away from protected checkout into irreversible payments they can walk away with.",
    recommendation:
      "Keep transactions on the official marketplace. Refuse gift-card payments and report suspicious buyers through the platform’s tools.",
    lessonSummary:
      "Interest in your item is normal; moving off protected checkout into gift-card codes is the pattern to reject.",
  },
];

export function getChallenge(id: string): AcademyChallenge | undefined {
  return ACADEMY_CHALLENGES.find((c) => c.id === id);
}

export function suspiciousIndicatorIds(challenge: AcademyChallenge): string[] {
  return challenge.indicators.filter((i) => i.suspicious).map((i) => i.id);
}
