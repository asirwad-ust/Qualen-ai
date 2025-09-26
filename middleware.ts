import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
 
export async function middleware(request: NextRequest) {
  // Use request.headers in middleware (edge runtime)
  const sessionRes = await auth.api.getSession({ headers: request.headers });
  const isAuthed = Boolean((sessionRes as any)?.user?.id || (sessionRes as any)?.session?.id || (sessionRes as any)?.user || (sessionRes as any)?.session);
 
  if (!isAuthed) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
 
  return NextResponse.next();
}
 
export const config = {
  // Protect specific app sections (simpler & reliable)
  matcher: [
    "/dashboard/:path*",
    "/requirements/:path*",
    "/profile/:path*",
    "/settings/:path*",
  ],
};