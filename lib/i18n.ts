// Every word the app shows lives here, in Spanish and English.
// To change a sentence, change it here: no other file needs to change.

export type Lang = "es" | "en";

const es = {
  tagline: "Tu coach del sol. Aprende cómo reacciona tu piel para que disfrutes la playa sin quemarte.",
  handLine: "dolce vita, sin quemaduras",
  comingSoon: "¡Estamos construyendo Arena! Vuelve pronto.",
  notMedical: "Esto no es consejo médico.",
  switchLang: "English",
};

export type Words = typeof es;

// English must have exactly the same keys as Spanish (TypeScript checks this).
const en: Words = {
  tagline: "Your sun coach. It learns how your skin reacts, so you can enjoy the beach without getting burned.",
  handLine: "dolce vita, no sunburn",
  comingSoon: "We're building Arena! Check back soon.",
  notMedical: "This is not medical advice.",
  switchLang: "Español",
};

export const words: Record<Lang, Words> = { es, en };
