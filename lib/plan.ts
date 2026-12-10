// The heart of Arena: turns skin type + UV + time + goal + burn log into a day plan.
// The rule is explained in DECISIONS.md (section 6) and SYSTEM_DESIGN.md (section 5).

import { uvAtMinute, type HourUV } from "./uv";

export type Goal = 0 | 1 | 2; // 0 = just protect, 1 = light glow, 2 = some color
export type BurnResult = "fine" | "pink" | "red" | "painful";
export type BurnLog = { day: string; result: BurnResult };

export type StepKind = "sunscreen" | "sun" | "shade" | "pool" | "free" | "end";
export type StepReason = "uvHigh" | "rest" | "afterSun" | "lowSun" | "sunset" | "start" | "reapply" | "afterSwim";
export type Step = { at: number; kind: StepKind; minutes: number; uv: number; reason?: StepReason };

const BASE_MINUTES = [5, 10, 15, 20, 25, 30]; // skin type 1..6
const GOAL_FACTOR = [0.5, 0.75, 1];
const SHADE_MIN = 20;
const POOL_MIN = 20;
const MAX_SUN = 30;
const SUNSCREEN_EVERY = 120;

// UV at that hour → how much of the base we allow. UV 8+ is always 0.
export function uvFactor(uv: number): number {
  const u = Math.round(uv);
  if (u >= 8) return 0;
  if (u >= 6) return 0.5;
  if (u >= 3) return 1;
  return 1.5;
}

// Reads the burn log, oldest first, and returns how the next plan changes.
export function burnAdjust(logs: BurnLog[]): { factor: number; blocked: boolean } {
  let factor = 1;
  let blocked = false;
  let fineStreak = 0;
  for (const l of [...logs].sort((a, b) => a.day.localeCompare(b.day))) {
    if (l.result === "painful") {
      blocked = true;
      fineStreak = 0;
    } else if (l.result === "red") {
      factor *= 0.67;
      fineStreak = 0;
    } else if (l.result === "pink") {
      fineStreak = 0;
    } else {
      blocked = false;
      fineStreak++;
      if (fineStreak % 3 === 0) factor *= 1.1;
    }
    factor = Math.min(1.3, Math.max(0.3, factor));
  }
  return { factor: Math.round(factor * 100) / 100, blocked };
}

// Sun minutes allowed in one block at this UV.
export function sunMinutes(skinType: number, uv: number, goal: Goal, burnFactor: number): number {
  const raw = BASE_MINUTES[skinType - 1] * uvFactor(uv) * GOAL_FACTOR[goal] * burnFactor;
  const rounded = Math.round(raw / 5) * 5;
  if (rounded < 5) return 0;
  return Math.min(MAX_SUN, rounded);
}

export type PlanInput = {
  skinType: number;
  hours: HourUV[];
  start: number; // minutes after midnight
  duration: number; // minutes
  goal: Goal;
  logs: BurnLog[];
};

export function buildPlan(input: PlanInput): Step[] {
  const { skinType, hours, start, duration, goal, logs } = input;
  const { factor, blocked } = burnAdjust(logs);
  const end = start + duration;
  const uvAt = (t: number) => uvAtMinute(hours, t); // UV at that exact minute
  const steps: Step[] = [];
  const push = (s: Step) => {
    const last = steps[steps.length - 1];
    // merge back-to-back shade or free blocks with the same reason
    if (last && last.kind === s.kind && (s.kind === "shade" || s.kind === "free") && last.reason === s.reason) {
      last.minutes += s.minutes;
    } else steps.push(s);
  };

  let t = start;
  steps.push({ at: t, kind: "sunscreen", minutes: 0, uv: uvAt(t), reason: "start" });
  let lastSunscreen = t;

  while (t < end) {
    const uv = uvAt(t);
    const hourEnd = (Math.floor(t / 15) + 1) * 15; // check the UV again every 15 minutes

    if (Math.round(uv) === 0) {
      const h = Math.floor(t / 60);
      // after midday with no UV left: the sun has set, the plan is over
      if (h >= 15) {
        steps.push({ at: t, kind: "end", minutes: 0, uv, reason: "sunset" });
        return steps;
      }
      push({ at: t, kind: "free", minutes: Math.min(hourEnd, end) - t, uv, reason: "lowSun" });
      t = Math.min(hourEnd, end);
      continue;
    }

    const mins = blocked ? 0 : sunMinutes(skinType, uv, goal, factor);
    if (mins === 0) {
      const reason: StepReason = blocked ? "rest" : "uvHigh";
      push({ at: t, kind: "shade", minutes: Math.min(hourEnd, end) - t, uv, reason });
      t = Math.min(hourEnd, end);
      continue;
    }

    if (t - lastSunscreen >= SUNSCREEN_EVERY) {
      steps.push({ at: t, kind: "sunscreen", minutes: 0, uv, reason: "reapply" });
      lastSunscreen = t;
    }

    const sun = Math.min(mins, end - t);
    steps.push({ at: t, kind: "sun", minutes: sun, uv });
    t += sun;
    if (t >= end) break;

    const shade = Math.min(SHADE_MIN, end - t);
    push({ at: t, kind: "shade", minutes: shade, uv: uvAt(t), reason: "afterSun" });
    t += shade;
    if (t >= end) break;

    // no swim while UV is 8+: stay in the shade instead
    if (uvFactor(uvAt(t)) === 0) continue;
    const pool = Math.min(POOL_MIN, end - t);
    steps.push({ at: t, kind: "pool", minutes: pool, uv: uvAt(t) });
    t += pool;
    if (t < end) {
      steps.push({ at: t, kind: "sunscreen", minutes: 0, uv: uvAt(t), reason: "afterSwim" });
      lastSunscreen = t;
    }
  }
  return steps;
}

export function fmtTime(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")}${h < 12 ? " am" : " pm"}`;
}
