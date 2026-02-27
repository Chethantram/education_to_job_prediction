import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

export async function GET(req) {
  if (!JWT_SECRET) {
    return NextResponse.json(
      { message: "Server misconfiguration: JWT_SECRET is missing" },
      { status: 500 },
    );
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token)
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  try {
    const decoded = await jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { education: true },
    });
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: "Invalid token", error },
      { status: 401 },
    );
  }
}
