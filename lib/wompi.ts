const WOMPI_AUTH_URL = "https://id.wompi.sv/connect/token";
const WOMPI_API_URL = "https://api.wompi.sv/EnlacePago";

// Cache en memoria del access_token — vive mientras el proceso de Node esté
// arriba (una instancia serverless puede reusarlo entre invocaciones "warm").
let cachedToken: string | null = null;
let cachedTokenExpiresAt = 0; // epoch ms

// Margen de seguridad para no usar un token que expira en el mismo instante
// en que Wompi recibe la request.
const EXPIRY_BUFFER_MS = 30_000;

type WompiTokenResponse = {
  access_token: string;
  expires_in: number; // segundos
  token_type: string;
};

export async function getWompiToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedTokenExpiresAt) {
    return cachedToken;
  }

  const clientId = process.env.WOMPI_APP_ID;
  const clientSecret = process.env.WOMPI_API_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "Faltan WOMPI_APP_ID y/o WOMPI_API_SECRET en las variables de entorno."
    );
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
    audience: "wompi_api",
  });

  let res: Response;
  try {
    res = await fetch(WOMPI_AUTH_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
  } catch (err) {
    throw new Error(
      `No se pudo conectar con Wompi para autenticar: ${(err as Error).message}`
    );
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `Autenticación con Wompi falló (${res.status} ${res.statusText}). ${detail}`
    );
  }

  const data = (await res.json()) as WompiTokenResponse;

  if (!data.access_token) {
    throw new Error("Wompi no devolvió un access_token válido.");
  }

  cachedToken = data.access_token;
  cachedTokenExpiresAt = Date.now() + data.expires_in * 1000 - EXPIRY_BUFFER_MS;

  return cachedToken;
}

type CrearEnlacePagoParams = {
  identificadorEnlaceComercio: string;
  monto: number;
  nombreProducto: string;
  urlRedirect: string;
  urlWebhook: string;
};

type CrearEnlacePagoResult = {
  idEnlace: string;
  urlEnlace: string;
  urlQrCodeEnlace: string;
  estaProductivo: boolean;
};

export async function crearEnlacePago(
  params: CrearEnlacePagoParams
): Promise<CrearEnlacePagoResult> {
  const token = await getWompiToken();

  let res: Response;
  try {
    res = await fetch(WOMPI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(params),
    });
  } catch (err) {
    throw new Error(
      `No se pudo conectar con Wompi para crear el enlace de pago: ${(err as Error).message}`
    );
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `No se pudo crear el enlace de pago en Wompi (${res.status} ${res.statusText}). ${detail}`
    );
  }

  const data = (await res.json()) as CrearEnlacePagoResult;

  if (!data.idEnlace || !data.urlEnlace) {
    throw new Error("Wompi no devolvió un enlace de pago válido.");
  }

  return {
    idEnlace: data.idEnlace,
    urlEnlace: data.urlEnlace,
    urlQrCodeEnlace: data.urlQrCodeEnlace,
    estaProductivo: data.estaProductivo,
  };
}
