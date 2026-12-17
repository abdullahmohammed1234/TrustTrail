import { cleanup, render, screen, waitFor } from "@testing-library/react";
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

function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

async function waitForApiOnline() {
  await waitFor(() => {
    expect(screen.getAllByText(/online/i).length).toBeGreaterThan(0);
  });
}

function submitButton() {
  return screen.getByRole("button", { name: /^investigate$/i });
}

describe("marketing and routing", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("renders landing page with primary CTA", () => {
    renderApp("/");
    expect(
      screen.getByRole("heading", { name: /don't just detect suspicious messages/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /investigate a message/i })).toHaveAttribute(
      "href",
      "/investigate",
    );
  });

  it("opens product and methodology pages", async () => {
    const user = userEvent.setup();
    renderApp("/");
    const marketing = screen.getByRole("navigation", { name: /marketing/i });
    await user.click(marketing.querySelector('a[href="/product"]')!);
    expect(screen.getByRole("heading", { name: /what trusttrail actually does/i })).toBeInTheDocument();
    const marketing2 = screen.getByRole("navigation", { name: /marketing/i });
    await user.click(marketing2.querySelector('a[href="/how-it-works"]')!);
    expect(screen.getByRole("heading", { name: /how trusttrail investigates/i })).toBeInTheDocument();
  });

  it("opens privacy and about pages", async () => {
    const user = userEvent.setup();
    renderApp("/privacy");
    expect(screen.getByRole("heading", { name: /what trusttrail processes/i })).toBeInTheDocument();
    const marketing = screen.getByRole("navigation", { name: /marketing/i });
    await user.click(marketing.querySelector('a[href="/about"]')!);
    expect(
      screen.getByRole("heading", { name: /built for student digital self-defense/i }),
    ).toBeInTheDocument();
  });
});

describe("two-stage investigation UX", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("renders workspace and navigates to report after investigate", async () => {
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

    renderApp("/investigate");
    expect(screen.getByRole("heading", { name: /check a message or url/i })).toBeInTheDocument();
    await waitForApiOnline();

    await user.click(screen.getByRole("button", { name: /fake account suspension/i }));
    await user.click(submitButton());

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /what trusttrail found/i })).toBeInTheDocument();
    });
    expect(screen.getByText("72")).toBeInTheDocument();
    expect(screen.getByRole("tablist")).toBeInTheDocument();
    expect(screen.getByText(/before you act/i)).toBeInTheDocument();
  });

  it("preserves report when returning to workspace and reopening", async () => {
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

    renderApp("/investigate");
    await waitForApiOnline();
    await user.click(screen.getByRole("button", { name: /campus newsletter/i }));
    await user.click(submitButton());
    await waitFor(() => screen.getByRole("heading", { name: /what trusttrail found/i }));

    await user.click(screen.getByRole("link", { name: /back to investigate/i }));
    expect(screen.getByRole("heading", { name: /check a message or url/i })).toBeInTheDocument();
    expect(screen.getByText(/previous report available/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /open report/i }));
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /what trusttrail found/i })).toBeInTheDocument();
    });
  });

  it("switches report tabs including learn and technical", async () => {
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

    renderApp("/investigate");
    await waitForApiOnline();
    await user.click(screen.getByRole("button", { name: /fake account suspension/i }));
    await user.click(submitButton());
    await waitFor(() => screen.getByRole("tablist"));

    expect(screen.getByRole("heading", { name: /observed signal → safer response/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /open full impact trail/i }));
    expect(screen.getByTestId("evidence-impact-trail")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /from observed signal to safer response/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /learn/i }));
    expect(screen.getByRole("heading", { name: /techniques explained/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^credential harvesting$/i })).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /^act$/i }));
    expect(
      screen.getByRole("heading", { name: /investigate → understand → act/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/do not share passwords/i)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /transparency/i }));
    expect(
      screen.getByRole("heading", { name: /detection transparency center/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /technical/i }));
    expect(screen.getByRole("heading", { name: /score contributions/i })).toBeInTheDocument();
    expect(screen.getByText("credential_harvest.login_request")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /evidence/i }));
    expect(screen.getByText(/all findings/i)).toBeInTheDocument();
  });

  it("shows validation error for empty message", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, status: 200, json: async () => healthOk })),
    );

    renderApp("/investigate");
    await waitForApiOnline();
    await user.click(submitButton());
    expect(screen.getByRole("alert")).toHaveTextContent(/enter a message/i);
  });

  it("redirects /report to investigate when no result exists", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, status: 200, json: async () => healthOk })),
    );
    renderApp("/report");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /check a message or url/i })).toBeInTheDocument();
    });
  });

  it("supports URL mode and surfaces API failures", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).endsWith("/api/health")) {
        return { ok: true, status: 200, json: async () => healthOk };
      }
      throw new TypeError("Failed to fetch");
    });
    vi.stubGlobal("fetch", fetchMock);

    renderApp("/investigate");
    await waitForApiOnline();
    await user.click(screen.getByRole("button", { name: /^url$/i }));
    await user.type(screen.getByLabelText(/suspicious url/i), "http://192.0.2.9/login");
    await user.click(submitButton());

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/could not complete/i);
    });
    expect(screen.getByText(/Cannot reach the TrustTrail API/i)).toBeInTheDocument();
  });

  it("shows expandable finding evidence on evidence tab", async () => {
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

    renderApp("/investigate");
    await waitForApiOnline();
    await user.click(screen.getByRole("button", { name: /fake account suspension/i }));
    await user.click(submitButton());
    await waitFor(() => screen.getByRole("tablist"));
    await user.click(screen.getByRole("tab", { name: /evidence/i }));

    const findingBtn = screen.getByRole("button", {
      name: /credential or verification secret requested/i,
    });
    if (findingBtn.getAttribute("aria-expanded") !== "true") {
      await user.click(findingBtn);
    }
    expect(findingBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/password/i, { selector: ".text-emerald" })).toBeInTheDocument();
    await user.click(findingBtn);
    expect(findingBtn).toHaveAttribute("aria-expanded", "false");
  });
});
