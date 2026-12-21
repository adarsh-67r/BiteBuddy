import { NextRequest, NextResponse } from "next/server";
import { SWIGGY, REDIRECT_URI, SECURE } from "@/lib/swiggy";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const pkce = req.cookies.get("pkce")?.value;
  if (!code || !pkce) return new Response("Missing code or login session. Start again at /", { status: 400 });

  const { verifier, state: expected, id } = JSON.parse(pkce);
  if (state !== expected) return new Response("State mismatch. Start again at /", { status: 400 });

  const res = await fetch(`${SWIGGY}/auth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ grant_type: "authorization_code", code, code_verifier: verifier, redirect_uri: REDIRECT_URI, client_id: id }),
  });
  if (!res.ok) return new Response(`Token exchange failed: ${res.status} ${await res.text()}`, { status: 502 });
  const tok = await res.json();

  const out = NextResponse.redirect(new URL("/", req.url));
  out.cookies.delete("pkce");
  // shortcut: no refresh flow; token lasts 5 days, user logs in again after that
  out.cookies.set("swiggy_token", tok.access_token, { httpOnly: true, secure: SECURE, sameSite: "lax", path: "/", maxAge: tok.expires_in ?? 432000 });
  return out;
}
