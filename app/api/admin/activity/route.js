import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "10");
    const page = parseInt(searchParams.get("page") || "1");
    const skip = (page - 1) * limit;

    const [activity, total] = await Promise.all([
      prisma.predictionHistory.findMany({
        orderBy: { createdAt: "desc" },
        take: limit,
        skip,
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.predictionHistory.count(),
    ]);

    const formatted = activity.map((item) => ({
      id: item.id,
      time: new Date(item.createdAt).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      degree: `${item.degree}, ${item.specialization}`,
      role: item.predictedRoles,
      confidence: `${Math.round(parseFloat(item.confidenceScores))}%`,
      user: item.user?.name || item.user?.email || "Unknown",
    }));

    return NextResponse.json({
      activity: formatted,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Activity fetch error:", error);
    return NextResponse.json(
      { message: "Failed to fetch activity." },
      { status: 500 }
    );
  }
}