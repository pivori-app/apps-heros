import { useEffect, useRef, useState } from "react";
import { isSolved, shuffled, swapTiles } from "../blocks/puzzle/logic";

interface Props {
  size: number;
  color: string;
  onSolved: () => void;
}

/** Puzzle tap-tap : toucher une case, puis une autre pour échanger les pièces. */
export function Puzzle({ size, color, onSolved }: Props) {
  const n = size * size;
  const [order, setOrder] = useState(() => shuffled(n));
  const [selected, setSelected] = useState<number | null>(null);
  const notified = useRef(false);

  useEffect(() => {
    if (!notified.current && isSolved(order)) {
      notified.current = true;
      onSolved();
    }
  }, [order, onSolved]);

  function tap(pos: number) {
    if (selected === null) return setSelected(pos);
    if (selected === pos) return setSelected(null);
    setOrder((o) => swapTiles(o, selected, pos));
    setSelected(null);
  }

  return (
    <div className="puzzle" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
      {order.map((piece, pos) => (
        <button
          key={pos}
          className={`tile ${selected === pos ? "tile-selected" : ""}`}
          style={{ background: color }}
          aria-label={`Case ${pos + 1}, pièce numéro ${piece + 1}${selected === pos ? ", sélectionnée" : ""}`}
          onClick={() => tap(pos)}
        >
          {piece + 1}
        </button>
      ))}
    </div>
  );
}
