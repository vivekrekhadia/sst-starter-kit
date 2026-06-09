import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Mock lib/auth so we control session state
vi.mock("../lib/auth", () => ({
  getCurrentSession: vi.fn(),
  logout: vi.fn(),
}));

import { getCurrentSession, logout } from "../lib/auth";
import { apiFetch } from "../lib/api";

const mockGetCurrentSession = getCurrentSession as ReturnType<typeof vi.fn>;
const mockLogout = logout as ReturnType<typeof vi.fn>;

const originalLocation = window.location;

beforeEach(() => {
  vi.clearAllMocks();
  Object.defineProperty(window, "location", { writable: true, value: { href: "" } });
});

afterEach(() => {
  Object.defineProperty(window, "location", { writable: true, value: originalLocation });
});

describe("apiFetch", () => {
  it("attaches Bearer token from the current session", async () => {
    const fakeToken = "fake-jwt-token";
    mockGetCurrentSession.mockResolvedValue({
      tokens: { idToken: { toString: () => fakeToken } },
    });

    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(new Response("{}", { status: 200 }));

    await apiFetch("/hello");

    const [, options] = fetchSpy.mock.calls[0];
    expect((options?.headers as Record<string, string>)["Authorization"]).toBe(`Bearer ${fakeToken}`);
  });

  it("omits Authorization header when there is no session", async () => {
    mockGetCurrentSession.mockResolvedValue(null);

    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(new Response("{}", { status: 200 }));

    await apiFetch("/hello");

    const [, options] = fetchSpy.mock.calls[0];
    expect((options?.headers as Record<string, string>)["Authorization"]).toBeUndefined();
  });

  it("calls logout and redirects to /login on 401", async () => {
    mockGetCurrentSession.mockResolvedValue(null);
    mockLogout.mockResolvedValue(undefined);

    vi.spyOn(global, "fetch").mockResolvedValue(new Response(null, { status: 401 }));

    await apiFetch("/protected");

    expect(mockLogout).toHaveBeenCalledOnce();
    expect(window.location.href).toBe("/login");
  });

  it("returns the response for successful requests", async () => {
    mockGetCurrentSession.mockResolvedValue(null);

    vi.spyOn(global, "fetch").mockResolvedValue(new Response(JSON.stringify({ message: "Hello" }), { status: 200 }));

    const response = await apiFetch("/hello");
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.message).toBe("Hello");
  });
});
