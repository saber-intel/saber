import { ChevronLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import ConfigState from "../components/ConfigState";
import {
  missingFrontendConfig,
  missingOAuthConfig,
  OAUTH_REDIRECT_URI,
  oauthClientIds,
} from "../lib/config";

type Provider = "google" | "github" | "linkedin";

export default function Login() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "auth_failed"
      ? "Sign-in did not complete. Try again."
      : null,
  );

  const frontendMissing = missingFrontendConfig();
  const oauthMissing = missingOAuthConfig();

  useEffect(() => {
    const code = searchParams.get("code");
    const token = searchParams.get("token");
    if (code || token) {
      navigate(
        {
          pathname: "/auth/callback",
          search: searchParams.toString(),
        },
        { replace: true },
      );
    }
  }, [searchParams, navigate]);

  if (frontendMissing.length > 0) {
    return (
      <ConfigState
        title="The recruiter app is not configured"
        body="Set the API URL in the Vercel project for this site, then redeploy."
        missing={frontendMissing}
      />
    );
  }

  const initiateOAuth = (provider: Provider) => {
    const clientId = oauthClientIds[provider];
    if (!clientId) {
      setError("This sign-in method is not configured for this deployment.");
      return;
    }

    const rootUrl = {
      google: "https://accounts.google.com/o/oauth2/v2/auth",
      github: "https://github.com/login/oauth/authorize",
      linkedin: "https://www.linkedin.com/oauth/v2/authorization",
    }[provider];

    const options = {
      client_id: clientId,
      redirect_uri: OAUTH_REDIRECT_URI,
      response_type: "code",
      scope: {
        google: "openid email profile",
        github: "read:user user:email",
        linkedin: "openid profile email",
      }[provider],
      state: provider,
    };

    window.location.href = `${rootUrl}?${new URLSearchParams(options).toString()}`;
  };

  return (
    <div className="relative min-h-screen bg-white flex items-center justify-center px-5 py-12">
      <Link
        to="/"
        className="absolute top-5 left-5 inline-flex min-h-11 items-center gap-1 px-1 text-sm text-neutral-500 hover:text-neutral-900"
      >
        <ChevronLeft size={18} />
        Back
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-neutral-200 p-8">
        <div className="mb-8">
          <img src="/saber-logo.png" alt="" className="mb-5 h-8 w-8 object-contain" />
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
            Sign in to Saber
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Recruiter workspace. Review intent, post roles, and match without seeing names first.
          </p>
        </div>

        {oauthMissing.length === 3 ? (
          <ConfigStateInline missing={oauthMissing} />
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => initiateOAuth("github")}
              className="flex h-11 w-full items-center justify-center rounded-md bg-neutral-950 text-sm font-medium text-white hover:bg-neutral-800"
            >
              Continue with GitHub
            </button>
            <button
              type="button"
              onClick={() => initiateOAuth("google")}
              className="flex h-11 w-full items-center justify-center rounded-md border border-neutral-200 bg-white text-sm font-medium text-neutral-900 hover:border-neutral-400"
            >
              Continue with Google
            </button>
            <button
              type="button"
              onClick={() => initiateOAuth("linkedin")}
              className="flex h-11 w-full items-center justify-center rounded-md border border-neutral-200 bg-white text-sm font-medium text-neutral-900 hover:border-neutral-400"
            >
              Continue with LinkedIn
            </button>
          </div>
        )}

        {error && (
          <p className="mt-4 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        <p className="mt-8 text-xs leading-relaxed text-neutral-500">
          Names stay hidden until both sides match. By continuing, you confirm that you are signing in as a recruiter.
        </p>
      </div>
    </div>
  );
}

function ConfigStateInline({ missing }: { missing: string[] }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
      <p className="text-sm font-medium text-neutral-900">Sign-in is not configured</p>
      <p className="mt-2 text-sm leading-relaxed text-neutral-600">
        Add the OAuth client IDs to this Vercel project, then redeploy.
      </p>
      <ul className="mt-3 space-y-1 font-mono text-xs text-neutral-700">
        {missing.map((key) => (
          <li key={key}>{key}</li>
        ))}
      </ul>
    </div>
  );
}
