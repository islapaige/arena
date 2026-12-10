// Opens the built app on a virtual phone, taps through every screen and saves screenshots
// to docs/screenshots/. Run by .github/workflows/screenshots.yml after every push.
// Needs: the site served at http://localhost:8080/arena/ and Playwright installed.

import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = "http://localhost:8080/arena";
const OUT = "docs/screenshots";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: "es-CR",
  timezoneId: "America/Costa_Rica",
});
const page = await context.newPage();
page.on("pageerror", (e) => console.log("PAGE ERROR:", e.message));

// Use the real Open-Meteo answer; if it's too slow from GitHub's computers,
// fall back to a typical Osa day so the screenshots still work.
function sampleForecast() {
  const uv = [0,0,0,0,0,0,0.05,0.7,2.05,4.6,6.4,7.55,8.3,7.4,6.05,4.1,2.1,0.55,0,0,0,0,0,0];
  const days = [0, 1, 2].map((k) => {
    const d = new Date(Date.now() - 6 * 3600e3 + k * 864e5);
    return d.toISOString().slice(0, 10);
  });
  return {
    utc_offset_seconds: -21600,
    hourly: { time: days.flatMap((d) => uv.map((_, h) => `${d}T${String(h).padStart(2, "0")}:00`)), uv_index: days.flatMap(() => uv) },
    daily: { time: days, uv_index_max: days.map(() => Math.max(...uv)) },
  };
}
await page.route("https://api.open-meteo.com/**", async (route) => {
  try {
    const resp = await route.fetch({ timeout: 10000 });
    if (!resp.ok()) throw new Error("status " + resp.status());
    await route.fulfill({ response: resp });
    console.log("Open-Meteo: real data");
  } catch {
    await route.fulfill({ json: sampleForecast() });
    console.log("Open-Meteo: too slow, used sample day");
  }
});

let n = 0;
async function shot(name, full = true) {
  n++;
  const file = `${OUT}/${String(n).padStart(2, "0")}-${name}.png`;
  await page.waitForTimeout(600);
  await page.screenshot({ path: file, fullPage: full });
  console.log("saved", file);
}
async function step(name, fn) {
  try {
    await fn();
  } catch (e) {
    console.log(`STEP FAILED (${name}):`, e.message.split("\n")[0]);
    await page.screenshot({ path: `${OUT}/zz-failed-${name}.png`, fullPage: true }).catch(() => {});
  }
}

await step("welcome", async () => {
  await page.goto(`${BASE}/`);
  await page.waitForURL(/\/welcome\/?$/, { timeout: 15000 });
  await page.getByLabel("Tu nombre").waitFor();
  await shot("welcome");
  await page.getByLabel("Tu nombre").fill("Ceci");
  await page.getByLabel("Correo").fill("ceci@example.com");
  await page.getByLabel("Contraseña").fill("playa123");
  await shot("welcome-filled", false);
  await page.getByRole("button", { name: "Crear mi cuenta" }).click();
});

await step("quiz", async () => {
  await page.waitForURL(/\/quiz\/?$/, { timeout: 15000 });
  const picks = ["Media", "A veces me quemo", "Un poquito", "Castaño claro", "Café oscuro", "Algunas"];
  for (let i = 0; i < picks.length; i++) {
    const btn = page.getByRole("button", { name: picks[i], exact: true });
    await btn.waitFor();
    if (i === 0) await shot("quiz-skin-tone-chart");
    if (i === 4) await shot("quiz-eye-colors");
    await btn.click();
  }
  await page.getByText("Tu tipo de piel").waitFor();
  await shot("quiz-result");
  await page.getByRole("link", { name: "Ver el UV de hoy" }).click();
});

await step("home", async () => {
  await page.waitForURL(/\/arena\/?$/, { timeout: 15000 });
  await page.locator("#town").waitFor();
  await shot("home-choose-town");
  await page.locator("#town").fill("Puerto Jiménez");
  await page.getByRole("button", { name: "Buscar" }).click();
  await page.getByRole("button", { name: /Puerto Jiménez.*Puntarenas/ }).first().click();
  await page.locator(".uv-card").waitFor({ timeout: 20000 });
  await shot("home-uv-today");
  await page.locator(".bar").filter({ hasText: "12" }).first().click();
  await shot("home-uv-noon", false);
  await page.getByRole("tab", { name: "Mañana" }).click();
  await shot("home-uv-tomorrow", false);
  await page.locator(".expert").first().click();
  await page.getByRole("dialog").waitFor();
  await shot("home-expert-card", false);
  await page.getByRole("button", { name: "Cerrar" }).click();
});

await step("plan", async () => {
  await page.getByRole("link", { name: /Plan/ }).first().click();
  await page.waitForURL(/\/plan\/?$/);
  await page.getByRole("button", { name: "Mañana" }).waitFor({ timeout: 20000 });
  await page.getByRole("button", { name: "Mañana" }).click();
  await page.locator("select").selectOption("480");
  await page.getByRole("button", { name: "Todo el día" }).click();
  await shot("plan-all-day");
  await page.getByRole("button", { name: "2 horas" }).click();
  await page.locator("select").selectOption("540");
  await shot("plan-2-hours");
});

await step("log", async () => {
  await page.getByRole("link", { name: "Mi piel" }).click();
  await page.waitForURL(/\/log\/?$/);
  await page.getByRole("button", { name: "Roja" }).click();
  await page.getByText("Guardado.").waitFor();
  await shot("log-red");
  await page.getByRole("link", { name: "Plan" }).click();
  await page.waitForURL(/\/plan\/?$/);
  await page.getByRole("button", { name: "Mañana" }).click();
  await page.locator("select").selectOption("540");
  await page.getByRole("button", { name: "2 horas" }).click();
  await shot("plan-after-red-burn");
});

await step("profile", async () => {
  await page.getByRole("link", { name: "Perfil" }).click();
  await page.waitForURL(/\/profile\/?$/);
  await shot("profile");
  await page.getByRole("button", { name: "English" }).click();
  await page.getByRole("link", { name: "Today" }).click();
  await page.locator(".uv-card").waitFor({ timeout: 20000 });
  await shot("home-english");
});

await browser.close();
