import { useState, type FormEvent } from "react";
import { BANDS, BAND_PROFILES, type Band } from "../../domain/bands";
import { SCREEN_TIME_OPTIONS_MIN } from "../../domain/screenTime";
import { isValidPseudo } from "../../domain/pseudo";
import type { ParentFlags } from "../../domain/flags";
import { MAX_PROFILES } from "../../state/model";
import { hardStopDue } from "../../state/selectors";
import { newId, nowIso, todayKey } from "../../state/util";
import { Btn, Screen } from "../common";
import type { ScreenProps } from "../types";

// 1. Accueil
export function Accueil({ state, profile, go, gate }: ScreenProps) {
  const count = Object.keys(state.profiles).length;
  function jouer() {
    if (!profile) return gate("creation-profil");
    if (hardStopDue(profile, todayKey())) return go("hard-stop");
    go(count > 1 ? "choix-profil" : "carte-themes");
  }
  return (
    <Screen title="Apps Héros">
      <p className="lead">
        {profile ? `Bonjour ${profile.pseudo} !` : "Crée un profil enfant pour commencer."}
      </p>
      <div className="stack">
        <Btn onClick={jouer}>Jouer</Btn>
        {profile?.flags.bibliotheque && (
          <Btn variant="secondary" onClick={() => go("bibliotheque")}>Ma bibliothèque</Btn>
        )}
        <Btn variant="ghost" onClick={() => gate("reglages-parent")}>Espace parent</Btn>
        <Btn variant="ghost" onClick={() => gate("recompenses")}>Récompenses</Btn>
      </div>
    </Screen>
  );
}

// 2. Choix du profil
export function ChoixProfil({ state, go, gate, dispatch }: ScreenProps) {
  const profiles = Object.values(state.profiles);
  return (
    <Screen title="Qui joue ?" onBack={() => go("accueil")}>
      <div className="stack">
        {profiles.map((p) => (
          <Btn
            key={p.profileId}
            onClick={() => {
              dispatch({ type: "profile/select", profileId: p.profileId });
              go("carte-themes");
            }}
          >
            {p.pseudo}
          </Btn>
        ))}
        {profiles.length < MAX_PROFILES && (
          <Btn variant="secondary" onClick={() => gate("creation-profil")}>Nouveau profil</Btn>
        )}
      </div>
    </Screen>
  );
}

// 3. Création de profil (parent, derrière la gate)
export function CreationProfil({ dispatch, go }: ScreenProps) {
  const [pseudo, setPseudo] = useState("");
  const [band, setBand] = useState<Band>("6-8");
  const [error, setError] = useState<string | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!isValidPseudo(pseudo)) {
      setError("Le pseudo doit faire 2 à 20 caractères : lettres sans accent, chiffres, espace, _ ou -.");
      return;
    }
    dispatch({ type: "profile/create", profileId: newId("profil"), pseudo, band, at: nowIso() });
    go("carte-themes");
  }

  return (
    <Screen title="Nouveau profil" onBack={() => go("accueil")}>
      <form onSubmit={submit} className="stack">
        <label>
          Pseudo de l'enfant
          <input value={pseudo} onChange={(e) => setPseudo(e.target.value)} maxLength={20} autoComplete="off" />
        </label>
        <label>
          Tranche d'âge
          <select value={band} onChange={(e) => setBand(e.target.value as Band)}>
            {BANDS.map((b) => (
              <option key={b} value={b}>{b} ans — style {BAND_PROFILES[b].famille}</option>
            ))}
          </select>
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <Btn type="submit">Créer le profil</Btn>
      </form>
    </Screen>
  );
}

// 4. Réglages parent (derrière la gate)
const FLAG_ROWS: [keyof ParentFlags, string][] = [
  ["livrePersonnalise", "Livre personnalisé (F16)"],
  ["microDefis", "Micro-défis après une série (F17)"],
  ["microDefisSocioEmotionnel", "Micro-défis socio-émotionnels (opt-in, F17)"],
  ["bibliotheque", "Bibliothèque (F18)"],
  ["blagues", "Petites blagues, 6 ans et plus (F14)"],
  ["hardStopSuspendu", "Suspendre le stop du temps d'écran aujourd'hui"],
];

export function ReglagesParent({ profile, dispatch, go }: ScreenProps) {
  const [custom, setCustom] = useState("");
  if (!profile) return <Screen title="Espace parent" onBack={() => go("accueil")}><p>Aucun profil.</p></Screen>;
  const at = nowIso();
  const finished = profile.books.filter((b) => b.status === "termine");

  return (
    <Screen title="Espace parent" onBack={() => go("accueil")}>
      <section>
        <h2>Profil : {profile.pseudo}</h2>
        <label>
          Tranche d'âge
          <select value={profile.band} onChange={(e) => dispatch({ type: "profile/setBand", band: e.target.value as Band, at })}>
            {BANDS.map((b) => <option key={b} value={b}>{b} ans</option>)}
          </select>
        </label>
        <p className="hint">Changer la tranche modifie le style graphique (IN-10).</p>
      </section>

      <section>
        <h2>Temps d'écran par jour</h2>
        <div className="row">
          {SCREEN_TIME_OPTIONS_MIN.map((m) => (
            <Btn
              key={m}
              variant={profile.screenTimeLimitMin === m ? "primary" : "secondary"}
              aria-pressed={profile.screenTimeLimitMin === m}
              onClick={() => dispatch({ type: "profile/setScreenTime", minutes: m, at })}
            >
              {m} min
            </Btn>
          ))}
        </div>
        <label>
          Valeur personnalisée (5 à 120 min)
          <input inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value)} />
        </label>
        <Btn variant="secondary" onClick={() => dispatch({ type: "profile/setScreenTime", minutes: Number(custom), at })}>
          Appliquer
        </Btn>
        <p className="hint">Limite actuelle : {profile.screenTimeLimitMin} min par jour.</p>
      </section>

      <section>
        <h2>Fonctionnalités</h2>
        {FLAG_ROWS.map(([key, label]) => (
          <label key={key} className="check">
            <input
              type="checkbox"
              checked={!!profile.flags[key]}
              onChange={(e) => dispatch({ type: "profile/setFlags", flags: { [key]: e.target.checked }, at })}
            />
            {label}
          </label>
        ))}
      </section>

      <section>
        <h2>Livres terminés</h2>
        {finished.length === 0 && <p className="hint">Aucun livre terminé pour l'instant.</p>}
        {finished.map((b) => (
          <div key={b.bookId} className="row">
            <span>{b.cover?.titre ?? b.themeId}</span>
            <Btn variant="secondary" onClick={() => dispatch({ type: "book/archive", bookId: b.bookId, at })}>
              Archiver
            </Btn>
          </div>
        ))}
      </section>
    </Screen>
  );
}

// 5. Récompenses (verrouillé côté parent, MVP)
export function Recompenses({ profile, go }: ScreenProps) {
  return (
    <Screen title="Récompenses" onBack={() => go("accueil")}>
      <p>Bientôt disponible.</p>
      {profile && (
        <p className="hint">Points personnels : {profile.points}. Jamais comparés entre enfants.</p>
      )}
    </Screen>
  );
}
