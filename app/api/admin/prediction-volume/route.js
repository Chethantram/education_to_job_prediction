import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const range = searchParams.get("range") || "weekly"; // "weekly" | "daily"

    const now = new Date();
    let volumes = [];

    if (range === "weekly") {
      // Last 7 days — count predictions per day
      const days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(now);
        date.setDate(now.getDate() - (6 - i));
        return date;
      });

      volumes = await Promise.all(
        days.map(async (day) => {
          const start = new Date(day);
          start.setHours(0, 0, 0, 0);
          const end = new Date(day);
          end.setHours(23, 59, 59, 999);

          return prisma.predictionHistory.count({
            where: {
              createdAt: { gte: start, lte: end },
            },
          });
        })
      );
    } else {
      // Daily — last 7 hours, count predictions per hour
      const hours = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(now);
        date.setHours(now.getHours() - (6 - i));
        return date;
      });

      volumes = await Promise.all(
        hours.map(async (hour) => {
          const start = new Date(hour);
          start.setMinutes(0, 0, 0);
          const end = new Date(hour);
          end.setMinutes(59, 59, 999);

          return prisma.predictionHistory.count({
            where: {
              createdAt: { gte: start, lte: end },
            },
          });
        })
      );
    }

    return NextResponse.json({ volumes });
  } catch (error) {
    console.error("Prediction volume error:", error);
    return NextResponse.json(
      { message: "Failed to fetch prediction volume." },
      { status: 500 }
    );
  }
}