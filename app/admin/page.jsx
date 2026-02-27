"use client";

import { Users, Radio, Zap, Bell, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [chartView, setChartView] = useState("weekly");
  const [activity, setActivity] = useState([]);
  const [activityMeta, setActivityMeta] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [activityPage, setActivityPage] = useState(1);
  const [isStatsLoading, setIsStatsLoading] = useState(true);
  const [isActivityLoading, setIsActivityLoading] = useState(true);
  const [isChartLoading, setIsChartLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // ── Fetch Stats ───────────────────────────────────────
  const fetchStats = useCallback(async () => {
    setIsStatsLoading(true);
    try {
      const { data } = await axios.get("/api/admin/stats", {
        withCredentials: true,
      });
      setStats(data);
    } catch {
      toast.error("Failed to load dashboard stats.");
    } finally {
      setIsStatsLoading(false);
    }
  }, []);

  // ── Fetch Chart Data ──────────────────────────────────
  // Search params: ?range=weekly|daily
  const fetchChartData = useCallback(async (view) => {
    setIsChartLoading(true);
    try {
      const params = new URLSearchParams({ range: view });
      const { data } = await axios.get(
        `/api/admin/prediction-volume?${params}`,
        { withCredentials: true },
      );

      // Transform volumes array into Recharts-friendly format
      const days =
        view === "weekly"
          ? ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]
          : ["1AM", "4AM", "7AM", "10AM", "1PM", "4PM", "7PM"];

      const formatted = (data.volumes || []).map((value, i) => ({
        label: days[i] || `${i + 1}`,
        predictions: value,
      }));

      setChartData(formatted);
    } catch {
      toast.error("Failed to load chart data.");
    } finally {
      setIsChartLoading(false);
    }
  }, []);

  // ── Fetch Activity ────────────────────────────────────
  // Search params: ?page=1&limit=10
  const fetchActivity = useCallback(async (page = 1) => {
    setIsActivityLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      const { data } = await axios.get(`/api/admin/activity?${params}`, {
        withCredentials: true,
      });
      setActivity(Array.isArray(data.activity) ? data.activity : []);
      setActivityMeta({
        total: data.total || 0,
        page: data.page || 1,
        totalPages: data.totalPages || 1,
      });
    } catch {
      toast.error("Failed to load system activity.");
    } finally {
      setIsActivityLoading(false);
    }
  }, []);

  // ── Initial Fetch ─────────────────────────────────────
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchChartData(chartView);
  }, [chartView, fetchChartData]);

  useEffect(() => {
    fetchActivity(activityPage);
  }, [activityPage, fetchActivity]);

  // ── Chart Toggle ──────────────────────────────────────
  const handleChartToggle = () => {
    setChartView((prev) => (prev === "weekly" ? "daily" : "weekly"));
  };

  // ── Upload Dataset ────────────────────────────────────
  const handleUploadDataset = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setIsUploading(true);
    try {
      await axios.post("/api/admin/upload-dataset", formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Dataset uploaded successfully!");
      fetchStats();
    } catch {
      toast.error("Failed to upload dataset.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  // ── Custom Tooltip ────────────────────────────────────
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-md text-sm">
          <p className="font-semibold text-foreground">{label}</p>
          <p className="text-primary">{payload[0].value} predictions</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8">
      {/* ── Top Stats ── */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Users */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground uppercase font-medium">
                Total Users
              </p>
              <p className="text-3xl font-bold text-foreground">
                {isStatsLoading ? "..." : stats?.totalUsers?.toLocaleString()}
              </p>
              <p className="text-xs text-green-600 font-medium mt-2">
                📈 +5.2% this month
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Users className="h-6 w-6 text-primary" />
            </div>
          </div>
        </div>

        {/* Total Predictions */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground uppercase font-medium">
                Total Predictions
              </p>
              <p className="text-3xl font-bold text-foreground">
                {isStatsLoading
                  ? "..."
                  : stats?.totalPredictions?.toLocaleString()}
              </p>
              <p className="text-xs text-green-600 font-medium mt-2">
                📈 +12.4% active growth
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Radio className="h-6 w-6 text-primary" />
            </div>
          </div>
        </div>

        {/* Model Accuracy */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground uppercase font-medium">
                Model Accuracy
              </p>
              <p className="text-3xl font-bold text-foreground">
                {isStatsLoading ? "..." : `${stats?.modelAccuracy}%`}
              </p>
              <p className="text-xs text-green-600 font-medium mt-2">
                ✓ Optimal v2.4.1
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <Zap className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        {/* System Status */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground uppercase font-medium">
                System Status
              </p>
              <div className="flex items-center gap-2 mt-1">
                <div className="h-2 w-2 bg-green-600 rounded-full animate-pulse" />
                <p className="font-semibold text-foreground">
                  {isStatsLoading ? "..." : stats?.systemStatus}
                </p>
              </div>
              <p className="text-xs text-green-600 font-medium mt-2">
                UPTIME {isStatsLoading ? "..." : stats?.uptime}
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <Bell className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* ── Charts Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Recharts Bar Chart ── */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-foreground">
                Prediction Volume (Last 7{" "}
                {chartView === "weekly" ? "Days" : "Hours"})
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                {chartView === "weekly" ? "Daily" : "Hourly"} · range=
                {chartView}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={()=> fetchChartData(chartView)}
                disabled={isChartLoading}
              >
                <RefreshCw
                  className={`h-4 w-4 ${isChartLoading ? "animate-spin" : ""}`}
                />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleChartToggle}
                disabled={isChartLoading}
              >
                {chartView === "weekly" ? (
                  "Switch to Daily"
                ) : (
                  "Switch to Weekly"
                )}
              </Button>
            </div>
          </div>

          {isChartLoading ? (
            <div className="h-52 flex items-center justify-center text-sm text-muted-foreground">
              Loading chart...
            </div>
          ) : chartData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-sm text-muted-foreground">
              No data available.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={chartData}
                margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={() => "Predictions"}
                  wrapperStyle={{ fontSize: "12px", color: "#6b7280" }}
                />
                <Bar
                  dataKey="predictions"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          )}

          <p className="text-xs text-muted-foreground mt-3">
            {isStatsLoading
              ? "Loading..."
              : `${stats?.totalPredictions?.toLocaleString()} total · +8% vs last ${
                  chartView === "weekly" ? "week" : "day"
                }`}
          </p>
        </div>

        {/* System Environment */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-bold text-foreground mb-6">
            System Environment
          </h3>

          <div className="space-y-4">
            {/* Dataset Utilization */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-foreground">
                  Dataset Utilization
                </p>
                <p className="text-sm text-muted-foreground">
                  {isStatsLoading
                    ? "..."
                    : `${Math.round(
                        (stats?.datasetUsed / stats?.datasetTotal) * 100,
                      )}%`}
                </p>
              </div>
              <div className="w-full h-2 bg-blue-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-500"
                  style={{
                    width: isStatsLoading
                      ? "0%"
                      : `${Math.round(
                          (stats?.datasetUsed / stats?.datasetTotal) * 100,
                        )}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {isStatsLoading
                  ? "Loading..."
                  : `${stats?.datasetUsed}TB of ${stats?.datasetTotal}TB USED`}
              </p>
            </div>

            {/* ML Engine */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-sm font-medium text-foreground">
                ML Engine:{" "}
                <span className="text-green-600">
                  {isStatsLoading ? "..." : stats?.systemStatus}
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                UPTIME {isStatsLoading ? "..." : stats?.uptime}
              </p>
            </div>

            {/* Records Synced */}
            <div className="border border-border rounded-lg p-3">
              <p className="text-sm font-medium text-foreground">
                📁 Main Repository
              </p>
              <p className="text-xs text-muted-foreground">
                {isStatsLoading
                  ? "Loading..."
                  : `${stats?.recordsSynced?.toLocaleString()} RECORDS SYNCED`}
              </p>
            </div>

            {/* Upload */}
            <label className="w-full cursor-pointer">
              <input
                type="file"
                accept=".csv,.json,.xlsx"
                className="hidden"
                onChange={handleUploadDataset}
                disabled={isUploading}
              />
              <Button
                variant="outline"
                className="w-full text-sm pointer-events-none"
                disabled={isUploading}
                asChild
              >
                <span>
                  {isUploading ? (
                    <span className="animate-pulse">Uploading...</span>
                  ) : (
                    "📤 Upload New Dataset"
                  )}
                </span>
              </Button>
            </label>
          </div>
        </div>
      </div>

      {/* ── System-Wide Activity ── */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-foreground">
              System-Wide Activity
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              page={activityMeta.page} · {activityMeta.total} total records
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => fetchActivity(activityPage)}
              disabled={isActivityLoading}
            >
              <RefreshCw
                className={`h-4 w-4 ${isActivityLoading ? "animate-spin" : ""}`}
              />
            </Button>
            <Button variant="outline" size="sm" className="text-primary">
              View All Activity
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-border">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">
                  Timestamp
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">
                  User
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">
                  Educational Background
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">
                  Predicted Role
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">
                  Confidence
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isActivityLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-muted-foreground text-sm"
                  >
                    Loading activity...
                  </td>
                </tr>
              ) : activity.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-muted-foreground text-sm"
                  >
                    No activity found.
                  </td>
                </tr>
              ) : (
                activity.map((item, idx) => {
                  const confidence = parseFloat(
                    String(item.confidence).replace("%", ""),
                  );
                  const [degreeName, institution] = (item.degree || "").split(
                    ",",
                  );
                  return (
                    <tr
                      key={item.id ?? idx}
                      className="hover:bg-secondary transition-colors"
                    >
                      <td className="px-4 py-3 text-sm text-foreground">
                        {item.time}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {item.user}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <p className="font-medium text-foreground">
                          {degreeName?.trim() || "—"}
                        </p>
                        {institution && (
                          <p className="text-xs text-muted-foreground">
                            {institution.trim()}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className="text-primary font-medium">
                          {item.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-12 h-2 bg-green-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-green-600 rounded-full transition-all"
                              style={{
                                width: `${isNaN(confidence) ? 0 : confidence}%`,
                              }}
                            />
                          </div>
                          <span className="text-foreground font-medium text-xs">
                            {isNaN(confidence)
                              ? item.confidence
                              : `${Math.round(confidence)}%`}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <button className="text-muted-foreground hover:text-foreground text-lg leading-none">
                          ⋮
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Activity Pagination ── */}
        {activityMeta.totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Page {activityMeta.page} of {activityMeta.totalPages} ·{" "}
              {activityMeta.total} records
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={activityPage === 1 || isActivityLoading}
                onClick={() => setActivityPage((p) => p - 1)}
              >
                Previous
              </Button>
              {Array.from(
                { length: Math.min(activityMeta.totalPages, 5) },
                (_, i) => {
                  const page = i + 1;
                  return (
                    <Button
                      key={page}
                      variant={page === activityPage ? "default" : "outline"}
                      size="sm"
                      onClick={() => setActivityPage(page)}
                      disabled={isActivityLoading}
                    >
                      {page}
                    </Button>
                  );
                },
              )}
              <Button
                variant="outline"
                size="sm"
                disabled={
                  activityPage === activityMeta.totalPages || isActivityLoading
                }
                onClick={() => setActivityPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
