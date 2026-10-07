import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Usa la service_role key: solo se importa desde API routes (server),
// nunca desde componentes "use client". Puede saltarse RLS por diseño,
// así que toda validación de negocio pasa por acá, no por el cliente.
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY");
  }
  return createSupabaseClient(url, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}
