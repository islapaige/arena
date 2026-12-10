"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useLang } from "./LanguageProvider";
import { useSession } from "./SessionProvider";
import { Logo } from "./Logo";

// The frame around every signed-in screen: content + bottom tabs.
export function Shell({ children, nav = true }: { children: ReactNode; nav?: boolean }) {
  const { t } = useLang();
  const { store } = useSession();
  const path = usePathname();

  const tabs = [
    { href: "/", label: t.navToday, icon: <SunIcon /> },
    { href: "/plan/", label: t.navPlan, icon: <CalIcon /> },
    { href: "/log/", label: t.navLog, icon: <NoteIcon /> },
    { href: "/profile/", label: t.navProfile, icon: <UserIcon /> },
  ];
  const isOn = (href: string) => (href === "/" ? path === "/" : path.startsWith(href.slice(0, -1)));

  return (
    <div className="shell">
      <main className="app">
        <div className="brand" aria-hidden="true">
          <Logo width={74} />
          <span>Arena</span>
        </div>
        {store?.mode === "phone" && <p className="banner">{t.phoneMode}</p>}
        {children}
      </main>
      {nav && (
        <nav className="tabs" aria-label="Arena">
          {tabs.map((tab) => (
            <Link key={tab.href} href={tab.href} className={isOn(tab.href) ? "tab on" : "tab"} aria-current={isOn(tab.href) ? "page" : undefined}>
              {tab.icon}
              <span>{tab.label}</span>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}

export function Loading() {
  const { t } = useLang();
  return (
    <main className="app" style={{ justifyContent: "center", alignItems: "center" }}>
      <p className="muted">{t.loading}</p>
    </main>
  );
}

const svg = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, "aria-hidden": true };
function SunIcon() {
  return (
    <svg {...svg}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" />
    </svg>
  );
}
function CalIcon() {
  return (
    <svg {...svg}>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}
function NoteIcon() {
  return (
    <svg {...svg}>
      <path d="M12 21c-4-3-8-6-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-4 8-8 11z" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg {...svg}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1-4 4-6 8-6s7 2 8 6" />
    </svg>
  );
}
