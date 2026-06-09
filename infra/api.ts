/// <reference path="../.sst/platform/config.d.ts" />

export const api = new sst.aws.ApiGatewayV2("Api");

api.route("GET /hello", {
  handler: "packages/functions/src/hello.handler",
});

export const apiUrl = api.url;
