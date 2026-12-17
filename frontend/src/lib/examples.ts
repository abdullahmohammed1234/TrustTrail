import type { Channel, InvestigationMode } from "../api/types";

export interface ExampleScenario {
  id: string;
  title: string;
  description: string;
  mode: InvestigationMode;
  channel?: Channel;
  message?: string;
  url?: string;
}

/**
 * Curated demo journey — synthetic student scenarios.
 * Investigation always hits the live Flask API; results are never hardcoded.
 */
export const EXAMPLE_SCENARIOS: ExampleScenario[] = [
  {
    id: "benign",
    title: "Campus newsletter",
    description: "Benign university announcement — expect few or no indicators.",
    mode: "message",
    channel: "email",
    message:
      "Campus Events Weekly: Join the library study meetup on Thursday at 5pm in Room 210.\nRSVP on the official student portal when you have time. No action required today.",
  },
  {
    id: "account-suspend",
    title: "Fake account suspension",
    description: "Synthetic campus IT lockout asking for portal credentials over SMS.",
    mode: "message",
    channel: "sms",
    message:
      "Campus IT notice: We detected unusual sign-in activity on your student account. Access may be limited within 24 hours.\nTo keep your portal open, reply with your password and the OTP we sent, then confirm at http://bit.ly/campus-verify.",
  },
  {
    id: "scholarship-fee",
    title: "Fake scholarship fee",
    description: "Unsolicited award that asks for a gift-card processing fee.",
    mode: "message",
    channel: "email",
    message:
      "Subject: Scholarship award follow-up\n\nYou have been selected for a guaranteed scholarship award based on your academic record.\nTo release funds, complete a small processing fee with gift cards today and email the codes to this address.\nFinish verification at http://tinyurl.com/scholar-claim before the award expires.",
  },
  {
    id: "internship-bank",
    title: "Fraudulent internship",
    description: "Remote internship chat that collects banking details before onboarding.",
    mode: "message",
    channel: "chat",
    message:
      "Hi — we’re hiring student interns for a remote research assistant role starting this week.\nHR asked me to collect payroll details early: please reply with your bank routing and account numbers plus your student ID.\nSlots close within 24 hours, so act soon if you’re interested.",
  },
  {
    id: "marketplace",
    title: "Marketplace payment scam",
    description: "Buyer steers a textbook sale off protected checkout into gift cards.",
    mode: "message",
    channel: "chat",
    message:
      "Still selling those textbooks on the campus marketplace? I can pick them up today.\nPlease don’t use the site checkout — it’s slower on my end. Send gift cards for the full amount and I’ll confirm pickup.\nReply with the card codes so we can finish today.",
  },
  {
    id: "url-ip",
    title: "IP-literal URL",
    description: "URL-only structural analysis — no page fetch.",
    mode: "url",
    url: "http://192.0.2.9/login",
  },
  {
    id: "emoji",
    title: "Emoji urgency",
    description: "Unicode/emoji before matched phrases — highlight offset sanity check.",
    mode: "message",
    channel: "sms",
    message:
      "🚨 URGENT: Act now within 24 hours and reply with your password to keep your portal open.",
  },
];

export const MAX_MESSAGE_CHARS = 8000;
export const MAX_URL_CHARS = 2048;
