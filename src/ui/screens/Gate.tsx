import { useEffect, useRef, useState } from "react";
import { Btn, Screen } from "../common";

interface Props {
  onPass: () => void;
  onCancel: () => void;
}

const HOLD_MS = 3000;

// Parental gate (§9a.2) : calcul à deux chiffres + maintien de 3 s.
// ATTENTION : ce n'est pas une vérification parentale vérifiable (VPC). Voir docs/ARCHITECTURE.md.
export function ParentalGate({ onPass, onCancel }: Props) {
  const [[a, b]] = useState(() => [11 + Math.floor(Math.random() * 79), 3 + Math.floor(Math.random() * 7)]);
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);
  const [solved, setSolved] = useState(false);
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  const check = () => {
    if (Number(value) === a * b) setSolved(true);
    else setWrong(true);
  };
  const startHold = () => {
    setHolding(true);
    timer.current = window.setTimeout(() => { setHolding(false); onPass(); }, HOLD_MS);
  };
  const stopHold = () => {
    setHolding(false);
    if (timer.current) window.clearTimeout(timer.current);
  };

  return (
    <Screen title="Espace parent" onBack={onCancel}>
      {!solved ? (
        <>
          <p>Réservé aux adultes. Combien font {a} × {b} ?</p>
          <div className="row">
            <input inputMode="numeric" aria-label="Réponse" value={value} onChange={(e) => setValue(e.target.value)} />
            <Btn onClick={check}>Valider</Btn>
          </div>
          {wrong && <p role="alert" className="error">Ce n'est pas la bonne réponse. Réessaie.</p>}
        </>
      ) : (
        <>
          <p>Maintiens le bouton enfoncé pendant 3 secondes pour continuer.</p>
          <Btn
            onPointerDown={startHold}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !holding) startHold(); }}
            onKeyUp={stopHold}
          >
            {holding ? "Continue de maintenir…" : "Maintenir pour continuer"}
          </Btn>
        </>
      )}
    </Screen>
  );
}
