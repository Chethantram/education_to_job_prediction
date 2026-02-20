"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";
import { loginSchema } from "@/lib/schema";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const navigate = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data) => {
    try {
      const res = await axios.post("/api/auth/login", data, { withCredentials: true });
      if (res.status === 200) {
        const loggedInUser = res.data?.user;
        localStorage.setItem(
          "userData",
          JSON.stringify({ user: loggedInUser, timestamp: Date.now() }),
        );

        if (loggedInUser?.isEducationComplete === false) {
          toast.success("Please complete your educational background details");
          navigate.push(`/educational-background?userId=${loggedInUser?.id}`);
        } else {
          toast.success(res.data.message || "Login successful!");
          navigate.push(`/dashboard?userId=${loggedInUser?.id}`);
        }
      } else {
        toast.error(res.data.message || "Login failed");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "An error occurred");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background/20 px-4">
      <Card className="w-full max-w-md shadow-2xl bg-background/80 ">
        <CardHeader className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-sm text-gray-500">
            Predicting your future career path using data science.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Label htmlFor="email">Email Address</Label>
            <Input placeholder="Email Address" type="email" {...register("email")} />
            {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}

            <Label htmlFor="password">Password</Label>
            <Input placeholder="Password" type="password" {...register("password")} />
            {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}

            <div className="flex justify-end text-xs">
              <Link href="/forgot-password" className="text-blue-600 hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign In"}
            </Button>

            <div className="flex items-center justify-center text-gray-400 text-xs my-2">OR</div>

            <Button variant="outline" className="w-full">
              <img src="/google-icon.svg" alt="Google" className="w-5 h-5 mr-2" />
              Continue with Google
            </Button>
          </form>
          <p className="text-center text-sm text-gray-600 mt-4">
            Don’t have an account?{" "}
            <Link href="/register" className="text-blue-600 hover:underline">
              Sign Up
            </Link>
          </p>
        </CardContent>
        <CardFooter className="flex flex-col items-center text-xs text-gray-400 space-y-1">
          <div className="flex space-x-4">
            <Link href="/help" className="hover:underline">Help Center</Link>
            <Link href="/safety" className="hover:underline">Safety Tips</Link>
            <Link href="/contact" className="hover:underline">Contact Support</Link>
          </div>
          <p>By continuing, you agree to our Terms of Service and Privacy Policy.</p>
        </CardFooter>
      </Card>
    </div>
  );
}
