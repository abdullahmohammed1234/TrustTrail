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

export const EXAMPLE_SCENARIOS: ExampleScenario[] = [
  {
    id: "benign",
    title: "Campus newsletter",
    description: "Benign announcement — expect few or no indicators.",
    mode: "message",
    channel: "email",
    message:
      "Campus Events Weekly: Join the library study meetup on Thursday at 5pm in Room 210.\nRSVP on the official student portal when you have time. No action required today.",
  },
  {
    id: "suspicious",
    title: "Fake financial-aid SMS",
    description: "Urgency + shortener + password request.",
    mode: "message",
    channel: "sms",
    message:
      "FINANCIAL AID OFFICE: Your aid package is on hold. Act now within 24 hours or your account will be suspended.\nVerify immediately at http://bit.ly/finaid-help and reply with your password to restore access.",
  },
  {
    id: "critical",
    title: "Gift-card + portal phish",
    description: "Credential + payment + brand lookalike cluster.",
    mode: "message",
    channel: "sms",
    message:
      "This is the IT Help Desk. Your student portal will be locked today.\nPay your tuition exception fee with gift cards and send your portal password plus OTP now.\nVisit http://secure-microsoft-login.tk/studentportal/login to continue.",
  },
  {
    id: "emoji",
    title: "Emoji urgency (Unicode)",
    description: "Astral emoji before matched phrases — tests highlight offsets.",
    mode: "message",
    channel: "sms",
    message:
      "🚨 URGENT: Act now within 24 hours and reply with your password to keep your portal open.",
  },
  {
    id: "url-ip",
    title: "IP-literal URL",
    description: "URL-only structural analysis — no page fetch.",
    mode: "url",
    url: "http://192.0.2.9/login",
  },
];

export const MAX_MESSAGE_CHARS = 8000;
export const MAX_URL_CHARS = 2048;
