import { useCallback, useEffect, useState } from "react";
import { hardStopDue, activeProfile, isFinishedBook } from "./state/selectors";
import { useAppState } from "./state/useAppState";
import { todayKey } from "./state/util";
import type { Ctx, Route, ScreenProps } from "./ui/types";
import { ParentalGate } from "./ui/screens/Gate";
import { Accueil, ChoixProfil, CreationProfil, ReglagesParent, Recompenses } from "./ui/screens/Entree";
import {
  CarteThemes,
  CouvertureFin,
  FinSerie,
  HardStop,
  MicroDefi,
  PageLivre,
  Parcours,
  PuzzleEcran,
  Quiz,
} from "./ui/screens/Jeu";
import { Bibliotheque } from "./ui/screens/Biblio";

// Écrans qui consomment du temps d'écran (§4.2).
const TIMED_ROUTES: Route[] = [
  "carte-themes", "parcours", "puzzle", "quiz", "page-livre", "fin-serie", "micro-defi", "couverture-fin", "bibliotheque",
];
// Écrans accessibles sans profil actif.
const NO_PROFILE_ROUTES: Route[] = ["accueil", "choix-profil", "creation-profil", "parental-gate"];

export function App() {
  const { state, dispatch } = useAppState();
  const [route, setRoute] = useState<Route>("accueil");
  const [ctx, setCtx] = useState<Ctx>({});
  const [gateNext, setGateNext] = useState<{ route: Route; ctx: Ctx }>({ route: "accueil", ctx: {} });
  const profile = activeProfile(state);

  const go = useCallback((r: Route, c: Ctx = {}) => {
    setCtx(c);
    setRoute(r);
  }, []);

  const gate = useCallback((r: Route, c: Ctx = {}) => {
    setGateNext({ route: r, ctx: c });
    setRoute("parental-gate");
  }, []);

  const endUnit = useCallback(
    (r: Route, c: Ctx = {}) => {
      if (profile && hardStopDue(profile, todayKey())) go("hard-stop");
      else go(r, c);
    },
    [profile, go],
  );

  // Temps d'écran : +10 s toutes les 10 s sur les écrans de jeu.
  const profileId = profile?.profileId;
  useEffect(() => {
    if (!profileId || !TIMED_ROUTES.includes(route)) return;
    const id = window.setInterval(() => dispatch({ type: "time/add", seconds: 10, day: todayKey() }), 10_000);
    return () => window.clearInterval(id);
  }, [profileId, route, dispatch]);

  const effective: Route = !profile && !NO_PROFILE_ROUTES.includes(route) ? "accueil" : route;
  const props: ScreenProps = { state, profile, ctx, dispatch, go, gate, endUnit };

  let screen: JSX.Element;
  switch (effective) {
    case "accueil": screen = <Accueil {...props} />; break;
    case "choix-profil": screen = <ChoixProfil {...props} />; break;
    case "creation-profil": screen = <CreationProfil {...props} />; break;
    case "parental-gate":
      screen = <ParentalGate onPass={() => go(gateNext.route, gateNext.ctx)} onCancel={() => go("accueil")} />;
      break;
    case "reglages-parent": screen = <ReglagesParent {...props} />; break;
    case "recompenses": screen = <Recompenses {...props} />; break;
    case "carte-themes": screen = <CarteThemes {...props} />; break;
    case "parcours": screen = <Parcours {...props} />; break;
    case "puzzle": screen = <PuzzleEcran {...props} />; break;
    case "quiz": screen = <Quiz {...props} />; break;
    case "page-livre": screen = <PageLivre {...props} />; break;
    case "fin-serie": screen = <FinSerie {...props} />; break;
    case "micro-defi": screen = <MicroDefi {...props} />; break;
    case "couverture-fin": screen = <CouvertureFin {...props} />; break;
    case "hard-stop": screen = <HardStop {...props} />; break;
    case "bibliotheque": screen = <Bibliotheque {...props} />; break;
    default: screen = <Accueil {...props} />;
  }

  return <div className="app" data-route={effective} data-finished={profile?.books.some(isFinishedBook) ?? false}>{screen}</div>;
}
