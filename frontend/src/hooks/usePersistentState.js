import { useEffect, useState } from "react";

/** useState de texto que sobrevive a recarregamentos (ex.: modo lista/quadro). */
export default function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return localStorage.getItem(key) ?? initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* ignora */
    }
  }, [key, value]);

  return [value, setValue];
}
