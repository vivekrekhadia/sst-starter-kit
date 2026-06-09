/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "sst-base-template",
      removal: input?.stage === "production" ? "retain" : "remove",
      home: "aws",
    };
  },
  async run() {
    const auth = await import("./infra/auth");
    const api = await import("./infra/api");
    const web = await import("./infra/web");

    return {
      userPoolId: auth.userPoolId,
      userPoolClientId: auth.userPoolClientId,
      apiUrl: api.apiUrl,
      webUrl: web.webUrl,
    };
  },
});
