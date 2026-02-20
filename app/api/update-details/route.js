import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PUT(req) {
  try {
    const body = await req.json();
    const { userId, name, educationData, educationId } = body;

    if (!userId) {
      return NextResponse.json({ message: "Missing userId" }, { status: 400 });
    }

    // Update user details (optional)
    let updatedUser = null;
    if (name?.trim()) {
      updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { name: name.trim() },
      });
    }

    // Update or create education details (optional)
    let updatedEducation = null;
    if (educationData) {
      // If specific educationId is provided, update that record
      if (educationId) {
        updatedEducation = await prisma.education.update({
          where: { id: educationId },
          data: {
            degree: educationData.degree || undefined,
            cgpa: educationData.cgpa !== undefined ? parseFloat(educationData.cgpa) : undefined,
            yearOfCompletion: educationData.yearOfCompletion ? parseInt(educationData.yearOfCompletion) : undefined,
            specialization: educationData.specialization || undefined,
            university: educationData.university || undefined,
          },
        });
      } else {
        // Otherwise, find the first education record and update it
        const existingEducation = await prisma.education.findFirst({
          where: { userId },
        });

        if (existingEducation) {
          updatedEducation = await prisma.education.update({
            where: { id: existingEducation.id },
            data: {
              degree: educationData.degree || undefined,
              cgpa: educationData.cgpa !== undefined ? parseFloat(educationData.cgpa) : undefined,
              yearOfCompletion: educationData.yearOfCompletion ? parseInt(educationData.yearOfCompletion) : undefined,
              specialization: educationData.specialization || undefined,
              university: educationData.university || undefined,
            },
          });
        } else {
          // Create new record if none exists
          updatedEducation = await prisma.education.create({
            data: {
              userId,
              ...educationData,
              cgpa: educationData.cgpa ? parseFloat(educationData.cgpa) : 0,
              yearOfCompletion: educationData.yearOfCompletion ? parseInt(educationData.yearOfCompletion) : new Date().getFullYear(),
            },
          });
        }
      }
    }

    if (updatedEducation) {
      await prisma.user.update({
        where: { id: userId },
        data: { isEducationComplete: true },
      });
    }

    return NextResponse.json(
      {
        message: "Details updated successfully",
        user: updatedUser,
        education: updatedEducation,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating details:", error);
    return NextResponse.json(
      { message: "Error updating details", error: error.message },
      { status: 500 }
    );
  }
}
