import { NextResponse } from "next/server";

export async function GET(req) {
    // Clear the authentication cookie
    try {
        const response = NextResponse.json({ message: "Logged out successfully" },{status: 200});
        response.cookies.set("token", "", {expires: new Date(0) });
        return response;
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
