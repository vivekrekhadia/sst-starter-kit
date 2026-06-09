/** Represents an authenticated Cognito user */
export interface AuthUser {
  email: string;
  sub: string; // Cognito user ID
}

/** Response shape from the GET /hello endpoint */
export interface HelloResponse {
  message: string;
}
