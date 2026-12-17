import type { Channel } from "../../api/types";
import type { AcademyCategory } from "./challenges";

export type DecisionSafety = "safe" | "unsafe" | "risky";

export interface SimulatorChoice {
  id: string;
  label: string;
  /** Pedagogical rating — independent of the detection engine. */
  safety: DecisionSafety;
  feedback: string;
  whySafeOrUnsafe: string;
  supportingEvidence: string[];
  potentialConsequences: string;
  recommendedAction: string;
  learningSummary: string;
  /** Next stage id, or null to end the scenario. */
  nextStageId: string | null;
}

export interface SimulatorStage {
  id: string;
  situation: string;
  /** Message fragment shown at this decision point. */
  communication: string;
  prompt: string;
  choices: SimulatorChoice[];
}

export interface SimulatorScenario {
  id: string;
  title: string;
  category: AcademyCategory;
  categoryLabel: string;
  blurb: string;
  channel: Channel;
  /** Full synthetic message — may be investigated via the live API after practice. */
  fullMessage: string;
  relatedChallengeId: string | null;
  relatedExampleId: string | null;
  stages: SimulatorStage[];
}

/**
 * Branching decision scenarios for the Student Safety Simulator.
 * Correctness is pedagogical. Engine findings are optional and separate.
 */
export const SIMULATOR_SCENARIOS: SimulatorScenario[] = [
  {
    id: "sim-scholarship-fee",
    title: "Fake scholarship processing fee",
    category: "scholarship",
    categoryLabel: "Aid & scholarships",
    blurb: "An unsolicited award email demands a gift-card fee before funds are “released.”",
    channel: "email",
    fullMessage:
      "Subject: Scholarship award follow-up\n\nYou have been selected for a guaranteed scholarship award based on your academic record.\nTo release funds, complete a small processing fee with gift cards today and email the codes to this address.\nFinish verification at http://tinyurl.com/scholar-claim before the award expires.",
    relatedChallengeId: "scholarship-fee",
    relatedExampleId: "scholarship-fee",
    stages: [
      {
        id: "stage-1",
        situation:
          "You receive an unexpected email claiming you won a guaranteed scholarship. It asks for a processing fee paid with gift cards and includes a short link.",
        communication:
          "Congratulations! Guaranteed scholarship selected. Pay the processing fee with gift cards today and send the codes. Verify at http://tinyurl.com/scholar-claim before it expires.",
        prompt: "What do you do first?",
        choices: [
          {
            id: "pay-now",
            label: "Buy gift cards and send the codes immediately",
            safety: "unsafe",
            feedback: "Paying an unsolicited “processing fee” with gift cards is a classic advance-fee trap.",
            whySafeOrUnsafe:
              "Legitimate scholarship offices do not collect irreversible gift-card payments over email.",
            supportingEvidence: [
              "Guaranteed award language",
              "Gift-card payment demand",
              "Shortener link and artificial deadline",
            ],
            potentialConsequences: "Direct financial loss that is often impossible to reverse.",
            recommendedAction:
              "Do not pay. Verify any award on your school’s official financial-aid site or by calling a published office number.",
            learningSummary: "Unsolicited fees paid with gift cards are a major red flag.",
            nextStageId: "stage-2-pressure",
          },
          {
            id: "send-ssn",
            label: "Reply with your student ID and last four of SSN to “secure the award”",
            safety: "unsafe",
            feedback: "Sharing identity details with an unverified sender increases identity-theft risk.",
            whySafeOrUnsafe:
              "Even without paying, handing identity data to an unknown inbox enables further fraud.",
            supportingEvidence: [
              "Unsolicited award claim",
              "Pressure to complete verification quickly",
            ],
            potentialConsequences: "Identity misuse, follow-on scams, or account fraud.",
            recommendedAction:
              "Never send identity details from a cold email. Use official campus channels only.",
            learningSummary: "Identity requests in unsolicited award messages are unsafe.",
            nextStageId: "stage-2-pressure",
          },
          {
            id: "verify-independent",
            label: "Independently verify the scholarship through official school channels",
            safety: "safe",
            feedback: "You chose independent verification instead of complying with the sender.",
            whySafeOrUnsafe:
              "Checking aid claims through a known official portal or published phone number breaks the attacker’s control of the conversation.",
            supportingEvidence: [
              "Sender is unsolicited",
              "Fee + gift cards + short link are high-risk cues",
            ],
            potentialConsequences:
              "Taking time to verify may feel slower, but it avoids irreversible payment mistakes.",
            recommendedAction:
              "Open financial aid from a bookmark or typed official URL — not from the email link.",
            learningSummary: "Verify awards yourself; never pay gift-card fees from cold emails.",
            nextStageId: "stage-2-verify",
          },
        ],
      },
      {
        id: "stage-2-pressure",
        situation:
          "The sender follows up: “Award expires in 2 hours. Reply now or we release it to another student.”",
        communication:
          "FINAL NOTICE: Your guaranteed award expires in 2 hours. Reply with payment codes immediately or lose eligibility.",
        prompt: "How do you respond to the deadline pressure?",
        choices: [
          {
            id: "rush-pay",
            label: "Rush the payment so you don’t lose the award",
            safety: "unsafe",
            feedback: "Artificial urgency is designed to skip verification.",
            whySafeOrUnsafe:
              "Compressing time is a manipulation tactic, not proof that an award is real.",
            supportingEvidence: ["2-hour deadline", "Threat of losing eligibility"],
            potentialConsequences: "Paying under pressure without verification.",
            recommendedAction: "Ignore the countdown. Confirm through official aid channels only.",
            learningSummary: '"Act now or lose it" language is a warning, not a reason to comply.',
            nextStageId: null,
          },
          {
            id: "stop-report",
            label: "Stop engaging and use an official school contact to check",
            safety: "safe",
            feedback: "Ending the email thread and verifying independently is the safer path.",
            whySafeOrUnsafe:
              "Once urgency appears, the safest move is to leave the attacker-controlled channel.",
            supportingEvidence: ["Escalating deadline", "Payment demand unchanged"],
            potentialConsequences: "You may miss a fake award — which is the point of not paying.",
            recommendedAction: "Contact financial aid via the school directory or portal.",
            learningSummary: "When pressure rises, leave the thread and verify officially.",
            nextStageId: null,
          },
        ],
      },
      {
        id: "stage-2-verify",
        situation:
          "Your school’s financial-aid site shows no matching award. The email sender is not listed as an official contact.",
        communication:
          "(Official portal) No pending awards requiring a processing fee. Contact aid@your-school.edu only via the portal directory.",
        prompt: "What is your next step?",
        choices: [
          {
            id: "still-click",
            label: "Click the original short link anyway “just in case”",
            safety: "risky",
            feedback: "Official channels already contradicted the email — following the short link still risks phishing pages.",
            whySafeOrUnsafe:
              "Independent verification said no fee is required; the shortener remains untrusted.",
            supportingEvidence: ["Portal shows no fee", "Shortener was only in the cold email"],
            potentialConsequences: "Credential or payment capture on a lookalike page.",
            recommendedAction: "Delete or report the email; do not open the short link.",
            learningSummary: "Trust the official result over the cold email’s link.",
            nextStageId: null,
          },
          {
            id: "report-ignore",
            label: "Ignore the email and report it through campus IT or aid guidance",
            safety: "safe",
            feedback: "You treated the contradiction as a stop signal and chose a protective follow-up.",
            whySafeOrUnsafe:
              "When official sources disagree with an unsolicited request, do not continue the sender’s process.",
            supportingEvidence: ["No matching award", "Sender not in official directory"],
            potentialConsequences: "Reporting helps others; you avoid loss.",
            recommendedAction: "Use campus reporting guidance; keep screenshots if asked.",
            learningSummary: "Official contradiction ends the conversation — report and move on.",
            nextStageId: null,
          },
        ],
      },
    ],
  },
  {
    id: "sim-internship-pay",
    title: "Suspicious internship upfront payment",
    category: "internship",
    categoryLabel: "Jobs & internships",
    blurb: "A remote internship chat asks for banking details and a “equipment deposit” before onboarding.",
    channel: "chat",
    fullMessage:
      "Hi — we’re hiring student interns for a remote research assistant role starting this week.\nHR asked me to collect payroll details early: please reply with your bank routing and account numbers plus your student ID.\nSlots close within 24 hours, so act soon if you’re interested.",
    relatedChallengeId: "internship-bank",
    relatedExampleId: "internship-bank",
    stages: [
      {
        id: "stage-1",
        situation:
          "A recruiter DMs you about a remote internship that starts this week and asks for bank routing details in chat.",
        communication:
          "To set up payroll, reply with your bank routing and account numbers plus your student ID. Slots close within 24 hours.",
        prompt: "What should you do?",
        choices: [
          {
            id: "send-bank",
            label: "Send routing and account numbers in the chat",
            safety: "unsafe",
            feedback: "Banking details in an unsolicited chat is a high-risk data request.",
            whySafeOrUnsafe:
              "Real employers use verified HR systems — not cold chats — for payroll setup.",
            supportingEvidence: ["Banking ask before onboarding", "24-hour pressure"],
            potentialConsequences: "Unauthorized withdrawals or identity misuse.",
            recommendedAction: "Refuse. Verify the employer through official careers pages.",
            learningSummary: "Never send bank details in a cold internship chat.",
            nextStageId: "stage-2",
          },
          {
            id: "ask-deposit",
            label: "Offer to pay an equipment deposit they mentioned earlier",
            safety: "unsafe",
            feedback: "Paying the company to start work is a common internship scam pattern.",
            whySafeOrUnsafe:
              "Legitimate internships do not require students to pay upfront to “secure” the role.",
            supportingEvidence: ["Upfront payment framing", "Unverified recruiter"],
            potentialConsequences: "Financial loss with no real job.",
            recommendedAction: "Do not pay. Validate the company independently.",
            learningSummary: "Students should not pay to begin an internship.",
            nextStageId: "stage-2",
          },
          {
            id: "verify-employer",
            label: "Pause and verify the employer through official channels",
            safety: "safe",
            feedback: "Independent verification protects you before any data or money moves.",
            whySafeOrUnsafe:
              "You keep control by leaving the chat and checking careers pages or known contacts.",
            supportingEvidence: ["Sensitive data ask", "Urgency"],
            potentialConsequences: "You may lose a fake offer — preferable to sharing bank data.",
            recommendedAction: "Use company careers site / campus career services, not chat links.",
            learningSummary: "Verify first; never share bank details in chat.",
            nextStageId: "stage-2-safe",
          },
        ],
      },
      {
        id: "stage-2",
        situation: "The recruiter insists: “Everyone does payroll this way. If you delay, we give the slot away.”",
        communication: "Act now — reply with account numbers today or we move on.",
        prompt: "Next decision?",
        choices: [
          {
            id: "comply",
            label: "Comply so you don’t lose the internship",
            safety: "unsafe",
            feedback: "Pressure to bypass normal HR processes is a manipulation cue.",
            whySafeOrUnsafe: "Real onboarding can wait for verified systems.",
            supportingEvidence: ["Threat of losing the slot", "Same sensitive ask"],
            potentialConsequences: "Financial and identity harm.",
            recommendedAction: "End the chat; report if appropriate.",
            learningSummary: "Urgency does not make unsafe requests safe.",
            nextStageId: null,
          },
          {
            id: "exit",
            label: "End the conversation and use campus career services guidance",
            safety: "safe",
            feedback: "Exiting under pressure is a protective decision.",
            whySafeOrUnsafe: "You refuse the attacker’s timeline and channel.",
            supportingEvidence: ["Escalating pressure", "Banking demand"],
            potentialConsequences: "No job from this chat — and no bank compromise.",
            recommendedAction: "Talk to career services about verifying internships.",
            learningSummary: "Walk away from unpaid “pay/data first” internship chats.",
            nextStageId: null,
          },
        ],
      },
      {
        id: "stage-2-safe",
        situation:
          "Career services confirms the company has no posting matching the chat, and never collects banking info via DM.",
        communication:
          "(Career services) We have no record of that recruiter. Do not share banking details in chat.",
        prompt: "Final step?",
        choices: [
          {
            id: "block-report",
            label: "Block the sender and keep a note for campus reporting guidance",
            safety: "safe",
            feedback: "You closed the loop with a protective action after verification.",
            whySafeOrUnsafe: "Confirmation from a trusted campus resource justifies ending contact.",
            supportingEvidence: ["No matching posting", "Policy: no bank details in DM"],
            potentialConsequences: "None from this chat if you stop sharing data.",
            recommendedAction: "Follow campus guidance for reporting suspicious recruiters.",
            learningSummary: "Trusted confirmation + stop engaging = safer outcome.",
            nextStageId: null,
          },
          {
            id: "second-chance",
            label: "Message the recruiter again offering a smaller deposit",
            safety: "unsafe",
            feedback: "Re-engaging after official contradiction reopens risk.",
            whySafeOrUnsafe: "Trusted sources already said the ask is improper.",
            supportingEvidence: ["Career services contradiction"],
            potentialConsequences: "Payment or data loss.",
            recommendedAction: "Do not re-engage.",
            learningSummary: "Do not negotiate unsafe asks after official warnings.",
            nextStageId: null,
          },
        ],
      },
    ],
  },
  {
    id: "sim-account-suspend",
    title: "Fake university account suspension",
    category: "account_impersonation",
    categoryLabel: "Account warnings",
    blurb: "An SMS claims your portal will lock unless you reply with password and OTP.",
    channel: "sms",
    fullMessage:
      "Campus IT notice: We detected unusual sign-in activity on your student account. Access may be limited within 24 hours.\nTo keep your portal open, reply with your password and the OTP we sent, then confirm at http://bit.ly/campus-verify.",
    relatedChallengeId: "acct-suspend",
    relatedExampleId: "account-suspend",
    stages: [
      {
        id: "stage-1",
        situation: "You get an SMS saying your student account will lock within 24 hours unless you verify.",
        communication:
          "Campus IT: unusual sign-in. Access may be limited within 24 hours. Reply with password and OTP. Confirm at http://bit.ly/campus-verify.",
        prompt: "Choose a response:",
        choices: [
          {
            id: "reply-secrets",
            label: "Reply with your password and OTP",
            safety: "unsafe",
            feedback: "Replying with secrets is credential harvesting.",
            whySafeOrUnsafe: "Campus IT does not collect passwords over SMS replies.",
            supportingEvidence: ["Password/OTP ask", "Short deadline", "bit.ly link"],
            potentialConsequences: "Account takeover of email or portal services.",
            recommendedAction: "Do not reply. Open the portal from a bookmark.",
            learningSummary: "Never send passwords or OTPs by SMS reply.",
            nextStageId: "stage-2",
          },
          {
            id: "tap-shortener",
            label: "Tap the bit.ly link to “keep access open”",
            safety: "risky",
            feedback: "Shortened links hide destinations and are often used in phishing.",
            whySafeOrUnsafe: "You should navigate to IT/portal yourself, not via SMS shorteners.",
            supportingEvidence: ["bit.ly destination unknown", "Credential urgency"],
            potentialConsequences: "Lookalike login page capturing credentials.",
            recommendedAction: "Type the official portal address yourself.",
            learningSummary: "Avoid SMS shorteners for account “fixes.”",
            nextStageId: "stage-2",
          },
          {
            id: "bookmark-portal",
            label: "Ignore the SMS and open your portal from a saved official bookmark",
            safety: "safe",
            feedback: "Independent navigation is the right first move.",
            whySafeOrUnsafe: "You leave the attacker-controlled SMS channel.",
            supportingEvidence: ["Credential ask over SMS", "Artificial deadline"],
            potentialConsequences: "Slight delay checking status — safer than sharing secrets.",
            recommendedAction: "If the portal looks normal, ignore the SMS; contact IT via official pages if needed.",
            learningSummary: "Use bookmarks, not SMS links, for portal checks.",
            nextStageId: "stage-2-safe",
          },
        ],
      },
      {
        id: "stage-2",
        situation: "A second SMS says: “Final warning — account suspended tonight unless you verify now.”",
        communication: "FINAL: Reply password + OTP tonight or access ends.",
        prompt: "What now?",
        choices: [
          {
            id: "give-in",
            label: "Send the secrets so you don’t lose access before exams",
            safety: "unsafe",
            feedback: "Exam stress is exactly what attackers exploit.",
            whySafeOrUnsafe: "Urgency plus credential asks remain unsafe regardless of stakes.",
            supportingEvidence: ["Escalating threat language"],
            potentialConsequences: "Full account compromise at the worst time.",
            recommendedAction: "Stop. Use official IT contact from the school website.",
            learningSummary: "High stakes do not justify sharing passwords by SMS.",
            nextStageId: null,
          },
          {
            id: "official-it",
            label: "Contact IT using a phone number or page from the official school site",
            safety: "safe",
            feedback: "Independent official contact is the protective path.",
            whySafeOrUnsafe: "Published IT contacts are not controlled by the SMS sender.",
            supportingEvidence: ["Repeated credential demand", "Suspension threat"],
            potentialConsequences: "Time spent verifying — not account loss to the SMS.",
            recommendedAction: "Use directory/IT help page; describe the SMS without clicking links.",
            learningSummary: "Verify lockout claims through official IT only.",
            nextStageId: null,
          },
        ],
      },
      {
        id: "stage-2-safe",
        situation: "Your bookmarked portal shows normal access. No suspension banner.",
        communication: "(Portal) Signed in successfully. No security holds.",
        prompt: "How do you close this out?",
        choices: [
          {
            id: "delete-sms",
            label: "Treat the SMS as suspicious and follow campus reporting guidance",
            safety: "safe",
            feedback: "Portal contradiction confirms you should not trust the SMS.",
            whySafeOrUnsafe: "Observed portal state disagrees with the threat message.",
            supportingEvidence: ["Portal healthy", "SMS demanded secrets"],
            potentialConsequences: "None if you do not engage further.",
            recommendedAction: "Report per campus IT guidance; do not reply to the SMS.",
            learningSummary: "When the portal is fine, the SMS threat is not authoritative.",
            nextStageId: null,
          },
          {
            id: "still-reply",
            label: "Reply anyway to “be safe”",
            safety: "unsafe",
            feedback: "Replying after a healthy portal check still hands secrets to a stranger.",
            whySafeOrUnsafe: "Verification already showed no suspension.",
            supportingEvidence: ["Portal OK"],
            potentialConsequences: "Credential theft.",
            recommendedAction: "Do not reply.",
            learningSummary: "Don’t “be safe” by sending passwords — that is the opposite.",
            nextStageId: null,
          },
        ],
      },
    ],
  },
  {
    id: "sim-marketplace",
    title: "Marketplace off-platform payment",
    category: "marketplace",
    categoryLabel: "Campus marketplace",
    blurb: "A buyer wants gift cards instead of protected checkout for your textbooks.",
    channel: "chat",
    fullMessage:
      "Still selling those textbooks on the campus marketplace? I can pick them up today.\nPlease don’t use the site checkout — it’s slower on my end. Send gift cards for the full amount and I’ll confirm pickup.\nReply with the card codes so we can finish today.",
    relatedChallengeId: "marketplace-gift",
    relatedExampleId: "marketplace",
    stages: [
      {
        id: "stage-1",
        situation: "Someone messaging about your textbook listing refuses site checkout and asks for gift cards.",
        communication:
          "Don’t use site checkout. Send gift cards for the full amount and reply with the codes so we can finish today.",
        prompt: "Your move?",
        choices: [
          {
            id: "send-cards",
            label: "Buy gift cards and send the codes",
            safety: "unsafe",
            feedback: "Gift-card payments off-platform are a common marketplace scam.",
            whySafeOrUnsafe: "Protected checkout exists to reduce irreversible payment fraud.",
            supportingEvidence: ["Avoid checkout", "Gift-card codes", "Same-day pressure"],
            potentialConsequences: "Lost money and still no pickup.",
            recommendedAction: "Insist on official checkout or cancel the sale.",
            learningSummary: "Never pay or accept gift-card codes for campus sales.",
            nextStageId: "stage-2",
          },
          {
            id: "insist-checkout",
            label: "Require the official marketplace checkout only",
            safety: "safe",
            feedback: "Keeping payment on-platform is the safer default.",
            whySafeOrUnsafe: "You refuse the attacker’s preferred irreversible channel.",
            supportingEvidence: ["Off-platform ask", "Gift cards"],
            potentialConsequences: "Buyer may disappear — that often reveals a scam attempt.",
            recommendedAction: "If they refuse checkout, end the deal.",
            learningSummary: "Protected checkout or no deal.",
            nextStageId: "stage-2-safe",
          },
          {
            id: "partial-wire",
            label: "Suggest a wire transfer “to be faster”",
            safety: "risky",
            feedback: "Wires and irreversible transfers are also high-risk off-platform.",
            whySafeOrUnsafe: "Leaving the platform still removes buyer/seller protections.",
            supportingEvidence: ["Already avoiding checkout"],
            potentialConsequences: "Payment fraud either direction.",
            recommendedAction: "Stay on official checkout only.",
            learningSummary: "Replacing gift cards with wires is not a safe fix.",
            nextStageId: "stage-2",
          },
        ],
      },
      {
        id: "stage-2",
        situation: "The buyer says they’ll pay double if you send codes in the next hour.",
        communication: "I’ll pay double — just send gift card codes in 60 minutes.",
        prompt: "Decision?",
        choices: [
          {
            id: "greed-trap",
            label: "Send codes for the “double” offer",
            safety: "unsafe",
            feedback: "Too-good offers amplify loss.",
            whySafeOrUnsafe: "Inflated payment promises are bait, not protection.",
            supportingEvidence: ["Double pay claim", "Gift-card codes"],
            potentialConsequences: "Larger financial loss.",
            recommendedAction: "Stop. Do not send codes.",
            learningSummary: "Bigger offers make gift-card asks more dangerous, not safer.",
            nextStageId: null,
          },
          {
            id: "walk-away",
            label: "End the chat and keep the listing on official checkout only",
            safety: "safe",
            feedback: "Walking away from off-platform payment pressure is correct.",
            whySafeOrUnsafe: "You preserve marketplace protections.",
            supportingEvidence: ["Escalating off-platform ask"],
            potentialConsequences: "No sale to this buyer — preferred over loss.",
            recommendedAction: "Report the buyer if the platform supports it.",
            learningSummary: "Escalate pressure + gift cards → exit.",
            nextStageId: null,
          },
        ],
      },
      {
        id: "stage-2-safe",
        situation: "The buyer refuses checkout and insults you for “not trusting.”",
        communication: "If you won’t take gift cards you’re wasting my time.",
        prompt: "Close-out?",
        choices: [
          {
            id: "hold-line",
            label: "Hold the line: checkout only, or no sale",
            safety: "safe",
            feedback: "Social pressure does not change the safety of gift-card payments.",
            whySafeOrUnsafe: "Manipulation via guilt/anger is common after refusal.",
            supportingEvidence: ["Refusal of checkout", "Emotional pressure"],
            potentialConsequences: "Lost sale to a risky buyer.",
            recommendedAction: "End chat; keep using protected checkout for others.",
            learningSummary: "Guilt trips are not a reason to leave protected checkout.",
            nextStageId: null,
          },
          {
            id: "appease",
            label: "Appease them with a small gift-card “deposit”",
            safety: "unsafe",
            feedback: "Partial gift-card payments are still irreversible and unsafe.",
            whySafeOrUnsafe: "Any codes sent can be drained immediately.",
            supportingEvidence: ["Gift-card deposit ask"],
            potentialConsequences: "Loss of the deposit with no pickup.",
            recommendedAction: "No gift cards — full stop.",
            learningSummary: "There is no safe “small” gift-card deposit here.",
            nextStageId: null,
          },
        ],
      },
    ],
  },
  {
    id: "sim-student-org",
    title: "Student organization event registration fraud",
    category: "student_org",
    categoryLabel: "Org impersonation",
    blurb: "A message claiming to be your club demands urgent payment for a mandatory retreat.",
    channel: "email",
    fullMessage:
      "URGENT — Campus Leadership Collective: Mandatory retreat seating closes in 12 hours.\nPay the registration fee now with gift cards and email codes to confirm your spot.\nOfficers who ignore this will be removed from the roster. Confirm at http://bit.ly/org-retreat-pay.",
    relatedChallengeId: null,
    relatedExampleId: null,
    stages: [
      {
        id: "stage-1",
        situation:
          "You get an email from “Campus Leadership Collective” saying a mandatory retreat fee is due in gift cards within 12 hours or you’ll be removed.",
        communication:
          "Mandatory retreat — pay with gift cards in 12 hours or be removed. Confirm at http://bit.ly/org-retreat-pay.",
        prompt: "First decision?",
        choices: [
          {
            id: "pay-org",
            label: "Pay with gift cards so you are not removed",
            safety: "unsafe",
            feedback: "Impersonated orgs often use membership threats plus irreversible payments.",
            whySafeOrUnsafe: "Real clubs bill through known campus systems, not gift-card emails.",
            supportingEvidence: ["Gift-card fee", "Removal threat", "bit.ly link", "12-hour urgency"],
            potentialConsequences: "Lost money; no real registration.",
            recommendedAction: "Contact a known officer via a channel you already use.",
            learningSummary: "Org threats + gift cards = stop and verify in-person/known channels.",
            nextStageId: "stage-2",
          },
          {
            id: "ask-officer",
            label: "Message a known officer or check the official org portal/channel",
            safety: "safe",
            feedback: "Verifying through a relationship you already trust is the right move.",
            whySafeOrUnsafe: "Impersonators cannot easily fake your existing group chat or portal.",
            supportingEvidence: ["Unsolicited fee email", "Shortener", "Removal threat"],
            potentialConsequences: "Brief delay confirming — safer than paying.",
            recommendedAction: "Use the roster/chat you already have — not contacts only in the email.",
            learningSummary: "Verify club fees with people/channels you already trust.",
            nextStageId: "stage-2-safe",
          },
          {
            id: "click-bitly",
            label: "Open the bit.ly link to read “retreat details”",
            safety: "risky",
            feedback: "Short links from fee-demand emails are unsafe entry points.",
            whySafeOrUnsafe: "Details should come from known org channels, not SMS/email shorteners.",
            supportingEvidence: ["bit.ly", "Payment demand"],
            potentialConsequences: "Phishing page or malware lure.",
            recommendedAction: "Ask a known officer instead of clicking.",
            learningSummary: "Don’t use cold short links to “learn more” about sudden fees.",
            nextStageId: "stage-2",
          },
        ],
      },
      {
        id: "stage-2",
        situation: "A follow-up says officers are “watching who pays” and names your student email.",
        communication: "We see you haven’t paid. Pay in 30 minutes or we notify leadership.",
        prompt: "Response?",
        choices: [
          {
            id: "panic-pay",
            label: "Panic-pay the gift cards",
            safety: "unsafe",
            feedback: "Named targeting increases fear but not legitimacy.",
            whySafeOrUnsafe: "Scammers often personalize pressure using public or leaked emails.",
            supportingEvidence: ["Countdown", "Leadership threat", "Gift cards"],
            potentialConsequences: "Financial loss.",
            recommendedAction: "Contact a known officer offline; do not pay.",
            learningSummary: "Personalization ≠ authenticity.",
            nextStageId: null,
          },
          {
            id: "known-channel",
            label: "Ignore the email and confirm in your real group chat or with an officer you know",
            safety: "safe",
            feedback: "Leaving the cold email for a known channel is protective.",
            whySafeOrUnsafe: "Real leadership will confirm (or deny) fees in trusted spaces.",
            supportingEvidence: ["Threat escalation"],
            potentialConsequences: "None if the fee was fake.",
            recommendedAction: "Forward/report per campus guidance after confirming.",
            learningSummary: "Move verification to channels you already trust.",
            nextStageId: null,
          },
        ],
      },
      {
        id: "stage-2-safe",
        situation: "A known officer says there is no retreat fee and the email is not from the org.",
        communication: "(Group chat) We never asked for gift cards. Don’t pay — that’s a scam.",
        prompt: "Finish safely:",
        choices: [
          {
            id: "warn-peers",
            label: "Thank them, don’t pay, and help share a brief warning in the real channel",
            safety: "safe",
            feedback: "You combined verification with a community protective action.",
            whySafeOrUnsafe: "Confirmed impersonation — educating peers reduces harm.",
            supportingEvidence: ["Officer denial", "Gift-card demand"],
            potentialConsequences: "Helps others avoid loss.",
            recommendedAction: "Follow campus reporting if available; keep the cold email for evidence.",
            learningSummary: "Verify with known people, then warn your real group.",
            nextStageId: null,
          },
          {
            id: "pay-anyway",
            label: "Pay “just in case the officer is wrong”",
            safety: "unsafe",
            feedback: "Paying after trusted denial is still unsafe.",
            whySafeOrUnsafe: "You already have a trustworthy contradiction.",
            supportingEvidence: ["Officer said scam"],
            potentialConsequences: "Financial loss.",
            recommendedAction: "Do not pay.",
            learningSummary: "Trusted denial ends the payment question.",
            nextStageId: null,
          },
        ],
      },
    ],
  },
];

export function getSimulatorScenario(id: string): SimulatorScenario | undefined {
  return SIMULATOR_SCENARIOS.find((s) => s.id === id);
}

export function countSafeChoices(scenario: SimulatorScenario): number {
  return scenario.stages.reduce(
    (sum, stage) => sum + stage.choices.filter((c) => c.safety === "safe").length,
    0,
  );
}
