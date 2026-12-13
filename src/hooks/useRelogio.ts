import { useEffect, useState } from 'react';

/** Devolve o horário atual (ms) e re-renderiza a tela a cada `intervaloMs`. */
export function useRelogio(intervaloMs = 1000): number {
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setAgora(Date.now()), intervaloMs);
    return () => clearInterval(timer);
  }, [intervaloMs]);

  return agora;
}
