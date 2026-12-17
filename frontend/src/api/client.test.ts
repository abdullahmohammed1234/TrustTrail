import { afterEach, describe, expect, it, vi } from "vitest";
import { getApiBaseUrl, investigate } from "./client";
import { ApiClientError } from "./types";

describe("api client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("strips trailing slash from base URL", () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://127.0.0.1:5000/");
    expect(getApiBaseUrl()).toBe("http://127.0.0.1:5000");
  });

  it("posts investigate payload and returns JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        contractVersion: "2026-12-16.0",
        investigationId: "id-1",
        analyzedAt: "2026-12-17T00:00:00Z",
        mode: "message",
        input: { channel: "sms", messageLength: 12, urlProvided: false },
        severity: "high",
        riskScore: 70,
        summary: "Indicators present.",
        disclaimer: "disclaimer",
        highlightEncoding: "unicode-codepoint",
        breakdown: { base: 0, contributions: [], capsApplied: [], finalScore: 70 },
        findings: [],
        highlights: [],
        urls: [],
        recommendations: [],
        techniques: [],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await investigate({
      mode: "message",
      message: "reply with your password",
      channel: "sms",
    });

    expect(result.riskScore).toBe(70);
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/api/investigate");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({
      mode: "message",
      message: "reply with your password",
      channel: "sms",
    });
  });

  it("maps API validation errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid investigation request",
            details: [{ field: "url", issue: "scheme must be http or https" }],
          },
        }),
      }),
    );

    await expect(investigate({ mode: "url", url: "javascript:alert(1)" })).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
      status: 400,
    });
  });

  it("maps network failures", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    );

    await expect(
      investigate({ mode: "message", message: "hello" }),
    ).rejects.toBeInstanceOf(ApiClientError);
  });

  it("rejects malformed success payloads", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ severity: "high" }),
      }),
    );

    await expect(
      investigate({ mode: "message", message: "hello" }),
    ).rejects.toMatchObject({ code: "INTERNAL_ERROR" });
  });

  it("maps rate limit errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        json: async () => ({
          error: {
            code: "RATE_LIMITED",
            message: "Too many investigation requests. Please wait and try again.",
            details: [],
          },
        }),
      }),
    );

    await expect(
      investigate({ mode: "message", message: "hello" }),
    ).rejects.toMatchObject({ code: "RATE_LIMITED", status: 429 });
  });
});

