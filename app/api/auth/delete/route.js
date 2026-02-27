import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { message: "Missing userId parameter." },
        { status: 400 },
      );
    }

    // remove user's prediction history first to avoid foreign key constraints
    await prisma.predictionHistory.deleteMany({
      where: { userId },
    });

    // remove education details associated with the user
    await prisma.education.deleteMany({
      where: { userId },
    });

    // remove user account

    await prisma.user.delete({
      where: { id: userId },
    });
    return NextResponse.json(
      { message: "Account deleted successfully." },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error deleting account:", error);
    return NextResponse.json(
      { message: "Failed to delete account." },
      { status: 500 },
    );
  }
}
