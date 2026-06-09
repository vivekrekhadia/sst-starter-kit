import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock aws-amplify/auth before importing lib/auth
vi.mock("aws-amplify/auth", () => ({
  signIn: vi.fn(),
  signOut: vi.fn(),
  fetchAuthSession: vi.fn(),
  getCurrentUser: vi.fn(),
}));

import * as amplifyAuth from "aws-amplify/auth";
import { login, logout, getCurrentSession, getCurrentUser } from "../lib/auth";

const mockSignIn = amplifyAuth.signIn as ReturnType<typeof vi.fn>;
const mockSignOut = amplifyAuth.signOut as ReturnType<typeof vi.fn>;
const mockFetchAuthSession = amplifyAuth.fetchAuthSession as ReturnType<typeof vi.fn>;
const mockGetCurrentUser = amplifyAuth.getCurrentUser as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("login", () => {
  it("calls signIn with the correct credentials", async () => {
    mockSignIn.mockResolvedValue({});
    await login("user@example.com", "password123");
    expect(mockSignIn).toHaveBeenCalledWith({ username: "user@example.com", password: "password123" });
  });

  it("propagates errors from signIn", async () => {
    mockSignIn.mockRejectedValue(new Error("Incorrect username or password."));
    await expect(login("user@example.com", "wrong")).rejects.toThrow("Incorrect username or password.");
  });
});

describe("logout", () => {
  it("calls signOut", async () => {
    mockSignOut.mockResolvedValue(undefined);
    await logout();
    expect(mockSignOut).toHaveBeenCalledOnce();
  });
});

describe("getCurrentSession", () => {
  it("returns the session when tokens are present", async () => {
    const fakeSession = { tokens: { idToken: { toString: () => "fake-token" } } };
    mockFetchAuthSession.mockResolvedValue(fakeSession);

    const session = await getCurrentSession();
    expect(session).toBe(fakeSession);
  });

  it("returns null when there are no tokens", async () => {
    mockFetchAuthSession.mockResolvedValue({ tokens: undefined });
    const session = await getCurrentSession();
    expect(session).toBeNull();
  });

  it("returns null when fetchAuthSession throws", async () => {
    mockFetchAuthSession.mockRejectedValue(new Error("No auth"));
    const session = await getCurrentSession();
    expect(session).toBeNull();
  });
});

describe("getCurrentUser", () => {
  it("returns email and sub from the session payload", async () => {
    mockGetCurrentUser.mockResolvedValue({ userId: "user-123", username: "user@example.com" });
    mockFetchAuthSession.mockResolvedValue({
      tokens: { idToken: { payload: { email: "user@example.com" }, toString: () => "tok" } },
    });

    const user = await getCurrentUser();
    expect(user).toEqual({ email: "user@example.com", sub: "user-123" });
  });

  it("returns null when the user is not authenticated", async () => {
    mockGetCurrentUser.mockRejectedValue(new Error("Not signed in"));
    const user = await getCurrentUser();
    expect(user).toBeNull();
  });
});
