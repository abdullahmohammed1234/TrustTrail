export interface SafetyTopic {
  id: string;
  title: string;
  warningSigns: string[];
  scammerWants: string;
  verify: string[];
  beforeResponding: string[];
  ifAlreadyInteracted: string[];
}

export const SAFETY_TOPICS: SafetyTopic[] = [
  {
    id: "account",
    title: "University account impersonation",
    warningSigns: [
      "Threats that your portal will lock within hours",
      "Requests for passwords, OTPs, or “verification codes” by SMS or chat",
      "Links that hide the real destination (shorteners, odd domains)",
    ],
    scammerWants: "Your login secrets — or a foothold to reset access and steal data.",
    verify: [
      "Open your student portal from a bookmark or by typing the official address yourself",
      "Contact campus IT using a phone number or help page you already trust — not one from the message",
      "Check whether the same alert appears when you are already signed in through the official site",
    ],
    beforeResponding: [
      "Do not reply with passwords, OTPs, or MFA codes",
      "Do not tap shortened “verify” links from the message",
      "Pause — artificial deadlines are designed to skip careful checking",
    ],
    ifAlreadyInteracted: [
      "Change your password from the official portal and enable MFA if available",
      "Review recent account activity and revoke unknown sessions",
      "Tell a trusted campus support channel what happened — do not reuse the suspicious reply thread",
    ],
  },
  {
    id: "scholarship",
    title: "Scholarships and financial-aid scams",
    warningSigns: [
      "Unsolicited “guaranteed” awards",
      "Processing fees paid with gift cards, crypto, or wire",
      "Pressure that the award expires today",
    ],
    scammerWants: "Money or personal details before any real award exists.",
    verify: [
      "Use your school’s official financial-aid or scholarship pages that you navigate to yourself",
      "Ask the aid office through known contacts whether the offer is real",
      "Treat gift-card fee requests as disqualifying",
    ],
    beforeResponding: [
      "Do not buy gift cards or send codes for any “processing fee”",
      "Do not fill forms linked only from the unsolicited email",
      "Save the message and ask financial aid through an official channel first",
    ],
    ifAlreadyInteracted: [
      "Stop sending codes or payments immediately",
      "Keep records of what you sent (without sharing more secrets)",
      "Contact your bank/card issuer if money moved, and notify campus aid/security through official channels",
    ],
  },
  {
    id: "internship",
    title: "Fake internships and job offers",
    warningSigns: [
      "Banking details requested over chat before formal onboarding",
      "Urgent “slots closing” language with no verifiable company process",
      "Requests for student ID bundled with financial data",
    ],
    scammerWants: "Banking and identity data for theft or fraud.",
    verify: [
      "Confirm the employer through official career services or a known company site",
      "Expect payroll setup inside verified HR systems — not SMS/chat",
      "Search independently for the recruiter’s claim; do not trust only the chat thread",
    ],
    beforeResponding: [
      "Do not send routing numbers, account numbers, or ID scans in chat",
      "Ask for a formal offer process through a verified company domain",
      "Check with career services before sharing personal data",
    ],
    ifAlreadyInteracted: [
      "Contact your bank about possible unauthorized activity",
      "Monitor for identity misuse and consider campus/career-office guidance",
      "Do not send additional documents to the same contact",
    ],
  },
  {
    id: "marketplace",
    title: "Marketplace payment scams",
    warningSigns: [
      "Buyer insists you skip platform checkout",
      "Gift-card or wire payment “for convenience”",
      "Pressure to finish the same day",
    ],
    scammerWants: "Irreversible payment they can take without completing the purchase.",
    verify: [
      "Stay inside the campus marketplace’s protected checkout",
      "Refuse gift-card payments for goods",
      "Meet in recommended safe exchange locations if the platform advises them",
    ],
    beforeResponding: [
      "Keep the sale on the official marketplace checkout",
      "Refuse gift-card or wire “shortcuts”",
      "If something feels rushed, pause the deal and report the buyer",
    ],
    ifAlreadyInteracted: [
      "Stop sharing additional card codes",
      "Report the buyer through the marketplace",
      "If you already paid, contact the gift-card issuer/bank promptly",
    ],
  },
  {
    id: "org",
    title: "Student organization impersonation",
    warningSigns: [
      "Unexpected dues or “emergency” payments from a club account you do not recognize",
      "New chat handles claiming to be officers you have never met",
      "Links or forms that ask for passwords to “sync membership”",
    ],
    scammerWants: "Money, access, or membership lists under a trusted club brand.",
    verify: [
      "Confirm with officers through a channel you already use (in-person, known email list, official org portal)",
      "Do not trust a single unsolicited message as proof of identity",
      "Check whether the request appears on the org’s official page you navigate to yourself",
    ],
    beforeResponding: [
      "Do not pay dues or “emergency fees” from an unfamiliar handle",
      "Do not enter org passwords on links from the message",
      "Ask a known officer in a channel you already trust before acting",
    ],
    ifAlreadyInteracted: [
      "Notify the real organization leadership through a trusted channel",
      "Change passwords if you entered them anywhere linked from the message",
      "Report payment issues to your bank if funds moved",
    ],
  },
];
