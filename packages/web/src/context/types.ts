export interface AuthUser {
  email: string;
  sub: string;
}

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  pendingConfirmationEmail: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string) => Promise<{ nextStep: string }>;
  confirmRegister: (email: string, code: string) => Promise<void>;
  dismissError: () => void;
}
