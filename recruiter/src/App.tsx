import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import AuthCallback from "./pages/AuthCallback";
import Onboarding from "./pages/Onboarding";
import CompanyProfile from "./pages/CompanyProfile";
import CreateJob from "./pages/CreateJob";
import MyJobs from "./pages/MyJobs";
import Applications from "./pages/Applications";
import Dashboard from "./pages/Dashboard";
import Landing from "./pages/Landing";
import AdminSettings from "./pages/AdminSettings";
import ConfigState from "./components/ConfigState";
import { API_BASE_URL, missingFrontendConfig } from "./lib/config";

function SkeletonLoader() {
  return (
    <div className="min-h-screen bg-white px-5 py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="h-8 w-40 animate-pulse rounded bg-neutral-100" />
        <div className="h-4 w-64 animate-pulse rounded bg-neutral-100" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-2xl border border-neutral-100 bg-neutral-50"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ProtectedRoute({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles?: string[];
}) {
  const { token, user, loading } = useAuth();

  if (loading) {
    return <SkeletonLoader />;
  }

  if (!token) return <Navigate to="/login" replace />;

  const needsOnboarding = !user?.company_id;

  if (needsOnboarding && window.location.pathname !== "/onboarding") {
    return <Navigate to="/onboarding" replace />;
  }

  if (!needsOnboarding && window.location.pathname === "/onboarding") {
    return <Navigate to="/dashboard" replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}

function GuestRoute({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth();

  if (loading) {
    return <SkeletonLoader />;
  }

  if (token) return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
}

function Unauthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-6">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
          This page is not available for your account
        </h1>
        <p className="mt-3 text-sm text-neutral-600">
          Sign in with a recruiter account, or return to the home page.
        </p>
        <a
          href="/"
          className="mt-8 inline-flex h-10 items-center rounded-md bg-neutral-950 px-4 text-sm font-medium text-white"
        >
          Go to home
        </a>
      </div>
    </div>
  );
}

function AppContent() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <Onboarding />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute roles={["recruiter", "admin"]}>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/"
        element={
          <GuestRoute>
            <Landing />
          </GuestRoute>
        }
      />
      <Route
        path="/company"
        element={
          <ProtectedRoute roles={["recruiter", "admin"]}>
            <Layout>
              <CompanyProfile />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/jobs"
        element={
          <ProtectedRoute roles={["recruiter", "admin"]}>
            <Layout>
              <MyJobs />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/jobs/new"
        element={
          <ProtectedRoute roles={["recruiter", "admin"]}>
            <Layout>
              <CreateJob />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/jobs/edit/:id"
        element={
          <ProtectedRoute roles={["recruiter", "admin"]}>
            <Layout>
              <CreateJob />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/applications"
        element={
          <ProtectedRoute roles={["recruiter", "admin"]}>
            <Layout>
              <Applications />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute roles={["admin"]}>
            <Layout>
              <AdminSettings />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  const frontendMissing = missingFrontendConfig();
  const [apiState, setApiState] = useState<
    "checking" | "ready" | "unreachable" | "unconfigured"
  >(frontendMissing.length > 0 ? "unconfigured" : "checking");
  const [missing, setMissing] = useState<string[]>(frontendMissing);

  useEffect(() => {
    if (frontendMissing.length > 0) return;

    const controller = new AbortController();
    fetch(`${API_BASE_URL}/health`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (data?.status === "configuration_required") {
          setMissing(Array.isArray(data.missing) ? data.missing : ["DATABASE_URL"]);
          setApiState("unconfigured");
          return;
        }
        setApiState("ready");
      })
      .catch(() => {
        setApiState("unreachable");
      });

    return () => controller.abort();
  }, [frontendMissing.length]);

  if (apiState === "checking") {
    return <SkeletonLoader />;
  }

  if (apiState === "unconfigured") {
    return (
      <ConfigState
        title="Saber is not configured"
        body="This deployment is missing required environment variables. Add them, then restart or redeploy. Matching cannot run until the API can reach Postgres."
        missing={missing}
      />
    );
  }

  return (
    <BrowserRouter>
      {apiState === "unreachable" && (
        <div className="border-b border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-950">
          The API at {API_BASE_URL} could not be reached from this origin. You can still
          read this page. Sign-in and matching need a reachable API.
        </div>
      )}
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}
