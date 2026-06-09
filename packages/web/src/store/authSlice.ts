import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import {
  login as authLogin,
  logout as authLogout,
  getCurrentUser,
  register as authRegister,
  confirmRegistration,
} from "@/lib/auth";

export interface AuthUser {
  email: string;
  sub: string;
}

export interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  pendingConfirmationEmail: string | null;
}

const initialState: AuthState = {
  user: null,
  loading: true,
  error: null,
  pendingConfirmationEmail: null,
};

/** Restore session on app mount (Requirement 5.2, 5.3). */
export const restoreSession = createAsyncThunk("auth/restoreSession", async () => {
  return await getCurrentUser();
});

/** Sign in with email + password (Requirement 4.1). */
export const loginThunk = createAsyncThunk(
  "auth/login",
  async ({ email, password }: { email: string; password: string }) => {
    await authLogin(email, password);
    const user = await getCurrentUser();
    if (!user) throw new Error("Login succeeded but could not retrieve user.");
    return user;
  },
);

/** Sign out and clear local state (Requirement 4.2). */
export const logoutThunk = createAsyncThunk("auth/logout", async () => {
  await authLogout();
});

/** Register a new user with email + password. */
export const registerThunk = createAsyncThunk(
  "auth/register",
  async ({ email, password }: { email: string; password: string }) => {
    return await authRegister(email, password);
  },
);

/** Confirm registration with the emailed verification code. */
export const confirmRegisterThunk = createAsyncThunk(
  "auth/confirmRegister",
  async ({ email, code }: { email: string; code: string }) => {
    await confirmRegistration(email, code);
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // restoreSession
    builder
      .addCase(restoreSession.pending, (state) => {
        state.loading = true;
      })
      .addCase(restoreSession.fulfilled, (state, action: PayloadAction<AuthUser | null>) => {
        state.user = action.payload;
        state.loading = false;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null;
        state.loading = false;
      });

    // loginThunk
    builder
      .addCase(loginThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action: PayloadAction<AuthUser>) => {
        state.user = action.payload;
        state.loading = false;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Login failed.";
      });

    // logoutThunk
    builder.addCase(logoutThunk.fulfilled, (state) => {
      state.user = null;
      state.loading = false;
    });

    // registerThunk
    builder
      .addCase(registerThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.loading = false;
        // If Cognito requires email confirmation, store the email for the confirm step
        if (action.payload.nextStep === "CONFIRM_SIGN_UP") {
          state.pendingConfirmationEmail = action.meta.arg.email;
        }
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Registration failed.";
      });

    // confirmRegisterThunk
    builder
      .addCase(confirmRegisterThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(confirmRegisterThunk.fulfilled, (state) => {
        state.loading = false;
        state.pendingConfirmationEmail = null;
      })
      .addCase(confirmRegisterThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Confirmation failed.";
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
