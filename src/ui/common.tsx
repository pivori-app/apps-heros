import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Screen({ title, onBack, children }: { title: string; onBack?: () => void; children: ReactNode }) {
  return (
    <main className="screen">
      <header className="screen-head">
        {onBack && (
          <button className="btn btn-ghost" onClick={onBack} aria-label="Retour">
            ←
          </button>
        )}
        <h1>{title}</h1>
      </header>
      {children}
    </main>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" };

export function Btn({ variant = "primary", className, ...rest }: BtnProps) {
  return <button {...rest} className={`btn btn-${variant} ${className ?? ""}`.trim()} />;
}

export function speak(text: string): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "fr-FR";
  window.speechSynthesis.speak(u);
}

export function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

/** Le préfixe [PROVISOIRE] ne doit jamais atteindre l'enfant en production. */
export function visibleText(text: string): string {
  return import.meta.env.DEV ? text : text.replace(/\[PROVISOIRE\]\s*/g, "");
}
