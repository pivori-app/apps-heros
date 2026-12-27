import { useCallback, useEffect, useReducer } from "react";
import { reducer, type Action } from "./reducer";
import { loadState, saveState } from "./storage";
import type { AppState } from "./model";

export function useAppState(): { state: AppState; dispatch: (a: Action) => void } {
  const [state, dispatch] = useReducer(reducer, undefined, () => loadState());
  useEffect(() => {
    saveState(state);
  }, [state]);
  const stableDispatch = useCallback((a: Action) => dispatch(a), []);
  return { state, dispatch: stableDispatch };
}
