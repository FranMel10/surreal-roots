import { pwaIconResponse } from "@/lib/pwa/iconResponse";

export const runtime = "edge";

export function GET() {
  return pwaIconResponse(512);
}
