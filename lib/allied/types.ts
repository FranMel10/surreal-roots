// Formas que devuelve Supabase para las tablas de comercios aliados. Se
// declaran a mano (no generadas) igual que el resto del proyecto.

export type AlliedBusiness = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string | null;
  logo_url: string | null;
  address: string | null;
  contact_phone: string | null;
  contact_whatsapp: string | null;
  instagram_url: string | null;
  referral_code: string | null;
  is_active: boolean;
  sort_order: number;
};

export type AlliedBenefit = {
  id: string;
  business_id: string;
  title: string;
  description: string | null;
  starts_on: string | null; // date en formato YYYY-MM-DD
  ends_on: string | null;
  is_active: boolean;
};

export type BenefitRedemption = {
  id: string;
  benefit_id: string;
  code: string;
  issued_at: string;
  expires_at: string;
  redeemed_at: string | null;
};

export type RedemptionStatus = "active" | "used" | "expired";
