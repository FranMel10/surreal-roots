import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/home/SiteHeader";
import { LandingPwa } from "@/components/home/LandingPwa";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { LIBRA_CATEGORY_NAME } from "@/lib/orders/priceCart";
import { catalogShot, isSaturnalia } from "@/lib/catalog/shots";
import { SaturnaliaMark } from "@/components/home/SaturnaliaMark";
import { ClearGuestCartOnHome } from "@/components/cart/ClearGuestCartOnHome";
import { SiteFooter } from "@/components/legal/SiteFooter";

const BENEFITS = [
  {
    title: "15% en tu primera libra",
    body: "Voucher de bienvenida. Una vez por cliente, en tu primer compra de cualquier libra del menú.",
  },
  {
    title: "Cashback en dólares",
    body: "Redimible en próximas compras. En ciertas fechas del año tu pedido entra en ofertas de cashback.",
  },
  {
    title: "Ruleta Surreal",
    body: "La podés girar una vez cada 24 horas. Ganá puntos para canjear regalos con nuestras marcas aliadas.",
  },
] as const;

const STEPS = [
  {
    n: "01",
    title: "Elegí cómo lo querés",
    body: "Pickup en una tienda asociada o con Francisco, o delivery: nos dejás la dirección y te lo llevamos a la puerta.",
  },
  {
    n: "02",
    title: "Armá tu pedido",
    body: "Libras, café para tomar o utensilios. El menú se mira sin cuenta; el correo entra al pagar o al afiliarte.",
  },
  {
    n: "03",
    title: "Pagá y volvé",
    body: "Pagás, sumás puntos y cashback. Al día siguiente podés girar la ruleta otra vez.",
  },
] as const;

export default async function HomePage() {
  const customerId = await getCurrentCustomerId();
  if (customerId) redirect("/portal");

  const supabase = createServiceClient();
  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from("categories").select("id, name"),
    supabase
      .from("products")
      .select("id, category_id, name, description, price, image_url")
      .eq("is_available", true)
      .order("sort_order"),
  ]);

  const libraId = categories?.find((c) => c.name === LIBRA_CATEGORY_NAME)?.id;
  const saturnalia = (products ?? []).filter((p) => p.category_id === libraId && isSaturnalia(p.name));
  const pounds = (products ?? []).filter((p) => {
    if (p.category_id !== libraId || isSaturnalia(p.name)) return false;
    const n = p.name.toLowerCase();
    return !(n.includes("temporada") || n.includes("elixir") || n.includes("otoño") || n.includes("otono"));
  });

  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen">
      <ClearGuestCartOnHome />
      <SiteHeader />

      <section className="relative min-h-[78vh] sm:min-h-[88vh] flex items-end">
        <Image
          src="/images/home-banner.jpg"
          alt="Gatos de tres ojos en un cafetal, ilustración surrealista de Surreal Roots"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_30%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-900 via-espresso-900/70 to-espresso-900/25" />

        <div className="relative z-10 w-full px-4 sm:px-6 pb-12 sm:pb-16 pt-24 max-w-3xl mx-auto text-center text-cream">
          <h1
            className="sr-hero-in sr-hero-in-1 font-display text-[3.15rem] sm:text-8xl leading-[0.92] text-cream mb-2"
            style={{ textShadow: "0 2px 24px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)" }}
          >
            Surreal Roots
          </h1>
          <p
            className="sr-hero-in sr-hero-in-2 text-[#E8C98A] text-2xl sm:text-4xl uppercase tracking-[0.28em] font-bold mb-4"
            style={{ textShadow: "0 2px 14px rgba(0,0,0,0.8)" }}
          >
            Coffee
          </p>
          <div className="sr-hero-in sr-hero-in-2 mb-8">
            <SaturnaliaMark onDark />
          </div>
          <p className="sr-hero-in sr-hero-in-3 font-display text-3xl sm:text-5xl leading-tight mb-4 sm:mb-5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
            Ordená tu café.
            <br />
            Ganá con cada pedido.
          </p>
          <p className="sr-hero-in sr-hero-in-4 text-cream/90 text-base sm:text-lg mb-8 sm:mb-10 max-w-xl mx-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
            Podés pasar a traer tu café en nuestras tiendas asociadas, o te lo dejamos en la puerta de
            tu casa: agregá la dirección. También podés afiliarte para vender nuestro café y ganar un
            ingreso extra.
          </p>
          <div className="sr-hero-in sr-hero-in-5 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/menu"
              className="sr-press inline-block rounded-full bg-cream text-espresso-900 px-8 py-3 font-medium shadow-[0_8px_20px_rgba(0,0,0,0.35)]"
            >
              Ver menú
            </Link>
            <Link
              href="/afiliate"
              className="sr-press inline-block rounded-full border border-[#E8C98A]/80 text-[#E8C98A] px-8 py-3 font-medium"
            >
              Afiliate a Surreal Roots
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#002D96] text-white">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2">
          <div className="relative min-h-[280px]">
            <Image
              src="/images/merch/surreal-club-front.jpg"
              alt="Playera negra Surreal Club"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="px-6 py-12 sm:px-10 flex flex-col justify-center">
            <p className="text-[#FFDE59] text-[11px] uppercase tracking-[0.28em] mb-3">Surreal Merch</p>
            <h2 className="font-display text-4xl sm:text-5xl leading-none mb-3">Wear your imagination.</h2>
            <p className="text-white/80 text-sm mb-8 max-w-sm">Coffee, art and things worth wearing.</p>
            <Link
              href="/merch"
              className="sr-press inline-block w-fit bg-[#FFDE59] text-[#171717] px-6 py-3 text-xs uppercase tracking-[0.2em] font-medium"
            >
              Shop merch
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 py-12 sm:py-16 max-w-4xl mx-auto">
        <h2 className="font-display text-2xl sm:text-3xl text-center mb-8">Así pedís</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.n} className="sr-lift rounded-[20px] border border-[var(--border)] bg-[var(--card)] p-5">
              <p className="text-[#C5A572] text-xs tracking-[0.2em] mb-2">{step.n}</p>
              <p className="font-medium mb-2">{step.title}</p>
              <p className="text-sm text-espresso-400 dark:text-espresso-100">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {saturnalia.length > 0 && (
        <section className="px-4 sm:px-6 pt-12 sm:pt-16 max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <SaturnaliaMark />
            <h2 className="font-display text-2xl sm:text-3xl mt-3">Dos libras de Navidad</h2>
            <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-2 max-w-lg mx-auto">
              Rubí Navideño y Menta Lunar. Bourbon de Apaneca-Ilamatepec, $8 la libra, mientras dure la temporada.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {saturnalia.map((product) => {
              const shot = catalogShot(product.name);
              const img = shot?.src ?? product.image_url;
              return (
                <Link
                  key={product.id}
                  href={`/producto/${product.id}`}
                  className="sr-lift rounded-[24px] border border-[var(--border)] bg-[var(--card)] overflow-hidden"
                >
                  <div className="relative aspect-[3/4] bg-espresso-900">
                    {img ? (
                      <Image src={img} alt={shot?.displayName ?? product.name} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
                    ) : null}
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <p className="font-medium">{shot?.displayName ?? product.name}</p>
                    <p className="text-sm">${Number(product.price).toFixed(2)}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {pounds.length > 0 && (
        <section className="px-4 sm:px-6 py-12 sm:py-16 max-w-4xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl text-center mb-2">Libras de la casa</h2>
          <p className="text-sm text-espresso-400 dark:text-espresso-100 text-center mb-8 max-w-lg mx-auto">
            Café de altura. Fincas de Ahuachapán y Apaneca. Bolsa premium para llevar a todos lados.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            {pounds.map((product) => {
              const shot = catalogShot(product.name);
              const img = shot?.src ?? product.image_url;
              return (
                <Link
                  key={product.id}
                  href={`/producto/${product.id}`}
                  className="sr-lift rounded-[24px] border border-[var(--border)] bg-[var(--card)] overflow-hidden"
                >
                  <div className="relative aspect-[3/4] bg-espresso-900">
                    {img ? (
                      <Image src={img} alt={shot?.displayName ?? product.name} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
                    ) : null}
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <p className="font-medium">{shot?.displayName ?? product.name}</p>
                    <p className="text-sm">${Number(product.price).toFixed(2)}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="px-4 sm:px-6 py-12 sm:py-16 max-w-4xl mx-auto">
        <h2 className="font-display text-2xl sm:text-3xl text-center mb-2">Beneficios de hacer tu perfil</h2>
        <div className="grid gap-4 sm:grid-cols-3 mt-8">
          {BENEFITS.map((item) => (
            <div key={item.title} className="sr-lift rounded-[20px] border border-[var(--border)] bg-[var(--card)] p-5">
              <p className="font-medium mb-2">{item.title}</p>
              <p className="text-sm text-espresso-400 dark:text-espresso-100">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 sm:px-6 py-12 sm:py-16 max-w-4xl mx-auto">
        <div className="sr-lift rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 text-center">
          <p className="text-clay text-xs uppercase tracking-[0.22em] mb-2">Premios</p>
          <h2 className="font-display text-2xl sm:text-3xl mb-3">Girá, juntá puntos, reclama regalos</h2>
          <p className="text-sm text-espresso-400 dark:text-espresso-100 max-w-lg mx-auto mb-6">
            Ruleta una vez al día. Puntos canjeables en Premios — marcas asociadas y piezas de la casa,
            como la prensa francesa Surreal Roots.
          </p>
          <Link
            href="/sign-up?redirect_url=/portal/premios"
            className="sr-press inline-block rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-7 py-2.5 text-sm font-medium"
          >
            Crear perfil y ver premios
          </Link>
        </div>
      </section>

      <section className="px-4 sm:px-6 py-12 sm:py-16 max-w-4xl mx-auto">
        <div className="sr-lift rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8">
          <p className="text-clay text-xs uppercase tracking-[0.22em] mb-2">Comisión</p>
          <h2 className="font-display text-2xl sm:text-3xl mb-3">Vendé la marca y ganá</h2>
          <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-6 max-w-lg">
            Compartí la app, te capacitamos y cobrás por cada orden que entre por tu recomendación.
            Ganancia desde que alguien pide con tu referido.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/afiliate"
              className="sr-press inline-block rounded-full border border-[var(--border)] px-7 py-2.5 text-sm font-medium"
            >
              Quiero afiliarme
            </Link>
            <Link
              href="/afiliate#sumate"
              className="sr-press inline-block rounded-full border border-[var(--border)] px-7 py-2.5 text-sm font-medium"
            >
              Tengo un local o quiero vender
            </Link>
          </div>
        </div>
      </section>

      <LandingPwa />

      <section className="px-4 sm:px-6 py-12 sm:pb-20 max-w-xl mx-auto text-center">
        <h2 className="font-display text-2xl sm:text-3xl mb-6">¿Qué se te antoja hoy?</h2>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/menu"
            className="sr-press inline-block rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-8 py-3 font-medium"
          >
            Ver menú
          </Link>
          <Link
            href="/sign-up?redirect_url=/portal"
            className="sr-press inline-block rounded-full border border-[var(--border)] px-8 py-3 font-medium"
          >
            Crear cuenta
          </Link>
        </div>
      </section>

      <section className="px-4 sm:px-6 py-12 sm:py-16 max-w-3xl mx-auto text-center">
        <p className="text-clay text-xs uppercase tracking-[0.22em] mb-2">La marca</p>
        <h2 className="font-display text-2xl sm:text-4xl mb-3">Café y tecnología, desde El Salvador</h2>
        <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-6">
          Surreal Roots lo crearon sus propios emprendedores, con formación en ingeniería de sistemas.
          El café es la raíz. La plataforma es la forma de llevarla más lejos.
        </p>
        <Link
          href="/historia"
          className="sr-press inline-block rounded-full border border-[var(--border)] px-7 py-2.5 text-sm font-medium"
        >
          Nuestra historia
        </Link>
      </section>

      <SiteFooter />
    </div>
  );
}
