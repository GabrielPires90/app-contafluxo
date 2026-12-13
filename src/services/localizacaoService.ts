import * as Location from 'expo-location';

import type { Coordenadas } from '@/types';

export type MotivoErroLocalizacao = 'permissao' | 'desligado' | 'sem-sinal';

export class ErroLocalizacao extends Error {
  constructor(
    public readonly motivo: MotivoErroLocalizacao,
    mensagem: string,
  ) {
    super(mensagem);
  }
}

export interface ResultadoLocalizacao {
  coordenadas: Coordenadas;
  /** Endereço aproximado (rua, bairro) para sugerir o nome do ponto. */
  endereco: string | null;
}

const TEMPO_LIMITE_GPS_MS = 15_000;
const TEMPO_LIMITE_ENDERECO_MS = 5_000;

function comTempoLimite<T>(promessa: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolver, rejeitar) => {
    const timer = setTimeout(() => rejeitar(new Error('tempo esgotado')), ms);
    promessa.then(
      (valor) => {
        clearTimeout(timer);
        resolver(valor);
      },
      (erro: unknown) => {
        clearTimeout(timer);
        rejeitar(erro);
      },
    );
  });
}

async function descreverEndereco({ latitude, longitude }: Coordenadas): Promise<string | null> {
  try {
    const [endereco] = await comTempoLimite(
      Location.reverseGeocodeAsync({ latitude, longitude }),
      TEMPO_LIMITE_ENDERECO_MS,
    );
    if (!endereco) return null;
    const partes = [endereco.street, endereco.district ?? endereco.subregion].filter(Boolean);
    return partes.length > 0 ? partes.join(', ') : null;
  } catch {
    return null; // O endereço é só uma sugestão: sem internet, seguimos sem ele.
  }
}

/** Pede permissão, lê o GPS e devolve as coordenadas do ponto de contagem. */
export async function obterLocalizacaoAtual(): Promise<ResultadoLocalizacao> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new ErroLocalizacao(
      'permissao',
      'Permissão de localização negada. Libere o acesso ao local nas configurações do aparelho.',
    );
  }

  if (!(await Location.hasServicesEnabledAsync())) {
    throw new ErroLocalizacao('desligado', 'A localização do aparelho está desligada. Ative o GPS e tente de novo.');
  }

  let posicao: Location.LocationObject | null = null;
  try {
    posicao = await comTempoLimite(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
      TEMPO_LIMITE_GPS_MS,
    );
  } catch {
    // Sem sinal a tempo: tenta a última posição conhecida (até 5 minutos atrás).
    posicao = await Location.getLastKnownPositionAsync({ maxAge: 5 * 60 * 1000 }).catch(() => null);
  }
  if (!posicao) {
    throw new ErroLocalizacao('sem-sinal', 'Não foi possível obter o sinal do GPS. Tente em um local mais aberto.');
  }

  const coordenadas: Coordenadas = {
    latitude: posicao.coords.latitude,
    longitude: posicao.coords.longitude,
    precisao: posicao.coords.accuracy ?? null,
  };
  return { coordenadas, endereco: await descreverEndereco(coordenadas) };
}
