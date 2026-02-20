"use client";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-900">
      
      {/* Hero Section */}{" "}
      <section className="flex flex-col items-center text-center px-6 py-20">
        {" "}
        <h1 className="text-4xl md:text-5xl font-bold max-w-3xl leading-tight">
          {" "}
          Discover Your Career Path from Education to Profession{" "}
        </h1>{" "}
        <p className="mt-4 text-lg text-gray-600 max-w-2xl">
          {" "}
          Using advanced machine learning, we analyze your academic background
          to predict the job roles where you’ll thrive. Clean, data‑driven
          insights for modern professionals.{" "}
        </p>{" "}
        <div className="mt-8 flex space-x-4">
          {" "}
          <Button
            size="lg"
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {" "}
            Predict My Job Role{" "}
          </Button>{" "}
          <Button size="lg" variant="outline">
            {" "}
            Learn More{" "}
          </Button>{" "}
        </div>{" "}
        <p className="mt-4 text-sm text-gray-500">
          {" "}
          Trusted by 12,000+ graduates this month{" "}
        </p>{" "}
      </section>{" "}
      {/* Features Section */}{" "}
      <section id="features" className="px-6 py-16 bg-white">
        {" "}
        <h2 className="text-2xl md:text-3xl font-bold text-center">
          {" "}
          Platform Capabilities{" "}
        </h2>{" "}
        <p className="mt-2 text-center text-gray-600">
          {" "}
          Tailored tools to bridge the gap between education and career
          success.{" "}
        </p>{" "}
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {" "}
          <Card>
            {" "}
            <CardHeader className="font-semibold">
              🔒 Secure Auth
            </CardHeader>{" "}
            <CardContent className="text-sm text-gray-600">
              {" "}
              Your academic data is protected with enterprise‑grade encryption
              and privacy controls.{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader className="font-semibold">
              📊 ML Predictions
            </CardHeader>{" "}
            <CardContent className="text-sm text-gray-600">
              {" "}
              Proprietary models trained on thousands of successful career paths
              from top institutions worldwide.{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader className="font-semibold">
              📈 Admin Dashboard
            </CardHeader>{" "}
            <CardContent className="text-sm text-gray-600">
              {" "}
              Tools for universities to track student success metrics and job
              market trends.{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </section>{" "}
      {/* Call to Action */}{" "}
      <section className="px-6 py-20 bg-gray-100 text-center">
        {" "}
        <h2 className="text-2xl md:text-3xl font-bold">
          {" "}
          Ready to Predict Your Future?{" "}
        </h2>{" "}
        <p className="mt-2 text-gray-600">
          {" "}
          Join thousands of students using EduPredict ML to guide their career
          decisions.{" "}
        </p>{" "}
        <div className="mt-6 flex justify-center space-x-4">
          {" "}
          <Button
            size="lg"
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {" "}
            Get Started Free{" "}
          </Button>{" "}
          <Button size="lg" variant="outline">
            {" "}
            Contact Us{" "}
          </Button>{" "}
        </div>{" "}
        <p className="mt-4 text-sm text-gray-500">
          {" "}
          No credit card required • Instant analysis • Free report{" "}
        </p>{" "}
      </section>{" "}

    </div>
  );
}
