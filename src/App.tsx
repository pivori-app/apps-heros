import { useState } from "react";
import { BANDS, BAND_PROFILES, type Band } from "./domain/bands";
import { DEFAULT_PARENT_FLAGS } from "./domain/flags";
import { INVARIANTS } from "./domain/invariants";
import { defaultScreenTimeMin } from "./domain/screenTime";

const SCREENS = [
  "Accueil", "Choix du profil", "Carte des thèmes", "Parcours", "Puzzle", "Quiz",
  "Page de livre", "Fin de série", "Micro-défi", "Bibliothèque", "Réglages parent",
] as const;

export function App() {
  const [band, setBand] = useState<Band>("6-8");
  const profile = BAND_PROFILES[band];

  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 720, margin: "0 auto", padding: 24 }}>
      <h1>Apps Héros</h1>
      <p>Socle technique — cahier des charges v2.0, partie 1.</p>

      <section aria-labelledby="band-title">
        <h2 id="band-title">Bande d'âge (IN-10)</h2>
        <label>
          Bande :{" "}
          <select value={band} onChange={(e) => setBand(e.target.value as Band)}>
            {BANDS.map((b) => (
              <option key={b} value={b}>{b} ans</option>
            ))}
          </select>
        </label>
        <ul>
          <li>Style : {profile.famille}</li>
          <li>Registre narratif : {profile.registre === "L1" ? "Album illustré" : "Planche BD"}</li>
          <li>Temps d'écran par défaut : {defaultScreenTimeMin(band)} min</li>
        </ul>
      </section>

      <section aria-labelledby="flags-title">
        <h2 id="flags-title">Feature flags parent (par défaut)</h2>
        <ul>
          {Object.entries(DEFAULT_PARENT_FLAGS).map(([k, v]) => (
            <li key={k}>{k} : {String(v)}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="screens-title">
        <h2 id="screens-title">Écrans prévus (§4.1)</h2>
        <ol>
          {SCREENS.map((s) => <li key={s}>{s}</li>)}
        </ol>
      </section>

      <section aria-labelledby="inv-title">
        <h2 id="inv-title">Invariants</h2>
        <ul>
          {Object.entries(INVARIANTS).map(([k, v]) => (
            <li key={k}><strong>{k}</strong> — {v}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}
