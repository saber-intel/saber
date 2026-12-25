export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000"
).replace(/\/$/, "");

export const OAUTH_REDIRECT_URI =
  import.meta.env.VITE_OAUTH_REDIRECT_URI ||
  `${API_BASE_URL}/auth/oauth/callback`;

export const oauthClientIds = {
  google: import.meta.env.VITE_GOOGLE_CLIENT_ID || "",
  github: import.meta.env.VITE_GITHUB_CLIENT_ID || "",
  linkedin: import.meta.env.VITE_LINKEDIN_CLIENT_ID || "",
};

export const missingFrontendConfig = (): string[] => {
  const missing: string[] = [];
  if (import.meta.env.PROD && !import.meta.env.VITE_API_BASE_URL) {
    missing.push("VITE_API_BASE_URL");
  }
  return missing;
};

export const missingOAuthConfig = (): string[] => {
  const missing: string[] = [];
  if (!oauthClientIds.google) missing.push("VITE_GOOGLE_CLIENT_ID");
  if (!oauthClientIds.github) missing.push("VITE_GITHUB_CLIENT_ID");
  if (!oauthClientIds.linkedin) missing.push("VITE_LINKEDIN_CLIENT_ID");
  return missing;
};
