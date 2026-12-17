import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";

const healthOk = {
  status: "ok",
  version: "0.1.0",
  service: "trusttrail-api",
};

const investigateOk = {
  contractVersion: "2026-12-16.0",
  investigationId: "academy-test",
  analyzedAt: "2026-12-17T00:00:00Z",
  mode: "message",
  input: { channel: "sms", messageLength: 40, urlProvided: false },
  severity: "high",
  riskScore: 84,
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
    finalScore: 84,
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
  highlights: [],
  urls: [],
  recommendations: [],
  techniques: [],
};

function renderApp(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("TrustTrail Academy", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("renders academy dashboard with challenges and safety resources", () => {
    renderApp("/academy");
    expect(
      screen.getByRole("heading", { name: /learn to recognize the threat before it happens/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /interactive challenges/i })).toBeInTheDocument();
    expect(screen.getByText(/fake university account suspension/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /student digital safety/i })).toBeInTheDocument();
    expect(screen.getByText(/session-only progress/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /interactive challenges/i }).closest("section"),
    ).toHaveTextContent(/signal comparison/i);
  });

  it("lets learners select answers and opens Signal Comparison", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith("/api/health")) {
          return { ok: true, status: 200, json: async () => healthOk };
        }
        return { ok: true, status: 200, json: async () => investigateOk };
      }),
    );

    renderApp("/academy/challenge/acct-suspend");
    expect(
      screen.getByRole("heading", { name: /fake university account suspension/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/spot the scam/i)).toBeInTheDocument();
    expect(screen.getByText(/unlock trusttrail signal comparison/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole("checkbox", { name: /asks for a portal password or otp/i }),
    );
    await user.click(
      screen.getByRole("checkbox", { name: /uses formal institutional wording/i }),
    );
    await user.click(screen.getByRole("button", { name: /compare with trusttrail/i }));

    const comparison = await screen.findByTestId("signal-comparison");
    expect(
      within(comparison).getByRole("heading", {
        name: /see what you noticed\. understand what the evidence revealed/i,
      }),
    ).toBeInTheDocument();
    expect(within(comparison).getByText("Spotted")).toBeInTheDocument();
    expect(within(comparison).getByText("Distractor")).toBeInTheDocument();
    expect(within(comparison).getAllByText("Missed").length).toBeGreaterThan(0);
    expect(
      screen.getByRole("heading", { name: /credential harvesting with urgency/i }),
    ).toBeInTheDocument();
  });

  it("displays real API findings beside pedagogical feedback", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).endsWith("/api/health")) {
          return { ok: true, status: 200, json: async () => healthOk };
        }
        return { ok: true, status: 200, json: async () => investigateOk };
      }),
    );

    renderApp("/academy/challenge/acct-suspend");
    await user.click(
      screen.getByRole("checkbox", { name: /asks for a portal password or otp/i }),
    );
    await user.click(screen.getByRole("button", { name: /compare with trusttrail/i }));

    const comparison = await screen.findByTestId("signal-comparison");
    await waitFor(() => {
      expect(within(comparison).getByText(/heuristic score 84\/100/i)).toBeInTheDocument();
    });
    expect(
      within(comparison).getByText(/credential or verification secret requested/i),
    ).toBeInTheDocument();
    expect(within(comparison).getByText(/“password”/i)).toBeInTheDocument();
    expect(within(comparison).getByText(/informational overlap/i)).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /next challenge/i }));
    expect(
      screen.getByRole("heading", { name: /fake scholarship processing fee/i }),
    ).toBeInTheDocument();

    const marketing = screen.getByRole("navigation", { name: /marketing/i });
    await user.click(within(marketing).getByRole("link", { name: /^academy$/i }));
    expect(screen.getByText(/completed this session/i)).toBeInTheDocument();
    expect(screen.getByTestId("session-recap")).toBeInTheDocument();
    expect(screen.getByText(/session-level learning activity/i)).toBeInTheDocument();
  });

  it("shows engine error without fabricating analysis success", async () => {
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

    renderApp("/academy/challenge/acct-suspend");
    await user.click(
      screen.getByRole("checkbox", { name: /short deadline forces quick action/i }),
    );
    await user.click(screen.getByRole("button", { name: /compare with trusttrail/i }));

    const comparison = await screen.findByTestId("signal-comparison");
    expect(within(comparison).getByRole("alert")).toHaveTextContent(
      /engine analysis unavailable/i,
    );
    expect(within(comparison).queryByText(/heuristic score/i)).not.toBeInTheDocument();
    expect(
      within(comparison).getByRole("heading", { level: 3, name: /^what you noticed$/i }),
    ).toBeInTheDocument();
  });

  it("resets session progress on a fresh app load", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, status: 200, json: async () => investigateOk })),
    );

    const { unmount } = renderApp("/academy/challenge/acct-suspend");
    await user.click(
      screen.getByRole("checkbox", { name: /asks for a portal password or otp/i }),
    );
    await user.click(screen.getByRole("button", { name: /compare with trusttrail/i }));
    await screen.findByTestId("signal-comparison");
    unmount();

    renderApp("/academy");
    expect(screen.queryByText(/completed this session/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /begin first challenge/i })).toBeInTheDocument();
  });

  it("exposes safety topics via expandable sections", async () => {
    const user = userEvent.setup();
    renderApp("/academy");
    const topic = screen.getByText(/^university account impersonation$/i);
    await user.click(topic);
    expect(screen.getByText(/your login secrets — or a foothold/i)).toBeInTheDocument();
    expect(
      screen.getAllByRole("heading", { name: /^before you respond$/i }).length,
    ).toBeGreaterThan(0);
  });
});
