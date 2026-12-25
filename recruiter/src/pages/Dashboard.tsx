import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Briefcase, Eye, Users, CheckCircle2 } from "lucide-react";
import PageState from "../components/PageState";
import { Link } from "react-router-dom";

interface RecruiterAnalytics {
  active_jobs: number;
  total_applications: number;
  total_matches: number;
  total_views: number;
  pipeline: Array<{
    status: string;
    count: number;
  }>;
}

const ORDERED_STATUSES = ["pending", "reviewing", "interview", "accepted", "rejected"];

const STATUS_CONFIG: Record<string, { color: string; label: string }> = {
  pending: { color: "#737373", label: "Pending" },
  reviewing: { color: "#171717", label: "Reviewing" },
  interview: { color: "#525252", label: "Interview" },
  accepted: { color: "#166534", label: "Accepted" },
  rejected: { color: "#a3a3a3", label: "Rejected" },
};

const Dashboard = () => {
  const [analytics, setAnalytics] = useState<RecruiterAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get<RecruiterAnalytics>("/analytics/recruiter");
      const sortedPipeline = [...(data.pipeline || [])].sort((a, b) => {
        return ORDERED_STATUSES.indexOf(a.status) - ORDERED_STATUSES.indexOf(b.status);
      });
      setAnalytics({ ...data, pipeline: sortedPipeline });
    } catch {
      setError("Overview could not be loaded. Check the API connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-40 animate-pulse rounded bg-neutral-100" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-28 animate-pulse rounded-2xl bg-neutral-50" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <PageState
        title="Overview unavailable"
        body={error || "No overview data was returned."}
        action={
          <button
            type="button"
            onClick={() => void fetchAnalytics()}
            className="inline-flex h-10 items-center rounded-md bg-neutral-950 px-4 text-sm font-medium text-white"
          >
            Try again
          </button>
        }
      />
    );
  }

  const totalPipeline = analytics.pipeline.reduce((acc, curr) => acc + curr.count, 0);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">Overview</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Roles, applications, and matches for your company.
          </p>
        </div>
        <Link
          to="/jobs/new"
          className="inline-flex h-10 items-center justify-center rounded-md bg-neutral-950 px-4 text-sm font-medium text-white"
        >
          Post a role
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Open roles" value={analytics.active_jobs} icon={Briefcase} />
        <StatCard title="Views" value={analytics.total_views} icon={Eye} />
        <StatCard title="Applications" value={analytics.total_applications} icon={Users} />
        <StatCard title="Matches" value={analytics.total_matches} icon={CheckCircle2} />
      </div>

      {totalPipeline === 0 ? (
        <PageState
          title="No applications yet"
          body="When candidates apply to an open role, the pipeline will appear here."
          action={
            <Link
              to="/jobs"
              className="inline-flex h-10 items-center rounded-md border border-neutral-200 px-4 text-sm font-medium"
            >
              View roles
            </Link>
          }
        />
      ) : (
        <div className="rounded-2xl border border-neutral-200 p-6">
          <h2 className="text-lg font-semibold tracking-tight">Application pipeline</h2>
          <p className="mt-1 text-sm text-neutral-500">{totalPipeline} applications</p>
          <div className="mt-6 h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.pipeline}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="status"
                  stroke="none"
                >
                  {analytics.pipeline.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_CONFIG[entry.status]?.color || "#171717"}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [
                    value,
                    STATUS_CONFIG[String(name)]?.label || name,
                  ]}
                />
                <Legend
                  formatter={(value) => STATUS_CONFIG[value]?.label || value}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: typeof Briefcase;
}) => (
  <div className="rounded-2xl border border-neutral-200 p-5">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-neutral-500">{title}</p>
        <p className="mt-2 text-2xl font-semibold tracking-tight">
          {value.toLocaleString()}
        </p>
      </div>
      <Icon className="h-5 w-5 text-neutral-400" />
    </div>
  </div>
);

export default Dashboard;
