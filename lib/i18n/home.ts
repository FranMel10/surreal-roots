import type { Locale } from "@/lib/i18n/locale";

const copy = {
  es: {
    heroAlt: "Gatos de tres ojos en un cafetal, ilustración surrealista de Surreal Roots",
    heroLine1: "Ordená tu café.",
    heroLine2: "Ganá con cada pedido.",
    heroBody:
      "Podés pasar a traer tu café en nuestras tiendas asociadas, o te lo dejamos en la puerta de tu casa: agregá la dirección. También podés afiliarte para vender nuestro café y ganar un ingreso extra.",
    menu: "Ver menú",
    affiliate: "Afiliate a Surreal Roots",
    stepsTitle: "Así pedís",
    steps: [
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
    ],
    saturnaliaTitle: "Dos libras de Navidad",
    saturnaliaBody: "Rubí Navideño y Menta Lunar. Bourbon de Apaneca-Ilamatepec, $8 la libra, mientras dure la temporada.",
    poundsTitle: "Libras de la casa",
    poundsBody: "Café de altura. Fincas de Ahuachapán y Apaneca. Bolsa premium para llevar a todos lados.",
    benefitsTitle: "Beneficios de hacer tu perfil",
    benefits: [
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
    ],
    prizesKicker: "Premios",
    prizesTitle: "Girá, juntá puntos, reclama regalos",
    prizesBody:
      "Ruleta una vez al día. Puntos canjeables en Premios — marcas asociadas y piezas de la casa, como la prensa francesa Surreal Roots.",
    prizesCta: "Crear perfil y ver premios",
    commissionKicker: "Comisión",
    commissionTitle: "Vendé la marca y ganá",
    commissionBody:
      "Compartí la app, te capacitamos y cobrás por cada orden que entre por tu recomendación. Ganancia desde que alguien pide con tu referido.",
    commissionCta: "Quiero afiliarme",
    commissionCta2: "Tengo un local o quiero vender",
    todayTitle: "¿Qué se te antoja hoy?",
    account: "Crear cuenta",
    brandKicker: "La marca",
    brandTitle: "Café y tecnología, desde El Salvador",
    brandBody:
      "Surreal Roots lo crearon sus propios emprendedores, con formación en ingeniería de sistemas. El café es la raíz. La plataforma es la forma de llevarla más lejos.",
    brandCta: "Nuestra historia",
    pwaKicker: "En tu celular",
    pwaTitle: "Llevate Surreal Roots al inicio",
    pwaBody:
      "No hace falta App Store ni Google Play. La abrís en el navegador, la agregás al inicio, y se siente como una app. Así vamos camino a las tiendas.",
    pwaCta: "Agregar a inicio",
    pwaAlt: "Celular con Surreal Roots en la pantalla de inicio, sin descargar de una tienda",
    pwaIphone: "Safari → Compartir → Agregar a pantalla de inicio.",
    pwaAndroid: "Chrome → menú ⋮ → Instalar app.",
    season: "Saturnalia · colección de temporada",
    nav: [
      { href: "/menu", label: "Menú" },
      { href: "/aliados", label: "Aliados" },
      { href: "/portal", label: "Portal" },
      { href: "/afiliate", label: "Afiliate" },
    ],
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    footer: {
      "/historia": "Nuestra historia",
      "/terminos": "Términos y Condiciones",
      "/privacidad": "Política de Privacidad",
      "/cookies": "Política de Cookies",
      "/devoluciones": "Cambios, devoluciones y reembolsos",
      "/envios": "Envíos y delivery",
      "/fidelidad": "Programa de fidelidad",
      "/programa-de-afiliados": "Programa de afiliados",
      "/contacto": "Contacto",
    },
  },
  en: {
    heroAlt: "Three-eyed cats in a coffee grove, surreal illustration by Surreal Roots",
    heroLine1: "Order your coffee.",
    heroLine2: "Earn with every order.",
    heroBody:
      "Pick it up at a partner shop, or we leave it at your door: add the address. You can also join and sell our coffee for extra income.",
    menu: "See the menu",
    affiliate: "Join Surreal Roots",
    stepsTitle: "How to order",
    steps: [
      {
        n: "01",
        title: "Choose how you want it",
        body: "Pickup at a partner shop or with Francisco, or delivery: leave the address and we bring it to your door.",
      },
      {
        n: "02",
        title: "Build your order",
        body: "Pounds, coffee to drink, or tools. The menu is open without an account; email comes in at checkout or when you join.",
      },
      {
        n: "03",
        title: "Pay and come back",
        body: "You pay, and you earn points and cashback. The next day you can spin the wheel again.",
      },
    ],
    saturnaliaTitle: "Two Christmas pounds",
    saturnaliaBody: "Rubí Navideño and Menta Lunar. Bourbon from Apaneca-Ilamatepec, $8 a pound, while the season lasts.",
    poundsTitle: "House pounds",
    poundsBody: "High-grown coffee. Farms in Ahuachapán and Apaneca. A premium bag you can take anywhere.",
    benefitsTitle: "Why make a profile",
    benefits: [
      {
        title: "15% on your first pound",
        body: "Welcome voucher. Once per customer, on your first pound from the menu.",
      },
      {
        title: "Cashback in dollars",
        body: "Usable on later orders. On some dates your order also lands in cashback offers.",
      },
      {
        title: "Surreal wheel",
        body: "Spin it once every 24 hours. Earn points to redeem gifts with our partner brands.",
      },
    ],
    prizesKicker: "Rewards",
    prizesTitle: "Spin, collect points, claim gifts",
    prizesBody:
      "The wheel once a day. Points redeemable in Rewards — partner brands and house pieces, like the Surreal Roots French press.",
    prizesCta: "Create a profile and see rewards",
    commissionKicker: "Commission",
    commissionTitle: "Sell the brand and earn",
    commissionBody:
      "Share the app, we train you, and you earn on every order that comes through your recommendation.",
    commissionCta: "I want to join",
    commissionCta2: "I have a shop or I want to sell",
    todayTitle: "What are you in the mood for?",
    account: "Create account",
    brandKicker: "The brand",
    brandTitle: "Coffee and technology, from El Salvador",
    brandBody:
      "Surreal Roots was built by its own founders, trained in systems engineering. Coffee is the root. The platform is how it travels further.",
    brandCta: "Our story",
    pwaKicker: "On your phone",
    pwaTitle: "Keep Surreal Roots on your home screen",
    pwaBody:
      "No App Store or Google Play needed. Open it in the browser, add it to your home screen, and it feels like an app. That's the path toward the stores.",
    pwaCta: "Add to home screen",
    pwaAlt: "Phone with Surreal Roots on the home screen, without a store download",
    pwaIphone: "Safari → Share → Add to Home Screen.",
    pwaAndroid: "Chrome → menu ⋮ → Install app.",
    season: "Saturnalia · seasonal collection",
    nav: [
      { href: "/menu", label: "Menu" },
      { href: "/aliados", label: "Partners" },
      { href: "/portal", label: "Portal" },
      { href: "/afiliate", label: "Join" },
    ],
    openMenu: "Open menu",
    closeMenu: "Close menu",
    footer: {
      "/historia": "Our story",
      "/terminos": "Terms and conditions",
      "/privacidad": "Privacy policy",
      "/cookies": "Cookie policy",
      "/devoluciones": "Changes, returns and refunds",
      "/envios": "Shipping and delivery",
      "/fidelidad": "Loyalty program",
      "/programa-de-afiliados": "Affiliate program",
      "/contacto": "Contact",
    },
  },
} as const;

export function homeCopy(locale: Locale) {
  return copy[locale];
}
