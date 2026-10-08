import type { createServiceClient } from "@/lib/supabase/server";

type ServiceClient = ReturnType<typeof createServiceClient>;

export function clientIp(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  if (/^[a-fA-F0-9:.]{3,64}$/.test(forwarded)) return forwarded;
  return "unknown";
}

// Counts this request. Returns true when the bucket is already full.
// If the table is unavailable, allows the request so a database blip does not lock the shop out.
export async function isRateLimited(
  supabase: ServiceClient,
  bucket: string,
  limit: number,
  windowMs: number
) {
  try {
    const since = new Date(Date.now() - windowMs).toISOString();
    await supabase.from("request_limits").delete().eq("bucket", bucket).lt("created_at", since);

    const { count, error } = await supabase
      .from("request_limits")
      .select("id", { count: "exact", head: true })
      .eq("bucket", bucket)
      .gte("created_at", since);

    if (error) return false;
    if ((count ?? 0) >= limit) return true;

    await supabase.from("request_limits").insert({ bucket });
    return false;
  } catch {
    return false;
  }
}
