import Link from "next/link";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DarkModeToggle } from "./DarkModeToggle";
import { User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import SiteHeader from "./site-header"; // your side header component
import AppSidebar from "../app/dashboard/_components/app-sidebar";
import { useRouter } from "next/navigation";

export default function PublicHeader() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useRouter();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const cached = localStorage.getItem("userData");
        if (cached) {
          const parsed = JSON.parse(cached);
          const now = Date.now();
          if (now - parsed.timestamp < 24 * 60 * 60 * 1000) {
            setUser(parsed.user);
            setIsLoading(false);
            return;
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

  const logoutHandler = async () => {
    try {
      const res = await axios.get("/api/auth/logout", { withCredentials: true });
      if (res.status === 200) {
        toast.success(res.data.message || "Logged out successfully!");
        setUser(null);
        localStorage.removeItem("userData");
      } else {
        toast.error(res.data.message || "Logout failed");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "An error occurred during logout");
    }
  };
if (!isLoading && user?.role === "USER") {
    navigate.push(`/dashboard?userId=${user.id}`);
    return null; // or a loading spinner while redirecting
  }
else if (!isLoading && user?.role === "ADMIN") {
    navigate.push(`/admin?userId=${user.id}`);
    return null; // or a loading spinner while redirecting
  }

  // Otherwise render the public header
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
            JP
          </div>
          <span className="font-bold text-lg">JobPredict</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link href="/" className="text-sm font-medium text-foreground hover:text-primary">
            Home
          </Link>
          <Link href="#features" className="text-sm font-medium text-foreground hover:text-primary">
            Features
          </Link>
          <Link href="#success" className="text-sm font-medium text-foreground hover:text-primary">
            Success Stories
          </Link>
          <Link href="#predict" className="text-sm font-medium text-foreground hover:text-primary">
            Predict Job Role
          </Link>

        </nav>

        <div className="space-x-4 flex items-center">
          <DarkModeToggle />
          {isLoading ? null : user ? (
            <>
              <Button asChild variant="outline">
                <Link href={`/dashboard?userId=${user.id}`}>Dashboard</Link>
              </Button>
              <Button onClick={logoutHandler} className="bg-primary hover:bg-primary/90">
                Logout
              </Button>
            </>
          ) : (
            <Button asChild className="bg-primary hover:bg-primary/90">
              <Link href="/login">Login</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
