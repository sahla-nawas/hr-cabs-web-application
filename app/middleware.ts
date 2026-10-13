import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

// Which roles may open which page prefixes. Adjust the paths to match your folders.
const RULES: { prefix: string; roles: string[] }[] = [
  { prefix: "/customer", roles: ["CUSTOMER", "ADMIN"] },
  { prefix: "/operations", roles: ["OPERATIONS", "ADMIN"] },
  { prefix: "/driver", roles: ["DRIVER", "ADMIN"] },
  { prefix: "/admin", roles: ["ADMIN"] },
];

export async function middleware(req: NextRequest) {
  const rule = RULES.find((r) => req.nextUrl.pathname.startsWith(r.prefix));
  if (!rule) return NextResponse.next();

  const token = req.cookies.get("hrcabs_session")?.value;
  const toLogin = () => NextResponse.redirect(new URL("/login", req.url));
  if (!token) return toLogin();

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.AUTH_SECRET));
    if (!rule.roles.includes(payload.role as string)) {
      return NextResponse.redirect(new URL("/", req.url)); // logged in but wrong role
    }
    return NextResponse.next();
  } catch {
    return toLogin();
  }
}

export const config = {
  matcher: ["/customer/:path*", "/operations/:path*", "/driver/:path*", "/admin/:path*"],
};
