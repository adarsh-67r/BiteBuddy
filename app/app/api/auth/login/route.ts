import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { SWIGGY, REDIRECT_URI } from "@/lib/swiggy";

let clientId: string | undefined; // shortcut: in-memory DCR client, re-registers on server restart; fine for a local demo

async function getClientId() {
  if (clientId) return clientId;
  const res = await fetch(`${SWIGGY}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_name: "BiteBuddy Campus Meal Pass (prototype)",
      redirect_uris: [REDIRECT_URI],
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: "none",
    }),
  });
  if (!res.ok) throw new Error(`Client registration failed: ${res.status} ${await res.text()}`);
  clientId = (await res.json()).client_id as string;
  return clientId;
}

const b64url = (b: Buffer) => b.toString("base64url");

export async function GET() {
  const id = await getClientId();
  const verifier = b64url(randomBytes(32));
  const state = b64url(randomBytes(16));
  const url = new URL(`${SWIGGY}/auth/authorize`);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: id,
    redirect_uri: REDIRECT_URI,
    code_challenge: b64url(createHash("sha256").update(verifier).digest()),
    code_challenge_method: "S256",
    state,
    scope: "mcp:tools",
  }).toString();

  const res = NextResponse.redirect(url);
  const opts = { httpOnly: true, sameSite: "lax" as const, path: "/", maxAge: 600 };
  res.cookies.set("pkce", JSON.stringify({ verifier, state, id }), opts);
  return res;
}
