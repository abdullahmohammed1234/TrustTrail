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
    description: "Fake university account lockout demanding portal credentials.",
    mode: "message",
    channel: "sms",
    message:
      "UNIVERSITY IT DESK: Your student account will be suspended within 24 hours due to unusual login activity.\nAct now and reply with your portal password and OTP to keep access. Verify immediately at http://bit.ly/campus-verify.",
  },
  {
    id: "scholarship-fee",
    title: "Fake scholarship fee",
    description: "Scholarship bait requiring a processing fee via gift cards.",
    mode: "message",
    channel: "email",
    message:
      "Congratulations! You have been selected for a guaranteed scholarship award.\nTo release funds, pay a processing fee with gift cards today and send the codes to this inbox.\nComplete verification at http://tinyurl.com/scholar-claim before your award expires.",
  },
  {
    id: "internship-bank",
    title: "Fraudulent internship",
    description: "Remote internship offer requesting banking details over chat.",
    mode: "message",
    channel: "chat",
    message:
      "Hi! We are hiring student interns for a remote research role starting this week.\nTo set up payroll, reply with your bank routing and account numbers plus your student ID.\nAct now — slots close within 24 hours.",
  },
  {
    id: "marketplace",
    title: "Marketplace payment scam",
    description: "Off-platform payment request for a campus marketplace sale.",
    mode: "message",
    channel: "chat",
    message:
      "I want your textbooks listed on the campus marketplace. Do not use the site checkout.\nSend gift cards for the full amount now and I will arrange pickup immediately.\nReply with the card codes so we can finish today.",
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
