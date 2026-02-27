"use client";

import Link from "next/link";
import { BarChart3, Briefcase, TrendingUp, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import Loader from "@/components/Loader";

const StatCard = lazy(() => import("../../components/stats-card"));

function DashboardPageContent() {
  const [result, setResult] = useState([]);
  const [user, setUser] = useState(null);
  const [education, setEducation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEducationLoading, setIsEducationLoading] = useState(true);
  const [isPredictionLoading, setIsPredictionLoading] = useState(true);
  const [isPredicting, setIsPredicting] = useState(false);
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");
  const navigate = useRouter();
  const effectiveUserId = userId || user?.id;

  // Fetch user details on mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const cached = localStorage.getItem("userData");
        if (cached) {
          const parsed = JSON.parse(cached);
          const now = Date.now();
          if (now - parsed.timestamp < 24 * 60 * 60 * 1000) {
            setUser(parsed.user);
          }
        }
        const res = await axios.get("/api/auth/me", { withCredentials: true });
        if (res.status === 200 && res.data?.user) {
          setUser(res.data.user);
          localStorage.setItem(
            "userData",
            JSON.stringify({ user: res.data.user, timestamp: Date.now() })
          );
        } else {
          setUser(null);
          localStorage.removeItem("userData");
        }
      } catch {
        setUser(null);
        localStorage.removeItem("userData");
      } finally {
        setIsLoading(false);
      }
    };
    fetchUser();
  }, []);

  // Fetch education details
  useEffect(() => {
    const fetchEducation = async () => {
      if (!effectiveUserId) {
        setIsEducationLoading(false);
        return;
      }
      try {
        const { data } = await axios.get(
          `/api/user-education-details?userId=${effectiveUserId}`,
          { withCredentials: true }
        );
        setEducation(data.education);
      } catch (error) {
        console.error("Failed to fetch education details:", error);
      } finally {
        setIsEducationLoading(false);
      }
    };
    fetchEducation();
  }, [effectiveUserId]);

  // Redirect if education not complete
  useEffect(() => {
    if (!isLoading && !isEducationLoading && user) {
      if (!user.isEducationComplete || !education) {
        navigate.replace(`/educational-background?userId=${user.id}`);
      }
    }
  }, [education, isEducationLoading, isLoading, navigate, user]);

  // ✅ Load predictions from localStorage (no API call)
  useEffect(() => {
    if (!user?.id) {
      setIsPredictionLoading(false);
      return;
    }
    try {
      const cached = localStorage.getItem(`predictions_${user.id}`);
      if (cached) {
        setResult(JSON.parse(cached));
      }
    } catch {
      // ignore parse errors
    } finally {
      setIsPredictionLoading(false);
    }
  }, [user?.id]);

  const normalizeScore = useCallback((score) => {
    if (score === null || score === undefined) return 0;
    const parsed = parseFloat(String(score).replace("%", ""));
    return Number.isNaN(parsed) ? 0 : parsed;
  }, []);

  // Sort the stored 5 by confidence for display
  const displayResults = [...result].sort(
    (a, b) => normalizeScore(b?.confidenceScores) - normalizeScore(a?.confidenceScores)
  );

  const topPrediction = displayResults[0] || null;

  const predictionStats = useCallback(
    async (e) => {
      e.preventDefault();
      if (!user) {
        toast.error("User not loaded. Please log in again.");
        return;
      }
      setIsPredicting(true);
      try {
        const edu = education || {};
        if (!edu?.degree || !edu?.specialization) {
          toast.error("Please complete education details before prediction.");
          return;
        }
        const formData = {
          degree: edu?.degree ?? "",
          specialization: edu?.specialization ?? "",
          cgpa: edu?.cgpa ?? "",
          year_of_completion: edu?.yearOfCompletion ?? "",
        };

        // Step 1: Call FastAPI
        const { data: prediction } = await axios.post(
          "http://localhost:8000/predict-job",
          formData
        );

        // Step 2: Save to Next.js backend
        const { status, data } = await axios.post(
          "/api/predict-job",
          {
            userId: user.id,
            predictionResult: prediction,
            degree: formData.degree,
            specialization: formData.specialization,
          },
          { withCredentials: true }
        );

        if (status === 200) {
          toast.success("Prediction stats updated successfully!");
          const newRecords = Array.isArray(data?.records) ? data.records : [];
          // ✅ Replace state with fresh 5 results
          setResult(newRecords);
          // ✅ Persist to localStorage — survives refresh until next prediction
          localStorage.setItem(
            `predictions_${user.id}`,
            JSON.stringify(newRecords)
          );
        } else {
          toast.error("Failed to update prediction stats. Please try again.");
        }
      } catch (error) {
        console.error("Prediction failed:", error);
        toast.error("Prediction failed. Please try again later.");
      } finally {
        setIsPredicting(false);
      }
    },
    [education, user]
  );

  if (isLoading || isEducationLoading || isPredictionLoading) {
    return <Loader message="Loading dashboard..." />;
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold text-foreground">
            Good morning,{" "}
            {user?.name
              ? user.name.charAt(0).toUpperCase() + user.name.slice(1)
              : "Alex"}
            .
          </h2>
          <Button
            disabled={isPredicting}
            onClick={(e) => predictionStats(e)}
            className="mt-4"
          >
            {isPredicting ? (
              <span className="animate-pulse">Predicting...</span>
            ) : (
              "Predict Roles"
            )}
          </Button>
        </div>
        <p className="text-muted-foreground mt-2">
          Here's your career outlook based on your educational background and
          skill profile.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Suspense fallback={<Loader message="Loading stats..." />}>
          <StatCard
            label="Total Predictions"
            value={result.length || 0}
            change={"+2 this month"}
            icon={BarChart3}
            trend="up"
          />
        </Suspense>
        <Suspense fallback={<Loader message="Loading stats..." />}>
          <StatCard
            label="Top Predicted Role"
            value={topPrediction?.predictedRoles || "None"}
            icon={Briefcase}
          />
        </Suspense>
        <Suspense fallback={<Loader message="Loading stats..." />}>
          <StatCard
            label="Highest Confidence Score"
            value={
              topPrediction?.confidenceScores
                ? `${Math.round(parseFloat(topPrediction.confidenceScores))}%`
                : "0%"
            }
            change="+1.5%"
            icon={TrendingUp}
            trend="up"
          />
        </Suspense>
      </div>

      {/* Predicted Roles Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-foreground">
            Predicted Roles{" "}
            <span className="text-sm font-normal text-muted-foreground">
              (Top 5 · sorted by confidence)
            </span>
          </h3>
          <Link
            href={`/dashboard/history?userId=${user?.id}`}
            className="text-primary hover:text-primary/90 text-sm font-medium"
          >
            View All History
          </Link>
        </div>

        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-secondary border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Rank
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Educational Background
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Predicted Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Confidence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {displayResults.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-8 text-muted-foreground text-sm"
                  >
                    No predictions yet. Click "Predict Roles" to get started.
                  </td>
                </tr>
              ) : (
                displayResults.map((activity, idx) => (
                  <tr
                    key={activity.id ?? idx}
                    className="hover:bg-secondary transition-colors"
                  >
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold
                          ${idx === 0
                            ? "bg-yellow-100 text-yellow-700"
                            : idx === 1
                            ? "bg-gray-100 text-gray-600"
                            : idx === 2
                            ? "bg-orange-100 text-orange-600"
                            : "bg-muted text-muted-foreground"
                          }`}
                      >
                        {idx + 1}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground">
                      {activity.createdAt?.split("T")[0] || "Unknown Date"}
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground">
                      {activity.degree} — {activity.specialization}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className="text-primary font-medium">
                        {activity.predictedRoles}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-blue-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary"
                            style={{
                              width: activity?.confidenceScores
                                ? `${parseFloat(activity.confidenceScores)}%`
                                : "0%",
                            }}
                          />
                        </div>
                        <span className="text-foreground font-medium">
                          {activity?.confidenceScores
                            ? `${Math.round(parseFloat(activity.confidenceScores))}%`
                            : "0%"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button className="text-muted-foreground hover:text-foreground transition-colors">
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upgrade CTA */}
      <div className="bg-primary rounded-lg p-8 text-center">
        <h3 className="text-2xl font-bold text-primary-foreground mb-3">
          Unlock your full potential
        </h3>
        <p className="text-primary-foreground/90 mb-6 max-w-2xl mx-auto">
          Our latest ML model version 4.2 has been released. Get 15% more
          accurate predictions for specialized tech roles.
        </p>
        <Button
          variant="secondary"
          className="bg-white hover:bg-white/90 text-primary font-medium"
        >
          Try Enhanced Model
        </Button>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<Loader message="Loading dashboard..." />}>
      <DashboardPageContent />
    </Suspense>
  );
}