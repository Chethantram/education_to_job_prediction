"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { educationalSchema } from "@/lib/schema";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { Suspense, useCallback, useState } from "react";
import { ArrowRight } from "lucide-react";
import { degreeSpecializations } from "@/lib/constants";
const years = Array.from({ length: 10 }, (_, i) =>
  (new Date().getFullYear() - i).toString(),
);

function EducationalBackgroundContent() {
  const navigate = useRouter();
  const [selectedDegree, setSelectedDegree] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(educationalSchema),
  });

  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");

  const onSubmitHandler = useCallback(
    async (data) => {
      try {
        const res = await axios.post("/api/user-education-details", {
          ...data,
          userId,
        });

        if (res.status === 200) {
          toast.success(
            res.data.message || "Educational details saved successfully!",
          );
         
          navigate.push("/dashboard");
        } else {
          toast.error(
            res.data?.message ||
              "Failed to save educational details. Please try again.",
          );
        }
      } catch (err) {
        toast.error(
          err.response?.data?.message || "An error occurred. Please try again.",
        );
      }
    },
    [userId, navigate],
  );

  return (
    <main className="min-h-screen bg-background">
      {/* <PublicHeader /> */}

      <div className="max-w-2xl mx-auto px-6 py-20">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Your Career Path Awaits
          </h1>
          <p className="text-lg text-muted-foreground">
            Enter your academic details below to discover the job roles where
            you'll excel. Our ML model analyzes thousands of successful career
            paths to provide personalized insights.
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit(onSubmitHandler)}
          className="bg-card rounded-lg border border-border p-10 space-y-6 mb-8"
        >
          {/* Degree and Specialization */}
          <div className="grid grid-cols-2 gap-2">
            {/* Degree */}
            <div className="w-full">
              <label className="block text-sm font-medium text-foreground mb-2">
                Degree <span className="text-gray-400">ℹ️</span>
              </label>
              <Select
                onValueChange={(val) => {
                  setValue("degree", val);
                  setSelectedDegree(val);
                }}
              >
                <SelectTrigger className="bg-input w-full">
                  <SelectValue placeholder="Select your degree" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(degreeSpecializations).map((degree) => (
                    <SelectItem key={degree} value={degree}>
                      {degree}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.degree && (
                <p className="text-red-500 text-sm">{errors.degree.message}</p>
              )}
            </div>

            {/* Specialization */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Specialization
              </label>
              <Select onValueChange={(val) => setValue("specialization", val)}>
                <SelectTrigger className="bg-input w-full">
                  <SelectValue placeholder="Select specialization" />
                </SelectTrigger>
                <SelectContent>
                  {selectedDegree &&
                    degreeSpecializations[selectedDegree]?.map((spec) => (
                      <SelectItem key={spec} value={spec}>
                        {spec}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {errors.specialization && (
                <p className="text-red-500 text-sm">
                  {errors.specialization.message}
                </p>
              )}
            </div>
          </div>

          {/* University */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              University / Institute Name
            </label>
            <Input
              placeholder="e.g. Stanford University"
              className="bg-input text-foreground"
              {...register("university")}
            />
            {errors.university && (
              <p className="text-red-500 text-sm">
                {errors.university.message}
              </p>
            )}
          </div>

          {/* GPA and Year */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                CGPA / Percentage <span className="text-gray-400">ℹ️</span>
              </label>
              <Input
                type="number"
                step="0.1"
                min="0"
                max="10"
                placeholder="e.g. 8.5"
                className="bg-input text-foreground"
                {...register("cgpa")}
              />
              {errors.cgpa && (
                <p className="text-red-500 text-sm">{errors.cgpa.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Year of Completion
              </label>
              <Select
                onValueChange={(val) => setValue("yearOfCompletion", val)}
              >
                <SelectTrigger className="bg-input">
                  <SelectValue placeholder="Select Year" />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={year}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.yearOfCompletion && (
                <p className="text-red-500 text-sm">
                  {errors.yearOfCompletion.message}
                </p>
              )}
            </div>
          </div>

          {/* Certifications */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Certifications <span className="text-gray-400">(Optional)</span>
            </label>
            <Input
              placeholder="e.g. AWS Certified Solutions Architect"
              className="bg-input text-foreground"
              {...register("certifications")}
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => reset()}
            >
              Clear Form
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-primary hover:bg-primary/90 text-base font-medium py-3 gap-2"
            >
              {isSubmitting ? "Saving..." : "Analyze My Profile"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </form>

        {/* Footer Note */}
        <div className="text-center space-y-4">
          <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
            <span>🛡️</span> Secured by JobPredict ML Engine
          </p>
          <p className="text-xs text-muted-foreground">
            Already have an account?{" "}
            <a
              href="/login"
              className="text-primary hover:underline font-medium"
            >
              Sign in here
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function EducationalBackgroundPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-background" />}>
      <EducationalBackgroundContent />
    </Suspense>
  );
}
