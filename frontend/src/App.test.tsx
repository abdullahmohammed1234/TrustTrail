import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";

const healthOk = {
  status: "ok",
  version: "0.1.0",
  service: "trusttrail-api",
};

const investigateOk = {
  contractVersion: "2026-12-16.0",
  investigationId: "test-id",
  analyzedAt: "2026-12-17T00:00:00Z",
  mode: "message",
  input: { channel: "sms", messageLength: 40, urlProvided: false },
  severity: "high",
  riskScore: 72,
  summary: "Multiple indicators consistent with credential harvesting were detected.",
  disclaimer: "TrustTrail highlights suspicious indicators for educational purposes.",
  highlightEncoding: "unicode-codepoint",
  breakdown: {
    base: 0,
    contributions: [
      {
        findingId: "credential_harvest.login_request#0",
        ruleId: "credential_harvest.login_request",
        points: 22,
      },
    ],
    capsApplied: [],
    finalScore: 72,
  },
  findings: [
    {
      id: "credential_harvest.login_request#0",
      ruleId: "credential_harvest.login_request",
      category: "credential_harvest",
      title: "Credential or verification secret requested",
      severityHint: "high",
      confidence: "high",
      explanation: "The message asks for login secrets.",
      technique: "credential_harvesting",
      weight: 22,
      evidence: [
        {
          kind: "text_span",
          source: "message",
          start: 0,
          end: 8,
          quote: "password",
        },
      ],
    },
  ],
  highlights: [
    {
      start: 0,
      end: 8,
      findingId: "credential_harvest.login_request#0",
      category: "credential_harvest",
    },
  ],
  urls: [],
  recommendations: [
    {
      id: "rec.no_credentials",
      priority: 1,
      text: "Do not enter passwords from this message.",
    },
  ],
  techniques: [
    {
      key: "credential_harvesting",
      title: "Credential harvesting",
      summary: "Attackers ask you to verify an account to steal passwords.",
    },
  ],
};

async function waitForApiOnline() {
  await waitFor(() => {
    expect(screen.getAllByText(/API online/i).length).toBeGreaterThan(0);
  });
}

function submitButton() {
  return screen.getByRole("button", { name: /^investigate$/i });
}

describe("App journeys", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("renders brand and investigates a message with mocked API", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/api/health")) {
        return {
          ok: true,
          status: 200,
          json: async () => healthOk,
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => investigateOk,
      };
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);

    expect(screen.getAllByText("TrustTrail").length).toBeGreaterThan(0);
    await waitForApiOnline();

    await user.click(screen.getByRole("button", { name: /fake financial-aid sms/i }));
    await user.click(submitButton());

    await waitFor(() => {
      expect(screen.getByText(/Heuristic risk score/i)).toBeInTheDocument();
    });
    expect(screen.getByText("72")).toBeInTheDocument();
    expect(
      screen.getByText(/Credential or verification secret requested/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Do not enter passwords from this message/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^Credential harvesting$/i })).toBeInTheDocument();
  });

  it("shows validation error when investigating empty message", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => healthOk,
      })),
    );

    render(<App />);
    await waitForApiOnline();
    await user.click(submitButton());
    expect(screen.getByRole("alert")).toHaveTextContent(/enter a message/i);
  });

  it("supports URL mode request construction", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/api/health")) {
        return { ok: true, status: 200, json: async () => healthOk };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          ...investigateOk,
          mode: "url",
          input: { channel: null, messageLength: 0, urlProvided: true },
          highlights: [],
          findings: [],
          urls: [
            {
              raw: "http://192.0.2.9/login",
              normalized: "http://192.0.2.9/login",
              parseOk: true,
              scheme: "http",
              host: "192.0.2.9",
              registrableDomain: "192.0.2.9",
              path: "/login",
              queryKeys: [],
              flags: ["non_https", "ip_host"],
              findings: [],
            },
          ],
        }),
      };
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);
    await waitForApiOnline();

    await user.click(screen.getByRole("button", { name: /^url$/i }));
    await user.type(screen.getByLabelText(/suspicious url/i), "http://192.0.2.9/login");
    await user.click(submitButton());

    await waitFor(() => {
      expect(screen.getByText(/URL structural analysis/i)).toBeInTheDocument();
    });

    const investigateCall = fetchMock.mock.calls.find(([u]) =>
      String(u).includes("/api/investigate"),
    );
    expect(investigateCall).toBeTruthy();
    const body = JSON.parse(String((investigateCall?.[1] as RequestInit).body));
    expect(body).toEqual({
      mode: "url",
      url: "http://192.0.2.9/login",
      channel: "sms",
    });
  });

  it("surfaces rate limit errors from the API", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).endsWith("/api/health")) {
          return { ok: true, status: 200, json: async () => healthOk };
        }
        return {
          ok: false,
          status: 429,
          json: async () => ({
            error: {
              code: "RATE_LIMITED",
              message: "Too many investigation requests. Please wait and try again.",
              details: [],
            },
          }),
        };
      }),
    );

    render(<App />);
    await waitForApiOnline();
    await user.click(screen.getByRole("button", { name: /campus newsletter/i }));
    await user.click(submitButton());

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/could not complete/i);
    });
    expect(screen.getByText(/Too many investigation requests/i)).toBeInTheDocument();
  });

  it("surfaces API unreachable errors", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).endsWith("/api/health")) {
          return { ok: true, status: 200, json: async () => healthOk };
        }
        throw new TypeError("Failed to fetch");
      }),
    );

    render(<App />);
    await waitForApiOnline();
    await user.click(screen.getByRole("button", { name: /campus newsletter/i }));
    await user.click(submitButton());

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/could not complete/i);
    });
    expect(screen.getByText(/Cannot reach the TrustTrail API/i)).toBeInTheDocument();
  });
});
