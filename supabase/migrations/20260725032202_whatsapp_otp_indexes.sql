-- Índices para el flujo de verificación por WhatsApp (OTP invertido):
-- el webhook busca por code en cada mensaje entrante, y phone_number
-- sirve para lookups de soporte/reenvío.
create index if not exists idx_whatsapp_verifications_code
  on whatsapp_verifications (code);

create index if not exists idx_whatsapp_verifications_phone_number
  on whatsapp_verifications (phone_number);
