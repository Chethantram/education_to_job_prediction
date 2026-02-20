import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, degree, specialization, university, cgpa, yearOfCompletion } = body;

    if (!userId || !degree || !specialization || !university) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    // Create new education record (allows multiple)
    const newEducation = await prisma.education.create({
      data: {
        userId,
        degree,
        specialization,
        university,
        cgpa: cgpa ? parseFloat(cgpa) : 0,
        yearOfCompletion: yearOfCompletion ? Number(yearOfCompletion) : new Date().getFullYear(),
      },
    });

    // Update user to mark education as complete
    const user = await prisma.user.update({
      where: { id: userId },
      data: { isEducationComplete: true },
      include: { education: true },
    });

    return NextResponse.json(
      {
        message: "Educational details saved successfully!",
        user,
        education: newEducation,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error saving education:", error);
    return NextResponse.json(
      { message: "Error saving education", error: error.message },
      { status: 500 }
    );
  }
}

export async function GET(req) {
  try {
    const { searchParams } = req.nextUrl;
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ message: "Missing userId" }, { status: 400 });
    }

    // Fetch the first education record (most recent)
    const education = await prisma.education.findFirst({
      where: { userId },
    });

    if (!education) {
      return NextResponse.json(
        { message: "No education details found", education: null },
        { status: 200 } // Return 200 with null instead of 404
      );
    }

    return NextResponse.json({ education }, { status: 200 });
  } catch (error) {
    console.error("Error fetching education details:", error);
    return NextResponse.json(
      { message: "Error fetching education details", error: error.message },
      { status: 500 }
    );
  }
}