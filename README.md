# SST Base Template

A production-ready monorepo starter for full-stack serverless apps on AWS. Ships with SST v3, Next.js 14, Cognito auth, and a Lambda-backed API — all wired together and ready to deploy.

## What's included

- **SST v3** infrastructure-as-code (Pulumi under the hood)
- **Next.js 14** (App Router) with TypeScript, Tailwind CSS, and shadcn/ui components
- **AWS Cognito** user pool with email/password auth — sign up, email verification, sign in, sign out
- **AWS Lambda + API Gateway** with an example `/hello` endpoint
- **Redux Toolkit** for auth state management with session restore on page load
- **Route protection** via Next.js route group layouts — authenticated and guest routes separated cleanly
- **Shared `packages/core`** for types and utilities used across web and API

## Project structure

```
/
├── sst.config.ts           # SST app entry point
├── infra/
│   ├── auth.ts             # Cognito User Pool + App Client
│   ├── api.ts              # Lambda + API Gateway
│   └── web.ts              # Next.js site + env var injection
└── packages/
    ├── core/               # Shared types and utilities
    └── web/                # Next.js application
        └── src/
            ├── app/
            │   ├── (auth)/     # Protected routes (requires login)
            │   │   └── dashboard/
            │   ├── (guest)/    # Guest-only routes (redirects if logged in)
            │   │   ├── login/
            │   │   └── register/
            │   └── confirm/    # Email verification
            ├── components/
            ├── context/        # Auth context + Redux store
            ├── lib/            # Amplify helpers, API fetch utility
            └── store/          # Redux slices
```

## Prerequisites

- Node.js 18+
- AWS account with credentials configured (`aws configure`)
- SST CLI: `npm install -g sst`

## Getting started

```bash
# Install dependencies
npm install

# Deploy to AWS (provisions Cognito, Lambda, CloudFront)
npx sst deploy

# Start local dev (injects AWS env vars automatically)
npx sst dev
```

After deploying, SST outputs the CloudFront URL for the web app.

## Environment variables

SST injects these automatically at deploy time. For local dev outside of `sst dev`, create `packages/web/.env.local`:

```
NEXT_PUBLIC_COGNITO_USER_POOL_ID=us-east-1_xxxxxxxxx
NEXT_PUBLIC_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_API_URL=https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com
```

Get values from your deployed stack:

```bash
npx sst output
```

## Auth flow

1. User registers at `/register` — Cognito sends a verification email
2. User confirms their email at `/confirm`
3. User signs in at `/login` — tokens stored in localStorage via Amplify
4. Session is restored automatically on page load
5. Protected routes (`/dashboard`) redirect to `/login` if no active session
6. Guest routes (`/login`, `/register`) redirect to `/dashboard` if already signed in

## Running tests

```bash
cd packages/web
npm test
```

## Next steps

Things you'd typically add on top of this template:

- **Additional API routes** — add Lambda handlers in `infra/api.ts` and call them via `apiFetch` in the frontend
- **Database** — add an SST `RDS`, `DynamoDB`, or `PlanetScale` resource in `infra/` and link it to your Lambda functions
- **Cognito authorizer** — attach the User Pool as an authorizer on API Gateway routes that require authentication server-side
- **CI/CD** — add a GitHub Actions workflow using `npx sst deploy --stage production`
- **Staging environment** — SST supports multiple stages out of the box: `npx sst deploy --stage staging`
- **Email customization** — customize Cognito's verification and welcome email templates in `infra/auth.ts`
- **Social login** — add Google/GitHub OAuth providers to the Cognito User Pool
- **E2E tests** — add Playwright or Cypress for end-to-end coverage
- **Monitoring** — attach CloudWatch alarms or integrate AWS X-Ray tracing on Lambda functions
