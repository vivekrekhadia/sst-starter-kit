/// <reference path="../.sst/platform/config.d.ts" />

const userPool = new sst.aws.CognitoUserPool("UserPool", {
  usernames: ["email"],
});

const userPoolClient = userPool.addClient("UserPoolClient");

export const userPoolId = userPool.id;
export const userPoolClientId = userPoolClient.id;
