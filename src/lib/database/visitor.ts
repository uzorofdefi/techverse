import "server-only";
import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";

export function getVisitorIdentifier(
  request: NextRequest
): string {
  const ip =
    request.headers.get("x-nf-client-connection-ip") ||
    "unknown";

  return createHash("sha256")
    .update(ip)
    .digest("hex");
}