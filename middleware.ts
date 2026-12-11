import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { ADMIN_SESSION_COOKIE } from "@/lib/adminAuth";
import { isClerkEnabled } from "@/lib/auth/clerkEnabled";
import { canAccessApi, canAccessPath } from "@/lib/staff/access";
import { resolveStaffFromToken } from "@/lib/staff/resolve";

const isAdminRoute = createRouteMatcher(["/admin(.*)", "/api/admin(.*)"]);
const isCustomerApi = createRouteMatcher([
  "/api/orders(.*)",
  "/api/customer(.*)",
  "/api/cashback(.*)",
  "/api/rewards/redeem(.*)",
  "/api/benefits/claim(.*)",
  "/api/roulette(.*)",
  "/api/merch(.*)",
]);

function clerkReady() {
  return isClerkEnabled();
}

function absoluteOrigin(req: NextRequest) {
  const origin = req.nextUrl.origin;
  if (origin && origin !== "null") return origin;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") ?? "https";
  return host ? `${proto}://${host}` : "https://localhost";
}

function nextWithPath(req: NextRequest) {
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-admin-path", req.nextUrl.pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

async function handleAdmin(req: NextRequest) {
  if (!isAdminRoute(req)) return null;

  const { pathname } = req.nextUrl;
  if (pathname === "/admin/login" || pathname === "/api/admin/login") {
    return nextWithPath(req);
  }

  const token = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await resolveStaffFromToken(token).catch(() => null);
  if (!session) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/admin/login", absoluteOrigin(req)));
  }

  const allowed = pathname.startsWith("/api/admin")
    ? canAccessApi(pathname, session.role)
    : canAccessPath(pathname, session.role);

  if (!allowed) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json({ error: "No tenés permiso para esto" }, { status: 403 });
    }
    return NextResponse.redirect(new URL("/admin", absoluteOrigin(req)));
  }

  return nextWithPath(req);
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

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  if (!clerkReady()) {
    return adminOnlyMiddleware(req);
  }
  return withClerk(req, event);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
