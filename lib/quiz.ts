// The skin quiz: 5 questions, each answer worth 0 (burns most) to 4 (burns least).
// See DECISIONS.md, section 3.

import type { Lang } from "./i18n";

type T = Record<Lang, string>;
export type QuizOption = { label: T; points: number; swatch: string };
export type QuizQuestion = { id: string; title: T; help: T; options: QuizOption[]; chart?: boolean };

const skin = ["#F6E0D3", "#EBC5A6", "#D6A27C", "#B47850", "#875234", "#583421"];
const hair = { red: "#B5482A", blonde: "#E6C77A", lightBrown: "#A0703F", darkBrown: "#5A3A22", black: "#1F1A17" };
const eyes = { blueGrey: "#7FA7C9", greenHazel: "#7E9A55", lightBrown: "#A87A44", darkBrown: "#5C3A1E", veryDark: "#2E1D12" };

export const QUESTIONS: QuizQuestion[] = [
  {
    id: "tone",
    chart: true,
    title: { es: "¿Cuál se parece más a tu tono de piel?", en: "Which one looks most like your skin tone?" },
    help: { es: "Mira la parte de adentro de tu brazo, donde casi no le da el sol.", en: "Look at the inside of your arm, where the sun rarely reaches." },
    options: [
      { label: { es: "Muy clara", en: "Very light" }, points: 0, swatch: skin[0] },
      { label: { es: "Clara", en: "Light" }, points: 1, swatch: skin[1] },
      { label: { es: "Media", en: "Medium" }, points: 2, swatch: skin[2] },
      { label: { es: "Trigueña", en: "Olive / tan" }, points: 3, swatch: skin[3] },
      { label: { es: "Morena", en: "Brown" }, points: 4, swatch: skin[4] },
      { label: { es: "Muy morena", en: "Deep brown" }, points: 5, swatch: skin[5] },
    ],
  },
  {
    id: "burn",
    title: { es: "¿Qué te pasa después de 30 minutos al sol sin bloqueador?", en: "What happens after 30 minutes in the sun without sunscreen?" },
    help: { es: "Piensa en el inicio del verano, antes de broncearte.", en: "Think of the start of summer, before any tan." },
    options: [
      { label: { es: "Siempre me quemo", en: "I always burn" }, points: 0, swatch: skin[0] },
      { label: { es: "Casi siempre me quemo", en: "I usually burn" }, points: 1, swatch: skin[1] },
      { label: { es: "A veces me quemo", en: "I sometimes burn" }, points: 2, swatch: skin[2] },
      { label: { es: "Casi nunca me quemo", en: "I rarely burn" }, points: 3, swatch: skin[3] },
      { label: { es: "Nunca me quemo", en: "I never burn" }, points: 4, swatch: skin[4] },
    ],
  },
  {
    id: "tan",
    title: { es: "¿Te bronceas?", en: "Do you tan?" },
    help: { es: "Después de unos días al sol.", en: "After a few days in the sun." },
    options: [
      { label: { es: "Nunca, solo me quemo", en: "Never, I just burn" }, points: 0, swatch: skin[0] },
      { label: { es: "Un poquito", en: "A little" }, points: 1, swatch: skin[1] },
      { label: { es: "Un bronceado medio", en: "A medium tan" }, points: 2, swatch: skin[2] },
      { label: { es: "Fácil y profundo", en: "Easily and deeply" }, points: 3, swatch: skin[3] },
      { label: { es: "Mi piel ya es morena oscura", en: "My skin is already deep brown" }, points: 4, swatch: skin[5] },
    ],
  },
  {
    id: "hair",
    title: { es: "¿De qué color es tu pelo natural?", en: "What is your natural hair color?" },
    help: { es: "Sin tinte.", en: "Before any dye." },
    options: [
      { label: { es: "Pelirrojo", en: "Red" }, points: 0, swatch: hair.red },
      { label: { es: "Rubio", en: "Blonde" }, points: 1, swatch: hair.blonde },
      { label: { es: "Castaño claro", en: "Light brown" }, points: 2, swatch: hair.lightBrown },
      { label: { es: "Castaño oscuro", en: "Dark brown" }, points: 3, swatch: hair.darkBrown },
      { label: { es: "Negro", en: "Black" }, points: 4, swatch: hair.black },
    ],
  },
  {
    id: "eyes",
    title: { es: "¿De qué color son tus ojos?", en: "What color are your eyes?" },
    help: { es: "Los ojos claros suelen ir con piel que se quema más rápido.", en: "Light eyes often go with skin that burns faster." },
    options: [
      { label: { es: "Azul claro o gris", en: "Light blue or grey" }, points: 0, swatch: eyes.blueGrey },
      { label: { es: "Verde o avellana", en: "Green or hazel" }, points: 1, swatch: eyes.greenHazel },
      { label: { es: "Café claro", en: "Light brown" }, points: 2, swatch: eyes.lightBrown },
      { label: { es: "Café oscuro", en: "Dark brown" }, points: 3, swatch: eyes.darkBrown },
      { label: { es: "Café muy oscuro", en: "Very dark brown" }, points: 4, swatch: eyes.veryDark },
    ],
  },
  {
    id: "freckles",
    title: { es: "¿Tienes pecas?", en: "Do you have freckles?" },
    help: { es: "En la cara, hombros o brazos.", en: "On your face, shoulders or arms." },
    options: [
      { label: { es: "Muchas", en: "Lots" }, points: 0, swatch: "#C98A5E" },
      { label: { es: "Algunas", en: "Some" }, points: 1, swatch: "#D9A57E" },
      { label: { es: "Pocas", en: "A few" }, points: 2, swatch: "#E7C2A2" },
      { label: { es: "Ninguna", en: "None" }, points: 3, swatch: "#F3DFCB" },
    ],
  },
];

// Points (0–24) → skin type 1–6, with "burning wins" caps. See DECISIONS.md, section 3.
// With only the 5 original answers (what the database stores), the old table (0–19) is used.
export function skinTypeFrom(answers: number[]): number {
  const total = answers.reduce((s, p) => s + p, 0);
  const withTone = answers.length === QUESTIONS.length;
  const bands = withTone ? [4, 9, 13, 17, 21] : [3, 7, 11, 14, 17]; // highest points for types 1..5
  let type = 6;
  for (let i = 0; i < bands.length; i++) if (total <= bands[i]) { type = i + 1; break; }
  const burn = answers[withTone ? QUESTIONS.findIndex((q) => q.id === "burn") : 0];
  if (burn === 0) type = Math.min(type, 2); // "I always burn" → type 2 at most
  if (burn === 1) type = Math.min(type, 3); // "I usually burn" → type 3 at most
  return type;
}

export const SKIN_TONES = skin;

export const SKIN_TYPES: { name: T; text: T }[] = [
  { name: { es: "Siempre se quema", en: "Always burns" }, text: { es: "Tu piel se quema rápido. Tus planes serán cortos y con mucha sombra.", en: "Your skin burns fast. Your plans will be short, with lots of shade." } },
  { name: { es: "Se quema fácil", en: "Burns easily" }, text: { es: "Puedes tomar un poco de color, despacio. Bloques de sol cortos y bloqueador seguido.", en: "You can get a little color, slowly. Short sun blocks and frequent sunscreen." } },
  { name: { es: "A veces se quema", en: "Sometimes burns" }, text: { es: "Te bronceas poco a poco. Los planes suben de a poquito.", en: "You tan gradually. Plans build up a little at a time." } },
  { name: { es: "Casi nunca se quema", en: "Rarely burns" }, text: { es: "Te bronceas bien, pero el UV alto igual te puede quemar.", en: "You tan well, but high UV can still burn you." } },
  { name: { es: "Muy rara vez se quema", en: "Very rarely burns" }, text: { es: "Tu piel aguanta bien el sol. El bloqueador la protege a largo plazo.", en: "Your skin handles sun well. Sunscreen still protects it long-term." } },
  { name: { es: "Nunca se quema", en: "Never burns" }, text: { es: "Casi nunca te quemas, pero el UV igual daña la piel. Tus planes siempre incluyen bloqueador.", en: "Burns are rare for you, but UV still damages skin. Your plans always include sunscreen." } },
];
