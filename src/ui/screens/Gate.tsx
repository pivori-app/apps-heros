import { useState } from "react";
import { Btn, Screen } from "../common";

interface Props {
  onPass: () => void;
  onCancel: () => void;
}

// 4. Parental gate : question de calcul (§9a.2, niveau 1 et 2 au MVP).
export function ParentalGate({ onPass, onCancel }: Props) {
  const [[a, b]] = useState(() => [2 + Math.floor(Math.random() * 7), 2 + Math.floor(Math.random() * 7)]);
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);
  return (
    <Screen title="Espace parent" onBack={onCancel}>
      <p>Réservé aux adultes. Combien font {a} × {b} ?</p>
      <div className="row">
        <input
          inputMode="numeric"
          aria-label="Réponse"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <Btn onClick={() => (Number(value) === a * b ? onPass() : setWrong(true))}>Valider</Btn>
      </div>
      {wrong && <p role="alert" className="error">Ce n'est pas la bonne réponse. Réessaie.</p>}
    </Screen>
  );
}
