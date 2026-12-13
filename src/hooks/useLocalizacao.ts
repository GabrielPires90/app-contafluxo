import { useCallback, useState } from 'react';

import {
  ErroLocalizacao,
  obterLocalizacaoAtual,
  type MotivoErroLocalizacao,
  type ResultadoLocalizacao,
} from '@/services/localizacaoService';
import type { Coordenadas } from '@/types';

/** Estado da captura de GPS usado pelo formulário: coordenadas, carregamento e erro. */
export function useLocalizacao(inicial: Coordenadas | null) {
  const [coordenadas, setCoordenadas] = useState<Coordenadas | null>(inicial);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [motivoErro, setMotivoErro] = useState<MotivoErroLocalizacao | null>(null);

  const capturar = useCallback(async (): Promise<ResultadoLocalizacao | null> => {
    setCarregando(true);
    setErro(null);
    setMotivoErro(null);
    try {
      const resultado = await obterLocalizacaoAtual();
      setCoordenadas(resultado.coordenadas);
      return resultado;
    } catch (e) {
      if (e instanceof ErroLocalizacao) {
        setErro(e.message);
        setMotivoErro(e.motivo);
      } else {
        setErro('Não foi possível obter a localização.');
      }
      return null;
    } finally {
      setCarregando(false);
    }
  }, []);

  const limpar = useCallback(() => {
    setCoordenadas(null);
    setErro(null);
    setMotivoErro(null);
  }, []);

  return { coordenadas, carregando, erro, motivoErro, capturar, limpar };
}
