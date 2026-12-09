import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

// Which roles may open which page prefixes. Adjust the paths to match your folders.
const RULES: { prefix: string; roles: string[] }[] = [
  { prefix: "/customer", roles: ["CUSTOMER", "ADMIN"] },
  { prefix: "/customer-support-officer", roles: ["CUSTOMER_SUPPORT", "ADMIN"] },
  { prefix: "/customer-support", roles: ["CUSTOMER_SUPPORT", "ADMIN"] },
  { prefix: "/operations", roles: ["OPERATIONS", "ADMIN"] },
  { prefix: "/driver", roles: ["DRIVER", "ADMIN"] },
  { prefix: "/admin", roles: ["ADMIN"] },
];

export async function middleware(req: NextRequest) {
  if (
    req.nextUrl.pathname === "/admin/login" ||
    req.nextUrl.pathname === "/operations/login" ||
    req.nextUrl.pathname === "/operations/register" ||
    req.nextUrl.pathname === "/driver/login" ||
    req.nextUrl.pathname === "/driver/register" ||
    req.nextUrl.pathname === "/customer-support-officer/login"
  ) {
    return NextResponse.next();
  }

  const rule = RULES.find((r) => req.nextUrl.pathname.startsWith(r.prefix));
  if (!rule) return NextResponse.next();

  const token = req.cookies.get("hr_cabs_session")?.value;
  const toLogin = () => {
    const loginPath = req.nextUrl.pathname.startsWith("/driver")
      ? "/driver/login"
      : req.nextUrl.pathname.startsWith("/operations")
        ? "/operations/login"
        : "/login";
    return NextResponse.redirect(new URL(loginPath, req.url));
  };
  if (!token) return toLogin();

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.SESSION_SECRET));
    if (!rule.roles.includes(payload.role as string)) {
      return NextResponse.redirect(new URL("/", req.url)); // logged in but wrong role
    }
    return NextResponse.next();
  } catch {
    return toLogin();
  }
}

export const config = {
  matcher: [
    "/customer/:path*",
    "/customer-support/:path*",
    "/customer-support-officer/:path*",
    "/operations/:path*",
    "/driver/:path*",
    "/admin/:path*",
  ],
};
