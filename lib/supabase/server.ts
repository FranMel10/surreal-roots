import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Usa la service_role key: solo se importa desde API routes (server),
// nunca desde componentes "use client". Puede saltarse RLS por diseño,
// así que toda validación de negocio pasa por acá, no por el cliente.
export function createServiceClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}
