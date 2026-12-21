// Thin client for the Swiggy Food MCP (stateless JSON-RPC over HTTP).
// Docs: https://mcp.swiggy.com/builders/docs/reference/protocol.md
export const SWIGGY = "https://mcp.swiggy.com";
// Swiggy only accepts allowlisted https callbacks (or localhost); a deployed URL must be registered with builders@swiggy.in.
const HOST = process.env.VERCEL && "bitebuddyapp.vercel.app";
export const REDIRECT_URI = `${HOST ? `https://${HOST}` : "http://localhost:3000"}/api/auth/callback`;
export const SECURE = REDIRECT_URI.startsWith("https:"); // cookies: https only when deployed
// Set SWIGGY_LOGIN=on in the host's settings once Swiggy has allowlisted REDIRECT_URI.
export const CAN_LOGIN = !HOST || process.env.SWIGGY_LOGIN === "on";

// The MCP is production: only read-only tools may be called from this prototype.
const READ_ONLY = new Set(["search_menu", "search_restaurants", "get_restaurant_menu", "get_addresses"]);

export class SwiggyAuthError extends Error {}

export async function callTool(token: string, name: string, args: Record<string, unknown>) {
  if (!READ_ONLY.has(name)) throw new Error(`Tool ${name} is not allowed in the prototype`);
  const res = await fetch(`${SWIGGY}/food`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
  });
  if (res.status === 401 || res.status === 419) throw new SwiggyAuthError("Swiggy session expired");
  if (!res.ok) throw new Error(`Swiggy MCP ${name}: HTTP ${res.status}`);
  const body = await res.json();
  if (body.error) {
    if (body.error.code === -32001) throw new SwiggyAuthError(body.error.message);
    throw new Error(`Swiggy MCP ${name}: ${body.error.message}`);
  }
  const r = body.result;
  if (r?.isError) throw new Error(`Swiggy MCP ${name}: ${r.content?.[0]?.text ?? "error"}`);
  return r?.structuredContent?.data ?? r?.structuredContent;
}

// Campus to search around. Set these in .env.local for your college.
export const CAMPUS = {
  name: process.env.CAMPUS_NAME ?? "Campus Gate 1",
  lat: Number(process.env.CAMPUS_LAT ?? 12.9716),
  lng: Number(process.env.CAMPUS_LNG ?? 77.5946),
};
