import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const [totalUsers, totalPredictions, latestPrediction] = await Promise.all([
      prisma.user.count(),
      prisma.predictionHistory.count(),
      prisma.predictionHistory.findFirst({
        orderBy: { createdAt: "desc" },
      }),
    ]);

    // Dataset stats — adjust these values based on your actual infra
    const datasetUsed = 1.2;
    const datasetTotal = 1.5;
    const recordsSynced = totalPredictions;

    // Uptime — calculated from server start or a fixed reference
    const uptimeMs = process.uptime() * 1000;
    const uptimeHours = Math.floor(uptimeMs / (1000 * 60 * 60));
    const uptimeMinutes = Math.floor((uptimeMs % (1000 * 60 * 60)) / (1000 * 60));
    const uptime = `${uptimeHours}H:${String(uptimeMinutes).padStart(2, "0")}M`;

    return NextResponse.json({
      totalUsers,
      totalPredictions,
      modelAccuracy: 94.2, // static or pull from your ML engine
      systemStatus: "Active",
      uptime,
      datasetUsed,
      datasetTotal,
      recordsSynced,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json(
      { message: "Failed to fetch stats." },
      { status: 500 }
    );
  }
}