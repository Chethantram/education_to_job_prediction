"use client";

import Link from "next/link";
import { BarChart3, Briefcase, TrendingUp, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
// import StatCard from "@/components/stats-card";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import Loader from "@/components/Loader";

const StatCard = lazy(() => import("../../components/stats-card"));

export default function DashboardPage() {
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
            JSON.stringify({ user: res.data.user, timestamp: Date.now() }),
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

  // Fetch education details on mount
  useEffect(() => {
    const fetchEducation = async () => {
      if (!effectiveUserId) {
        setIsEducationLoading(false);
        return;
      }

      try {
        const { data } = await axios.get(`/api/user-education-details?userId=${effectiveUserId}`, {
          withCredentials: true,
        });
        setEducation(data.education);
        console.log("Education Details:", data);
      } catch (error) {
        console.error("Failed to fetch education details:", error);
      }finally{
        setIsEducationLoading(false);
      }
    }
    fetchEducation();
  }, [effectiveUserId]); 

  useEffect(() => {
    if (!isLoading && !isEducationLoading && user) {
      if (!user.isEducationComplete || !education) {
        navigate.replace(`/educational-background?userId=${user.id}`);
      }
    }
  }, [education, isEducationLoading, isLoading, navigate, user]);

  const normalizeScore = useCallback((score) => {
    if (score === null || score === undefined) return 0;
    const parsed = parseFloat(String(score).replace("%", ""));
    return Number.isNaN(parsed) ? 0 : parsed;
  }, []);

  const sortedResults = [...result].sort(
    (a, b) => normalizeScore(b?.confidenceScores) - normalizeScore(a?.confidenceScores),
  );
  const topPrediction = sortedResults[0] || null;
  const predictionStats = useCallback(
    async (e) => {
      e.preventDefault();

      if (!user) {
        toast.error("User not loaded. Please log in again.");
        console.error("No user loaded");
        return;
      }
      setIsPredicting(true);
      try {
        // Extract education details safely
        // const edu = user?.education?.[0] || {};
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

        console.log("fromadatata ",formData);
        
        // Step 1: Call FastAPI
        const { data: prediction } = await axios.post(
          "http://localhost:8000/predict-job",
          formData,
        );

        // Step 2: Send prediction result to Next.js backend
        const { status, data } = await axios.post(
          "/api/predict-job",
          {
            userId: user.id,
            predictionResult: prediction,
            degree: formData.degree,
            specialization: formData.specialization,
          },
          { withCredentials: true },
        );

        if (status === 200) {
          toast.success("Prediction stats updated successfully!");
          const newRecords = Array.isArray(data?.records) ? data.records : [];
          setResult((prev) => [...newRecords, ...prev]);
        } else {
          toast.error("Failed to update prediction stats. Please try again.");
        }
      } catch (error) {
        console.error("Prediction failed:", error);
        toast.error("Prediction failed. Please try again later.");
      }
      finally{
        setIsPredicting(false);
      }
    },
    [education, user],
  );


  useEffect(() => {
    if (!user?.id) {
      setIsPredictionLoading(false);
      return;
    }

    const getPredictionHistory = async () => {
      try {
        const { data } = await axios.get(`/api/predict-job?userId=${user.id}`, {
          withCredentials: true,
        });
        console.log("Prediction History:", data);
        setResult(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to fetch prediction history:", error);
        toast.error("Could not load prediction history.");
      }finally{
        setIsPredictionLoading(false);
      }
    };

    getPredictionHistory();
  }, [user?.id]);

  if(isLoading || isEducationLoading || isPredictionLoading) {
    return <Loader message="Loading dashboard..." />;
  }
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold text-foreground">
            Good morning,
            {user?.name
              ? user.name.charAt(0).toUpperCase() + user.name.slice(1)
              : "Alex"}
            .
          </h2>
          <Button disabled={isPredicting} onClick={(e) => predictionStats(e)} className="mt-4" >
            {isPredicting ? <span className="animate-pulse">Predicting...</span> : "Predict Roles"}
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
            value={result?.length || 0}
            change={"+2 this month"}
            icon={BarChart3}
            trend="up"
          />
        </Suspense>
        <Suspense fallback={<Loader message="Loading stats..." />}>
          <StatCard
            label="Latest Job Role"
            value={topPrediction?.predictedRoles || "None"}
            icon={Briefcase}
          />
        </Suspense>
        <Suspense fallback={<Loader message="Loading stats..." />}>
          <StatCard
            label="Highest Confidence Score"
            value={topPrediction?.confidenceScores || "0%"}
            change="+1.5%"
            icon={TrendingUp}
            trend="up"
          />
        </Suspense>
      </div>

      {/* Recent Activity Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-foreground">Recent Activity</h3>
          <Link
            href="/dashboard/history"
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
              {result.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-muted-foreground">
                    No data available
                  </td>
                </tr>
              ) : (sortedResults.map((activity, idx) => (
                <tr key={idx} className="hover:bg-secondary transition-colors">
                  <td className="px-6 py-4 text-sm text-foreground">
                    {activity.createdAt?.split("T")[0] || "Unknown Date"}
                  </td>
                  <td className="px-6 py-4 text-sm text-foreground">
                    {activity.degree} - {activity.specialization}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className="text-primary font-medium">
                      {activity.predictedRoles}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-foreground">
                    {activity.confidenceScores}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button className="text-muted-foreground hover:text-foreground transition-colors">
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              )
              ))}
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
