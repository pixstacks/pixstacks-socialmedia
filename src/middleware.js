import { NextResponse } from "next/server";

export function middleware(req) {
  const token = req.cookies.get("authToken")?.value;
  const role = req.cookies.get("userRole")?.value;
  const { pathname } = req.nextUrl;

  const publicRoutes = ["/", "/signin", "/signup"];

  // ✅ If logged in
  if (token && role) {

    // ✅ Prevent access to auth pages
    if (pathname === "/signin" || pathname === "/signup") {
      const redirectPath =
        role === "Admin" ? "/admin/dashboard" : "/user/dashboard";
      return NextResponse.redirect(new URL(redirectPath, req.url));
    }

    // ✅ ALWAYS allow home page
    if (pathname === "/"|| pathname === "/faq") {
      return NextResponse.next();
    }

    // ✅ Role based protection
    if (pathname.startsWith("/admin") && role !== "Admin") {
      return NextResponse.redirect(new URL("/notfound", req.url));
    }

    if (pathname.startsWith("/user") && role !== "User") {
      return NextResponse.redirect(new URL("/notfound", req.url));
    }

    return NextResponse.next();
  }

  // ✅ Not logged in users
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // ❌ Block protected routes
  if (pathname.startsWith("/admin") || pathname.startsWith("/user")) {
    return NextResponse.redirect(new URL("/signin", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/signin", "/signup", "/admin/:path*", "/user/:path*"],
};
