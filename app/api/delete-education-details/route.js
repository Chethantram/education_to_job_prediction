import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function DELETE(req) {
  try {
    const body = await req.json();
    const { userId, educationId } = body;

    if(!userId) {
        return NextResponse.json({ message: "Missing userId" }, { status: 400 });
    }

    if (!educationId) {
      return NextResponse.json({ message: "Missing educationId" }, { status: 400 });
    }

    // Delete the specific education record
    await prisma.education.delete({
      where: { id: educationId },

    });

    const remainingEducationCount = await prisma.education.count({
      where: { userId },
    });

    // Keep completion flag in sync with remaining records
    await prisma.user.update({
      where: { id: userId },
      data: { isEducationComplete: remainingEducationCount > 0 },
    });
    
            
    return NextResponse.json(
      { message: "Education details deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Error deleting education", error: error.message },
      { status: 500 }
    );
  }
}
