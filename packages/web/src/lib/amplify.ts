import { Amplify } from "aws-amplify";

/**
 * Call once at app startup (inside layout.tsx) to configure Amplify Auth.
 * Values are injected at build-time via Next.js public env vars.
 */
export function configureAmplify() {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID!,
        userPoolClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID!,
      },
    },
  });
}
