import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/adminAuth";

const isAdminRoute = createRouteMatcher(["/admin(.*)", "/api/admin(.*)"]);
const isCustomerApi = createRouteMatcher([
  "/api/orders(.*)",
  "/api/customer(.*)",
  "/api/cashback(.*)",
  "/api/rewards/redeem(.*)",
  "/api/benefits/claim(.*)",
]);

export default clerkMiddleware(
  async (auth, req) => {
    const { pathname } = req.nextUrl;

    if (isAdminRoute(req)) {
      if (pathname === "/admin/login" || pathname === "/api/admin/login") {
        return NextResponse.next();
      }

      const token = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
      if (!(await verifyAdminSessionToken(token))) {
        if (pathname.startsWith("/api/admin")) {
          return NextResponse.json({ error: "No autorizado" }, { status: 401 });
        }
        return NextResponse.redirect(new URL("/admin/login", req.url));
      }

      return NextResponse.next();
    }

    if (isCustomerApi(req)) {
      if (!auth().userId) {
        return NextResponse.json({ error: "Entrá con tu correo para continuar" }, { status: 401 });
      }
      return NextResponse.next();
    }

    // Portal y checkout se protegen en el layout/página para no cortar el handshake de Clerk.
  },
  (req) => ({
    signInUrl: new URL("/sign-in", req.url).href,
    signUpUrl: new URL("/sign-up", req.url).href,
  })
);

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
