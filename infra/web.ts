/// <reference path="../.sst/platform/config.d.ts" />

import { userPoolId, userPoolClientId } from "./auth";
import { apiUrl } from "./api";

export const web = new sst.aws.Nextjs("Web", {
  path: "packages/web",
  environment: {
    NEXT_PUBLIC_COGNITO_USER_POOL_ID: userPoolId,
    NEXT_PUBLIC_COGNITO_CLIENT_ID: userPoolClientId,
    NEXT_PUBLIC_API_URL: apiUrl,
  },
});

export const webUrl = web.url;
