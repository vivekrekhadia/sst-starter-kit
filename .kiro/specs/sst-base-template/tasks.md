# Implementation Plan

- [x] 1. Set up monorepo structure and root configuration
  - Create root `package.json` with npm workspaces pointing to `packages/*`
  - Create root `tsconfig.json` as a base config extended by packages
  - Create `sst.config.ts` referencing the auth and api stacks
  - _Requirements: 1.1, 1.2, 1.3_

- [x] 2. Implement SST infrastructure stacks
- [x] 2.1 Create Cognito auth stack
  - Write `infra/auth.ts` defining a Cognito User Pool with email sign-in and a linked App Client
  - Export `userPoolId` and `userPoolClientId` as SST config values
  - _Requirements: 3.1, 3.2, 3.3_

- [x] 2.2 Create API stack with example Lambda route
  - Write `infra/api.ts` defining an HTTP API with a `GET /hello` Lambda handler
  - Wire the API URL output into the Next.js site environment variables
  - _Requirements: 2.2, 2.3_

- [x] 3. Set up shared core package
  - Create `packages/core/package.json` and `src/index.ts` with shared TypeScript types (`AuthUser`, `HelloResponse`)
  - _Requirements: 1.1_

- [x] 4. Scaffold the Next.js application
  - Create `packages/web/package.json` with Next.js 14, TypeScript, and `amazon-cognito-identity-js` dependencies
  - Create `next.config.ts` and `tsconfig.json` extending the root config
  - Create `src/app/layout.tsx` wrapping the app with the `AuthProvider`
  - Create root `src/app/page.tsx` that redirects to `/dashboard` or `/login` based on auth state
  - _Requirements: 2.1, 2.3_

- [x] 5. Implement Cognito auth library
  - Write `packages/web/src/lib/auth.ts` wrapping `amazon-cognito-identity-js`
  - Implement `login(email, password)`, `logout()`, `getCurrentSession()`, and `getCurrentUser()` functions
  - _Requirements: 4.2, 5.1, 5.3_

- [x] 6. Implement API utility module
  - Write `packages/web/src/lib/api.ts` with an `apiFetch` helper that retrieves the JWT from the current Cognito session and attaches it as a `Bearer` token
  - Handle 401 responses by clearing session and redirecting to `/login`
  - _Requirements: 2.4_

- [x] 7. Implement auth context and session restoration
  - Write `packages/web/src/context/AuthContext.tsx` exposing `{ user, loading, login, logout }`
  - On mount, call `getCurrentUser()` and `getCurrentSession()` to restore persisted session
  - _Requirements: 5.1, 5.2, 5.3_

- [x] 8. Implement route protection middleware
  - Write `packages/web/middleware.ts` that checks for a valid Cognito token cookie on `/dashboard` routes
  - Redirect unauthenticated requests to `/login` and authenticated requests away from `/login` to `/dashboard`
  - _Requirements: 6.1, 6.2, 6.3_

- [x] 9. Implement login page
  - Write `packages/web/src/app/login/page.tsx` with email and password fields
  - Call `login()` from `AuthContext` on submit, show loading state on the button, and display error messages without clearing the email field on failure
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 10. Implement dashboard page
  - Write `packages/web/src/app/dashboard/page.tsx` displaying the logged-in user's email from context
  - Include a `LogoutButton` component that calls `logout()` and redirects to `/login`
  - Add an example `apiFetch` call to `GET /hello` and display the response
  - _Requirements: 7.1, 7.2, 7.3, 2.2_

- [x] 11. Write unit tests for auth and API utilities
  - Create `packages/web/src/__tests__/auth.test.ts` with Vitest tests for `login`, `logout`, and `getCurrentSession` helpers
  - Create `packages/web/src/__tests__/api.test.ts` verifying token attachment and 401 redirect behaviour
  - Create `packages/web/src/__tests__/LoginPage.test.tsx` with React Testing Library to verify form elements render
  - _Requirements: 4.1, 4.2, 4.3, 2.4_
