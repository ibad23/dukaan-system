import { type NextRequest, NextResponse } from "next/server";

import { createSessionClient } from "@/server/supabase";

const LOGIN_PATH = "/login";

/**
 * Runs before every page and Server Action. It does two things:
 *
 * 1. Keeps the session alive. Supabase session tokens expire after about an hour;
 *    reading the session here renews them and writes the new cookies. Pages cannot set
 *    cookies themselves, so without this step people would be logged out at random.
 * 2. Sends signed-out visitors to the login page early.
 *
 * This is a convenience, not the security check. Every page, route and Server Action
 * still checks the session and role itself (see agents/backend.md).
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createSessionClient({
    getAll: () => request.cookies.getAll(),
    setAll: (cookiesToSet, headers) => {
      cookiesToSet.forEach(({ name, value }) =>
        request.cookies.set(name, value),
      );
      response = NextResponse.next({ request });
      cookiesToSet.forEach(({ name, value, options }) =>
        response.cookies.set(name, value, options),
      );
      Object.entries(headers).forEach(([key, value]) =>
        response.headers.set(key, value),
      );
    },
  });

  const { data } = await supabase.auth.getClaims();
  const { pathname } = request.nextUrl;

  // Only page loads are redirected. Server Actions (POST) and API routes answer with
  // their own "signed out" result, which the UI and callers know how to handle.
  const isPageLoad = request.method === "GET" && !pathname.startsWith("/api/");
  if (!data && isPageLoad && pathname !== LOGIN_PATH) {
    const redirectResponse = NextResponse.redirect(
      new URL(LOGIN_PATH, request.url),
    );
    // Carry over any cookies Supabase cleared while finding the session invalid.
    response.cookies
      .getAll()
      .forEach((cookie) => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  }

  return response;
}

export const config = {
  // Everything except Next.js internals and static image files.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
