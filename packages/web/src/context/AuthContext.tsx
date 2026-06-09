"use client";

import { createContext, useContext, useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "@/store";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  loginThunk,
  logoutThunk,
  restoreSession,
  clearError,
  registerThunk,
  confirmRegisterThunk,
} from "@/store/authSlice";
import type { AuthContextValue } from "./types";

export type { AuthContextValue };

const AuthContext = createContext<AuthContextValue | null>(null);

/** Inner component that has access to the Redux store. */
function AuthStateProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const { user, loading, error, pendingConfirmationEmail } = useAppSelector((s) => s.auth);

  // Requirement 5.2 / 5.3: restore persisted Amplify session on mount.
  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  async function login(email: string, password: string): Promise<void> {
    const result = await dispatch(loginThunk({ email, password }));
    if (loginThunk.rejected.match(result)) {
      throw new Error(result.error.message ?? "Login failed.");
    }
  }

  async function logout(): Promise<void> {
    await dispatch(logoutThunk());
  }

  async function register(email: string, password: string): Promise<{ nextStep: string }> {
    const result = await dispatch(registerThunk({ email, password }));
    if (registerThunk.rejected.match(result)) {
      throw new Error(result.error.message ?? "Registration failed.");
    }
    return result.payload as { nextStep: string };
  }

  async function confirmRegister(email: string, code: string): Promise<void> {
    const result = await dispatch(confirmRegisterThunk({ email, code }));
    if (confirmRegisterThunk.rejected.match(result)) {
      throw new Error(result.error.message ?? "Confirmation failed.");
    }
  }

  function dismissError() {
    dispatch(clearError());
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, error, pendingConfirmationEmail, login, logout, register, confirmRegister, dismissError }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** Top-level provider: wraps Redux store around the auth state provider. */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthStateProvider>{children}</AuthStateProvider>
    </Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
