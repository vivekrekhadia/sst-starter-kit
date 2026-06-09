import {
  signIn,
  signOut,
  signUp,
  confirmSignUp,
  fetchAuthSession,
  getCurrentUser as amplifyGetCurrentUser,
  type AuthSession,
} from "aws-amplify/auth";

export interface AuthUser {
  email: string;
  sub: string;
}

/**
 * Sign up a new user with email + password via Amplify Auth (Cognito).
 * Returns whether the next step requires email confirmation.
 */
export async function register(email: string, password: string): Promise<{ nextStep: string }> {
  const { nextStep } = await signUp({ username: email, password, options: { userAttributes: { email } } });
  return { nextStep: nextStep.signUpStep };
}

/**
 * Confirm a sign-up with the verification code sent to the user's email.
 */
export async function confirmRegistration(email: string, code: string): Promise<void> {
  await confirmSignUp({ username: email, confirmationCode: code });
}

/**
 * Sign in with email + password via Amplify Auth (Cognito).
 * Amplify persists tokens in localStorage automatically (Requirement 5.1).
 */
export async function login(email: string, password: string): Promise<void> {
  await signIn({ username: email, password });
}

/**
 * Sign out the current user and clear local session tokens.
 */
export async function logout(): Promise<void> {
  await signOut();
}

/**
 * Fetch the current Amplify session and return it, or null if unauthenticated.
 * Amplify handles silent token refresh automatically (Requirement 5.3).
 */
export async function getCurrentSession(): Promise<AuthSession | null> {
  try {
    const session = await fetchAuthSession();
    if (!session.tokens?.idToken) return null;
    return session;
  } catch {
    return null;
  }
}

/**
 * Return the current authenticated user's email + sub, or null if not signed in.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cognitoUser = await amplifyGetCurrentUser();
    const session = await fetchAuthSession();
    const payload = session.tokens?.idToken?.payload;
    return {
      email: (payload?.["email"] as string) ?? cognitoUser.username,
      sub: cognitoUser.userId,
    };
  } catch {
    return null;
  }
}
