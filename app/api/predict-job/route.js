import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

function normalizeTopJobs(predictionResult) {
  const topJobs = predictionResult?.top_5_jobs;
  return Array.isArray(topJobs) ? topJobs : [];
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, degree, specialization, cgpa, year_of_completion } = body;

    if (!userId || !degree || !specialization) {
      return NextResponse.json(
        { error: "Missing userId or degree or specialization" },
        { status: 400 },
      );
    }

    let predictionResult = body.predictionResult;

    // Preferred path: server-side call to FastAPI so Docker networking works reliably.
    if (!predictionResult) {
      const fastApiBase = process.env.FASTAPI_URL || "http://localhost:8000";

      const fastApiResponse = await fetch(`${fastApiBase}/predict-job`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          degree,
          specialization,
          cgpa: Number(cgpa ?? 0),
          year_of_completion: Number(year_of_completion ?? new Date().getFullYear()),
        }),
      });

      if (!fastApiResponse.ok) {
        const fastApiErrorText = await fastApiResponse.text();
        return NextResponse.json(
          {
            error: "Prediction service request failed",
            details: fastApiErrorText || "FastAPI returned a non-200 response",
          },
          { status: 502 },
        );
      }

      predictionResult = await fastApiResponse.json();
    }

    const topJobs = normalizeTopJobs(predictionResult);

    if (!topJobs.length) {
      return NextResponse.json(
        { error: "Prediction result does not contain top_5_jobs" },
        { status: 400 },
      );
    }

    const records = await Promise.all(
      topJobs.map((job) =>
        prisma.predictionHistory.create({
          data: {
            userId,
            predictedRoles: String(job.job ?? "Unknown"),
            confidenceScores: String(job.confidence ?? 0),
            degree,
            specialization,
          },
        }),
      ),
    );

    return NextResponse.json(
      {
        message: "Predictions saved successfully",
        records,
        predictionResult,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error saving predictions:", error);
    return NextResponse.json(
      { error: "Failed to save predictions" },
      { status: 500 },
    );
  }
}

export async function GET(req) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const history = await prisma.predictionHistory.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    const sortedHistory = history.sort((a, b) => {
      const scoreA = parseFloat(String(a.confidenceScores).replace("%", ""));
      const scoreB = parseFloat(String(b.confidenceScores).replace("%", ""));
      const safeA = Number.isNaN(scoreA) ? 0 : scoreA;
      const safeB = Number.isNaN(scoreB) ? 0 : scoreB;

      if (safeA === safeB) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return safeB - safeA;
    });

    return NextResponse.json(sortedHistory);
  } catch (error) {
    console.error("Error fetching predictions:", error);
    return NextResponse.json(null);
  }
}
