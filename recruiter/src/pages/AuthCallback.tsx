import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { OAUTH_REDIRECT_URI } from "../lib/config";

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();
  const processed = useRef(false);
  const [message, setMessage] = useState("Confirming your sign-in.");

  useEffect(() => {
    const finish = async (token: string) => {
      login(token);
      try {
        const meRes = await api.get("/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const user = meRes.data;
        if (user.role === "admin" || user.company_id) {
          navigate("/dashboard", { replace: true });
          return;
        }
        navigate("/onboarding", { replace: true });
      } catch {
        navigate("/dashboard", { replace: true });
      }
    };

    const handleCallback = async (provider: string, code: string) => {
      try {
        const res = await api.post("/auth/oauth/callback", {
          provider,
          code,
          redirect_uri: OAUTH_REDIRECT_URI,
        });

        if (res.data.token) {
          await finish(res.data.token);
          return;
        }
        navigate("/login?error=auth_failed", { replace: true });
      } catch {
        setMessage("Sign-in did not complete.");
        navigate("/login?error=auth_failed", { replace: true });
      }
    };

    const code = searchParams.get("code");
    const token = searchParams.get("token");
    const state = searchParams.get("state");

    if (token && !processed.current) {
      processed.current = true;
      void finish(token);
      return;
    }

    if (code && !processed.current) {
      processed.current = true;
      void handleCallback(state || "google", code);
      return;
    }

    if (!code && !token) {
      navigate("/login", { replace: true });
    }
  }, [searchParams, login, navigate]);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6">
      <div className="text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-neutral-200 border-t-neutral-950" />
        <h1 className="text-lg font-semibold text-neutral-950">Signing in</h1>
        <p className="mt-2 text-sm text-neutral-500">{message}</p>
      </div>
    </div>
  );
}
