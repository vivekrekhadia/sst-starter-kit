# Design Document

## Overview

This template provides a production-ready starting point for SST-based full-stack projects. It combines an SST v3 infrastructure layer with a Next.js 14 (App Router) web application, AWS Cognito for authentication, and a simple HTTP API — all wired together with proper TypeScript configuration and a monorepo workspace layout.

The goal is a clone-and-go experience: a developer copies this template, updates the app name, and has a working authenticated web app deployable to AWS in minutes.

---

## Architecture

```mermaid
graph TD
    subgraph AWS
        Cognito[AWS Cognito\nUser Pool + App Client]
        API[SST API\nAWS Lambda + API Gateway]
    end

    subgraph Monorepo
        Web[packages/web\nNext.js 14 App Router]
        Core[packages/core\nShared utilities / types]
        Infra[infra/\nSST stacks]
    end

    Web -->|Auth calls| Cognito
    Web -->|HTTP requests with JWT| API
    Infra -->|Provisions| Cognito
    Infra -->|Provisions| API
    Infra -->|Injects env vars| Web
    Web --> Core
    API --> Core
```

### Key decisions

- SST v3 with the `aws` provider — uses Pulumi under the hood for resource provisioning.
- Next.js App Router with TypeScript — modern routing, server components where suitable.
- `amazon-cognito-identity-js` for Cognito interaction on the client — lightweight, no Amplify dependency.
- Auth state managed via React Context + local storage persistence (Cognito SDK handles token storage natively).
- Route protection via Next.js middleware (`middleware.ts`) — evaluated at the edge before page render, preventing content flash.
- npm workspaces for the monorepo — keeps the toolchain simple.

---

## Components and Interfaces

### Monorepo structure

```
/
├── sst.config.ts               # SST app config
├── package.json                # Root workspace config
├── tsconfig.json               # Root TS config (base)
│
├── infra/
│   ├── api.ts                  # SST API stack (Lambda + API Gateway)
│   └── auth.ts                 # SST Cognito stack (User Pool + App Client)
│
└── packages/
    ├── core/
    │   ├── package.json
    │   └── src/
    │       └── index.ts        # Shared types / utilities
    │
    └── web/
        ├── package.json
        ├── next.config.ts
        ├── tsconfig.json
        ├── middleware.ts        # Route protection middleware
        └── src/
            ├── app/
            │   ├── layout.tsx
            │   ├── page.tsx               # Root → redirect to /dashboard or /login
            │   ├── login/
            │   │   └── page.tsx           # Login page
            │   └── dashboard/
            │       └── page.tsx           # Protected dashboard
            ├── components/
            │   └── LogoutButton.tsx
            ├── context/
            │   └── AuthContext.tsx        # Auth state provider
            └── lib/
                ├── auth.ts               # Cognito SDK helpers (login, logout, getSession)
                └── api.ts                # API utility (fetch wrapper with auth token)
```

### SST stacks (`infra/`)

**`infra/auth.ts`** — defines the Cognito User Pool and App Client.

```ts
// Exports: userPoolId, userPoolClientId
```

**`infra/api.ts`** — defines a Lambda-backed HTTP API with one example route.

```ts
// GET /hello — returns { message: "Hello from SST" }
// Linked to the Cognito User Pool for future authorizer attachment
```

**`sst.config.ts`** — wires the stacks and injects outputs as environment variables into the Next.js site resource.

### Next.js application (`packages/web/`)

**`middleware.ts`**

- Runs on every request to protected paths (matcher: `/dashboard/:path*`).
- Reads the Cognito `idToken` from cookies.
- Redirects unauthenticated requests to `/login`.
- Redirects authenticated requests to `/login` away to `/dashboard`.

**`src/context/AuthContext.tsx`**

- Wraps the app, exposes `{ user, login, logout, loading }`.
- On mount, calls `getCurrentUser()` from `lib/auth.ts` to restore session.

**`src/lib/auth.ts`**

- Wraps `amazon-cognito-identity-js` to expose:
  - `login(email, password): Promise<CognitoUser>`
  - `logout(): void`
  - `getCurrentSession(): Promise<CognitoUserSession | null>`
  - `getCurrentUser(): CognitoUser | null`

**`src/lib/api.ts`**

- Exports an `apiFetch(path, options)` helper.
- Retrieves the current JWT `idToken` from the Cognito session and attaches it as a `Bearer` token in the `Authorization` header.

---

## Data Models

### Auth state (in-memory, via Context)

```ts
interface AuthUser {
  email: string;
  sub: string; // Cognito user ID
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}
```

### API response (example)

```ts
interface HelloResponse {
  message: string;
}
```

### Environment variables (injected by SST into Next.js)

```
NEXT_PUBLIC_COGNITO_USER_POOL_ID=
NEXT_PUBLIC_COGNITO_CLIENT_ID=
NEXT_PUBLIC_API_URL=
```

---

## Error Handling

| Scenario                       | Handling                                                                                                             |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Invalid Cognito credentials    | Catch `NotAuthorizedException`, display "Invalid email or password" on login form. Email field preserved.            |
| User not confirmed             | Catch `UserNotConfirmedException`, display "Please verify your email before logging in."                             |
| Cognito token expired          | `getCurrentSession()` calls `refreshSession()` internally; on failure, clears local state and redirects to `/login`. |
| API request fails (non-auth)   | `apiFetch` throws with the HTTP status and body; callers handle and surface errors in the UI.                        |
| API request unauthorized (401) | `apiFetch` detects 401, clears session, redirects to `/login`.                                                       |
| SST provisioning failure       | SST/Pulumi surfaces errors at deploy time with resource names; no special app-level handling needed.                 |

---

## Testing Strategy

Given this is a project template, the testing setup is intentionally minimal but demonstrates the pattern for consumers to extend.

- Unit tests with **Vitest** for `lib/auth.ts` helpers and `lib/api.ts` fetch utility.
- A basic render test for the `LoginPage` component using **React Testing Library** to verify form elements are present.
- No E2E tests included in the base template (consumers can add Playwright or Cypress).
- Test files colocated under `packages/web/src/__tests__/`.
