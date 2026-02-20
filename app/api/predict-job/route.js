import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, predictionResult, degree, specialization } = body;

    if (!userId || !predictionResult || !degree || !specialization) {
      return NextResponse.json(
        {
          error:
            "Missing userId or predictionResult or degree or specialization",
        },
        { status: 400 },
      );
    }
    console.log("server : ", userId, predictionResult, degree, specialization);

    // Extract top 5 jobs and confidence scores
    const topJobs = predictionResult.top_5_jobs;

    // Create one row per prediction
    const records = await Promise.all(
      topJobs.map((job) =>
        prisma.predictionHistory.create({
          data: {
            userId,
            predictedRoles: job.job, // single role
            confidenceScores: String(job.confidence), // single score
            degree,
            specialization,
          },
        }),
      ),
    );

    return NextResponse.json(
      { message: "Predictions saved successfully", records },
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
