"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { registerSchema } from "@/lib/schema";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCallback } from "react";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const navigate = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = useCallback(async (data) => {
  try {
    const { status, data: responseData } = await axios.post("/api/auth/register", data, {
      withCredentials: true, // ensures cookies/session if needed
    });

    if (status === 201) {
      toast.success(responseData.message ?? "Account created successfully!");
      navigate.push("/login");
    } else {
      toast.error(responseData.message ?? "Something went wrong");
    }
  } catch (error) {
    toast.error(error.response?.data?.message ?? "Something went wrong");
  }
}, [navigate]);


  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background/20 px-4">
      <Card className="w-full max-w-md shadow-2xl bg-background/80 ">
        <CardHeader className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="text-sm text-gray-500">
            Join PathPredict ML and start your career journey.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input placeholder="Name" {...register("name")} />
            {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
            <Label htmlFor="email">Email Address</Label>

            <Input placeholder="Email Address" type="email" {...register("email")} />
            {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}

            <Label htmlFor="password">Password</Label>
            <Input placeholder="Password" type="password" {...register("password")} />
            {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Registering..." : "Sign Up"}
            </Button>

            <div className="flex items-center justify-center text-gray-400 text-xs my-2">OR</div>

            <Button variant="outline" className="w-full">
              <img src="/google-icon.svg" alt="Google" className="w-5 h-5 mr-2" />
              Continue with Google
            </Button>
          </form>
          <p className="text-center text-sm text-gray-600 mt-4">
            Already have an account?{" "}
            <Link href="/login" className="text-blue-600 hover:underline">
              Sign In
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
