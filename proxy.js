import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

export async function proxy(request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  console.log("token", token);

  if (!token) return NextResponse.redirect(new URL("/login", request.url));

  try {
    const verifyUser = jwt.verify(token, JWT_SECRET);
    if (!verifyUser) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  } catch (error) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: ["/auth/me","/profile"], // protect profile route
};
