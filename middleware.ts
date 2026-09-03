import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/adminAuth";

const isAdminRoute = createRouteMatcher(["/admin(.*)", "/api/admin(.*)"]);
const isCustomerApi = createRouteMatcher([
  "/api/orders(.*)",
  "/api/customer(.*)",
  "/api/cashback(.*)",
  "/api/rewards/redeem(.*)",
  "/api/benefits/claim(.*)",
]);

function clerkReady() {
  return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);
}

function absoluteOrigin(req: NextRequest) {
  const origin = req.nextUrl.origin;
  if (origin && origin !== "null") return origin;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") ?? "https";
  return host ? `${proto}://${host}` : "https://localhost";
}

async function handleAdmin(req: NextRequest) {
  if (!isAdminRoute(req)) return null;

  const { pathname } = req.nextUrl;
  if (pathname === "/admin/login" || pathname === "/api/admin/login") {
    return NextResponse.next();
  }

  const token = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!(await verifyAdminSessionToken(token))) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/admin/login", absoluteOrigin(req)));
  }

  return NextResponse.next();
}

async function adminOnlyMiddleware(req: NextRequest) {
  return (await handleAdmin(req)) ?? NextResponse.next();
}

const withClerk = clerkMiddleware(
  async (auth, req) => {
    const admin = await handleAdmin(req);
    if (admin) return admin;

    if (isCustomerApi(req) && !auth().userId) {
      return NextResponse.json({ error: "Entrá con tu correo para continuar" }, { status: 401 });
    }
  },
  (req) => {
    const origin = absoluteOrigin(req);
    return {
      signInUrl: `${origin}/sign-in`,
      signUpUrl: `${origin}/sign-up`,
    };
  }
);

// Clerk exige que el default export sea clerkMiddleware() cuando hay claves.
export default clerkReady() ? withClerk : adminOnlyMiddleware;

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
