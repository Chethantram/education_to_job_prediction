"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { DarkModeToggle } from "./DarkModeToggle";
import Loader from "./Loader";
import Link from "next/link";
import PublicHeader from "./public-header";

export default function SiteHeader() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      setIsLoading(false);
      try {
        // Check localStorage first
        const cached = localStorage.getItem("userData");
        if (cached) {
          const parsed = JSON.parse(cached);
          const now = Date.now();
          // 1 day = 24 * 60 * 60 * 1000 ms
          if (now - parsed.timestamp < 24 * 60 * 60 * 1000) {
            setUser(parsed.user);
            return; // ✅ use cached user
          }
        }

        // Otherwise fetch fresh user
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
      }
      finally{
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
        localStorage.removeItem("userData"); // clear cache on logout
      } else {
        toast.error(res.data.message || "Logout failed");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "An error occurred during logout");
    }
  };

  return (
    <PublicHeader/>
  );
}

/*
<header className="border-b   border-gray-700 bg-white dark:bg-gray-900">
      <div className="container flex h-16 items-center justify-between px-4">
        <Link href={'/'} className="text-lg font-semibold">JobPredict</Link>

        <div className="flex items-center space-x-3">
          <DarkModeToggle />
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>
                  Welcome, {user.name || user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => (window.location.href = `/profile?userId=${user.id}`)}
                >
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logoutHandler}>
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="outline"
              onClick={() => (window.location.href = "/login")}
            >
              Login
            </Button>
          )}
        </div>
      </div>
    </header>
*/