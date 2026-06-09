import { getCurrentSession, logout } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

/**
 * Fetch wrapper that attaches the current Amplify JWT as a Bearer token.
 * On 401 responses, signs out and redirects to /login (Requirement 2.4).
 */
export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const session = await getCurrentSession();
  const token = session?.tokens?.idToken?.toString();

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers ?? {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (response.status === 401) {
    await logout();
    window.location.href = "/login";
  }

  return response;
}
