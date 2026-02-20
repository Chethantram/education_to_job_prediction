"use client";
import { useEffect, useState, Suspense, lazy, createContext } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Loader from "@/components/Loader";

// Create UserContext to avoid duplicate fetches
export const UserContext = createContext(null);

// Lazy load components
const AppHeader = lazy(() => import("./_components/app-header"));
const AppSidebar = lazy(() => import("./_components/app-sidebar"));

const CACHE_KEY = "userData";
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

export default function DashboardLayout({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useRouter();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Check cache first
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            const now = Date.now();
            if (now - parsed.timestamp < CACHE_DURATION) {
              setUser(parsed.user);
            }
          } catch (e) {
            console.error("Cache parse error:", e);
            localStorage.removeItem(CACHE_KEY);
          }
        }

        // Fetch fresh data
        const res = await axios.get("/api/auth/me", { withCredentials: true });
        if (res.status === 200 && res.data?.user) {
          const userData = res.data.user;
          setUser(userData);
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ user: userData, timestamp: Date.now() })
          );
        } else {
          setUser(null);
          localStorage.removeItem(CACHE_KEY);
        }
      } catch (error) {
        console.error("Auth error:", error);
        setUser(null);
        localStorage.removeItem(CACHE_KEY);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    if (!isLoading && !user) {
      navigate.replace("/login");
    }
  }, [isLoading, navigate, user]);

  const logoutHandler = async () => {
    try {
      const res = await axios.get("/api/auth/logout", {
        withCredentials: true,
      });
      if (res.status === 200) {
        toast.success(res.data.message || "Logged out successfully!");
        setUser(null);
        localStorage.removeItem("userData");
      } else {
        toast.error(res.data.message || "Logout failed");
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "An error occurred during logout",
      );
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<Loader message="Loading Sidebar..." />}>
        <AppSidebar userId={user?.id} logoutHandler={logoutHandler} />
      </Suspense>

      <div className="ml-64 flex flex-col">
        <Suspense fallback={<Loader message="Loading Header..." />}>
          <AppHeader
            userName={user?.name || "Guest"}
            user={user}
            title="User Dashboard"
          />
        </Suspense>

        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
