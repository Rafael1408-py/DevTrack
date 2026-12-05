import { useEffect, useState } from "react";

/** Devolve `value` somente depois de `delay` ms sem mudanças (usado na busca por título). */
export default function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
