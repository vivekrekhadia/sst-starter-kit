# Requirements Document

## Introduction

A reusable base project template built on SST (Serverless Stack) that includes a Next.js web application with Cognito-based authentication. The template provides a solid starting point for new projects with proper folder structure, basic API calling patterns, and a complete auth flow — login, session management, protected routes, and redirects.

## Glossary

- **SST**: Serverless Stack — an open-source framework for building full-stack serverless applications on AWS using infrastructure-as-code.
- **Next.js**: A React-based web framework supporting server-side rendering, static generation, and API routes.
- **Cognito**: AWS Cognito — a managed authentication and user directory service providing sign-up, sign-in, and session management.
- **Cognito User Pool**: An AWS Cognito resource that stores and manages user accounts and handles authentication.
- **Cognito App Client**: A Cognito configuration entity that allows the Next.js application to interact with the User Pool.
- **Session**: A persisted authentication state on the client that indicates the user is currently logged in.
- **Protected Route**: A Next.js page that requires an active session to access.
- **Dashboard**: The main authenticated page a user sees after successful login.
- **API**: A backend HTTP endpoint defined in SST and called from the Next.js frontend.
- **Template**: The base project structure intended to be cloned or scaffolded for new SST-based projects.

## Requirements

### Requirement 1

**User Story:** As a developer, I want a well-structured SST project scaffold, so that I can start new serverless projects quickly without manually setting up the folder layout.

#### Acceptance Criteria

1. THE Template SHALL include a root-level directory structure separating infrastructure (`infra`), web application (`packages/web`), and shared utilities (`packages/core`).
2. THE Template SHALL include an `sst.config.ts` file at the root that configures the SST application name, region, and references all stacks.
3. THE Template SHALL include a `package.json` at the root with workspace configuration referencing all packages.
4. WHEN a developer clones the template and runs the install command, THE Template SHALL resolve all dependencies across all workspace packages without manual intervention.

---

### Requirement 2

**User Story:** As a developer, I want a Next.js app included in the template, so that I have a ready-to-use frontend connected to the SST backend.

#### Acceptance Criteria

1. THE Template SHALL include a Next.js application located at `packages/web` configured with TypeScript.
2. THE Template SHALL include an example API call from the Next.js frontend to a backend SST API endpoint demonstrating the calling pattern.
3. WHEN the Next.js application starts, THE Web Application SHALL load environment variables for the API endpoint URL and Cognito configuration from SST-injected or `.env` values.
4. THE Web Application SHALL include a reusable API utility module that centralises HTTP request logic and attaches the authenticated user's token to requests.

---

### Requirement 3

**User Story:** As a developer, I want Cognito authentication pre-configured in the SST stack, so that user management is handled by AWS without custom auth infrastructure.

#### Acceptance Criteria

1. THE Template SHALL define an AWS Cognito User Pool in the SST infrastructure with email-based sign-in enabled.
2. THE Template SHALL define a Cognito App Client linked to the User Pool with the appropriate OAuth and authentication flows enabled for use by the Next.js application.
3. THE Template SHALL export the User Pool ID and App Client ID as SST configuration values accessible to the Next.js application.
4. IF the Cognito User Pool or App Client fails to provision, THEN THE SST Stack SHALL surface a deployment error with a descriptive message identifying the failed resource.

---

### Requirement 4

**User Story:** As an end user, I want to log in with my email and password, so that I can access the application securely.

#### Acceptance Criteria

1. THE Web Application SHALL include a login page at the `/login` route that accepts an email address and password.
2. WHEN a user submits valid credentials on the login page, THE Web Application SHALL authenticate against Cognito and store the resulting session tokens in a secure, persistent client-side store.
3. WHEN a user submits invalid credentials, THE Web Application SHALL display a descriptive error message without clearing the email field.
4. WHILE a login request is in progress, THE Web Application SHALL disable the submit button and display a loading indicator.

---

### Requirement 5

**User Story:** As an authenticated user, I want the application to remember my session, so that I do not have to log in again after refreshing or revisiting the page.

#### Acceptance Criteria

1. WHEN a user successfully logs in, THE Web Application SHALL persist the Cognito session tokens using Cognito's built-in local storage mechanism so the session survives page refresh.
2. WHEN a user revisits the application with a valid persisted session, THE Web Application SHALL restore the authenticated state without prompting the user to log in again.
3. WHEN a user's session token expires, THE Web Application SHALL attempt a silent token refresh using the Cognito refresh token before redirecting to the login page.

---

### Requirement 6

**User Story:** As an unauthenticated user, I want to be redirected to the login page when I try to access a protected page, so that unauthorised access is prevented.

#### Acceptance Criteria

1. WHEN an unauthenticated user navigates to a protected route, THE Web Application SHALL redirect the user to the `/login` page.
2. WHEN an authenticated user navigates to the `/login` page, THE Web Application SHALL redirect the user to the `/dashboard` page.
3. THE Web Application SHALL evaluate authentication state before rendering any protected page to prevent unauthenticated content flash.

---

### Requirement 7

**User Story:** As an authenticated user, I want to see a dashboard after logging in, so that I have a clear landing page after authentication.

#### Acceptance Criteria

1. THE Web Application SHALL include a `/dashboard` route that is accessible only to authenticated users.
2. WHEN an authenticated user lands on the dashboard, THE Web Application SHALL display the logged-in user's email address retrieved from the Cognito session.
3. THE Web Application SHALL include a logout button on the dashboard that clears the session and redirects the user to the `/login` page.
