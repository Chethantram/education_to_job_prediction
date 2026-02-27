"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import {
  TrendingUp,
  Target,
  Activity,
  Award,
  BarChart2,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";

// ── Palette for pie/bar slices ────────────────────────────
const COLORS = [
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
];

// ── Custom Tooltips ───────────────────────────────────────
const BarTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg text-sm">
        <p className="font-semibold text-foreground mb-1">{label}</p>
        <p className="text-blue-500 font-medium">
          {payload[0].value} predictions
        </p>
      </div>
    );
  }
  return null;
};

const PieTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg text-sm">
        <p className="font-semibold text-foreground">{payload[0].name}</p>
        <p className="text-blue-500 font-medium">
          {payload[0].value} times · {payload[0].payload.percent}%
        </p>
      </div>
    );
  }
  return null;
};

const LineTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg text-sm">
        <p className="font-semibold text-foreground mb-1">{label}</p>
        <p className="text-blue-500 font-medium">
          {payload[0].value}% avg confidence
        </p>
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");

  const [predictions, setPredictions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ── Fetch all prediction history ──────────────────────
  const fetchPredictions = useCallback(
    async (silent = false) => {
      if (!userId) return;
      if (!silent) setIsLoading(true);
      else setIsRefreshing(true);

      try {
        const { data } = await axios.get(
          `/api/predict-job?userId=${userId}`,
          { withCredentials: true }
        );
        setPredictions(Array.isArray(data) ? data : []);
      } catch {
        toast.error("Failed to load analytics data.");
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    fetchPredictions();
  }, [fetchPredictions]);

  // ── Derived analytics ─────────────────────────────────
  const analytics = useMemo(() => {
    if (!predictions.length) return null;

    const total = predictions.length;

    // Avg confidence
    const avgConfidence =
      predictions.reduce(
        (sum, p) => sum + parseFloat(p.confidenceScores || "0"),
        0
      ) / total;

    // Highest confidence prediction
    const topPrediction = [...predictions].sort(
      (a, b) =>
        parseFloat(b.confidenceScores || "0") -
        parseFloat(a.confidenceScores || "0")
    )[0];

    // Role frequency → bar chart
    const roleCounts = predictions.reduce((acc, p) => {
      const role = p.predictedRoles || "Unknown";
      acc[role] = (acc[role] || 0) + 1;
      return acc;
    }, {});

    const roleBarData = Object.entries(roleCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([role, count]) => ({ role, count }));

    // Pie chart — top 6 roles + "Others"
    const sorted = Object.entries(roleCounts).sort((a, b) => b[1] - a[1]);
    const top6 = sorted.slice(0, 6);
    const othersCount = sorted
      .slice(6)
      .reduce((sum, [, c]) => sum + c, 0);
    const pieData = [
      ...top6.map(([name, value]) => ({
        name,
        value,
        percent: ((value / total) * 100).toFixed(1),
      })),
      ...(othersCount > 0
        ? [
            {
              name: "Others",
              value: othersCount,
              percent: ((othersCount / total) * 100).toFixed(1),
            },
          ]
        : []),
    ];

    // Confidence over time → line chart (last 10)
    const last10 = [...predictions]
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .slice(-10)
      .map((p, i) => ({
        index: `#${i + 1}`,
        confidence: parseFloat(parseFloat(p.confidenceScores || "0").toFixed(1)),
        date: p.createdAt?.split("T")[0] || `Run ${i + 1}`,
      }));

    // Most common role
    const topRole = roleBarData[0]?.role || "—";
    const topRoleCount = roleBarData[0]?.count || 0;

    return {
      total,
      avgConfidence,
      topPrediction,
      roleBarData,
      pieData,
      last10,
      topRole,
      topRoleCount,
    };
  }, [predictions]);

  // ── Stat cards ────────────────────────────────────────
  const statCards = analytics
    ? [
        {
          label: "Total Predictions",
          value: analytics.total,
          sub: "all time",
          icon: BarChart2,
          color: "text-blue-500",
          bg: "bg-blue-50 dark:bg-blue-950/30",
        },
        {
          label: "Avg. Confidence",
          value: `${analytics.avgConfidence.toFixed(1)}%`,
          sub: "across all runs",
          icon: TrendingUp,
          color: "text-indigo-500",
          bg: "bg-indigo-50 dark:bg-indigo-950/30",
        },
        {
          label: "Top Predicted Role",
          value: analytics.topRole,
          sub: `${analytics.topRoleCount}× predicted`,
          icon: Target,
          color: "text-violet-500",
          bg: "bg-violet-50 dark:bg-violet-950/30",
          small: true,
        },
        {
          label: "Best Confidence",
          value: `${Math.round(
            parseFloat(analytics.topPrediction?.confidenceScores || "0")
          )}%`,
          sub: analytics.topPrediction?.predictedRoles || "—",
          icon: Award,
          color: "text-cyan-500",
          bg: "bg-cyan-50 dark:bg-cyan-950/30",
        },
      ]
    : [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <Activity className="h-8 w-8 text-blue-500 animate-pulse" />
          <p className="text-muted-foreground text-sm">
            Loading analytics...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">
            Analytics
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            A breakdown of your career prediction activity and trends.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchPredictions(true)}
          disabled={isRefreshing}
          className="gap-2"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* ── Empty State ── */}
      {!analytics ? (
        <div className="flex flex-col items-center justify-center h-64 border border-dashed border-border rounded-xl text-center gap-3">
          <BarChart2 className="h-10 w-10 text-muted-foreground" />
          <p className="font-semibold text-foreground">No data yet</p>
          <p className="text-sm text-muted-foreground">
            Run your first prediction to see analytics here.
          </p>
        </div>
      ) : (
        <>
          {/* ── Stat Cards ── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {statCards.map((card, idx) => (
              <div
                key={idx}
                className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3 hover:shadow-md transition-shadow"
              >
                <div className={`w-10 h-10 ${card.bg} rounded-lg flex items-center justify-center`}>
                  <card.icon className={`h-5 w-5 ${card.color}`} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                    {card.label}
                  </p>
                  <p
                    className={`font-bold text-foreground mt-0.5 ${
                      card.small ? "text-lg leading-tight" : "text-2xl"
                    }`}
                  >
                    {card.value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {card.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Bar Chart — Role Frequency ── */}
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="mb-6">
              <h3 className="text-base font-bold text-foreground">
                Predicted Roles Frequency
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                How often each job role has appeared in your predictions
              </p>
            </div>

            {analytics.roleBarData.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No data available.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={analytics.roleBarData}
                  margin={{ top: 4, right: 8, left: -20, bottom: 40 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                  <XAxis
                    dataKey="role"
                    tick={{ fontSize: 11, fill: "#6b7280" }}
                    axisLine={false}
                    tickLine={false}
                    angle={-35}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#6b7280" }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip content={<BarTooltip />} />
                  <Bar
                    dataKey="count"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={52}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* ── Pie + Line side by side ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Pie Chart — Role Distribution */}
            <div className="bg-card border border-border rounded-xl p-6">
              <div className="mb-6">
                <h3 className="text-base font-bold text-foreground">
                  Role Distribution
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Share of each predicted role across all runs
                </p>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-6">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={analytics.pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {analytics.pieData.map((_, i) => (
                        <Cell
                          key={i}
                          fill={COLORS[i % COLORS.length]}
                          stroke="transparent"
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>

                {/* Legend */}
                <div className="flex flex-col gap-2 min-w-max">
                  {analytics.pieData.map((entry, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: COLORS[i % COLORS.length] }}
                      />
                      <span className="text-foreground font-medium truncate max-w-[130px]">
                        {entry.name}
                      </span>
                      <span className="text-muted-foreground ml-auto pl-2">
                        {entry.percent}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Line Chart — Confidence Over Time */}
            <div className="bg-card border border-border rounded-xl p-6">
              <div className="mb-6">
                <h3 className="text-base font-bold text-foreground">
                  Confidence Over Time
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Your last {analytics.last10.length} prediction confidence scores
                </p>
              </div>

              {analytics.last10.length < 2 ? (
                <div className="flex items-center justify-center h-48 text-sm text-muted-foreground">
                  Run at least 2 predictions to see the trend.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart
                    data={analytics.last10}
                    margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                    <XAxis
                      dataKey="index"
                      tick={{ fontSize: 11, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 11, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip content={<LineTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="confidence"
                      stroke="#3b82f6"
                      strokeWidth={2.5}
                      dot={{ fill: "#3b82f6", r: 4, strokeWidth: 0 }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* ── Prediction History Summary Table ── */}
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="mb-6">
              <h3 className="text-base font-bold text-foreground">
                All Predicted Roles Summary
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Aggregated stats per role
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-border">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">
                      Role
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">
                      Times Predicted
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">
                      Share
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">
                      Avg Confidence
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {analytics.roleBarData.map((row, idx) => {
                    // Avg confidence per role
                    const rolePredictions = predictions.filter(
                      (p) => p.predictedRoles === row.role
                    );
                    const roleAvg =
                      rolePredictions.reduce(
                        (sum, p) =>
                          sum + parseFloat(p.confidenceScores || "0"),
                        0
                      ) / rolePredictions.length;

                    const share = ((row.count / analytics.total) * 100).toFixed(1);

                    return (
                      <tr
                        key={idx}
                        className="hover:bg-secondary transition-colors"
                      >
                        <td className="px-4 py-3 text-sm font-medium text-foreground">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2 h-2 rounded-full flex-shrink-0"
                              style={{
                                backgroundColor: COLORS[idx % COLORS.length],
                              }}
                            />
                            {row.role}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-foreground">
                          {row.count}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1.5 bg-border rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${share}%`,
                                  backgroundColor:
                                    COLORS[idx % COLORS.length],
                                }}
                              />
                            </div>
                            <span className="text-muted-foreground text-xs">
                              {share}%
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-blue-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-500 rounded-full"
                                style={{ width: `${roleAvg}%` }}
                              />
                            </div>
                            <span className="text-foreground font-medium text-xs">
                              {roleAvg.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}