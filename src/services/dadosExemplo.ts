import * as Crypto from 'expo-crypto';

import { CATEGORIAS } from '@/constants/categorias';
import { DURACAO_INTERVALO_MS, inicioDoIntervalo } from '@/utils/intervalos';
import type { CategoriaId, Contagem, ContagemPorCategoria } from '@/types';

/**
 * Gera uma contagem fictícia de 2 horas (07:00–09:00 do dia anterior) para a
 * demonstração: com ela já dá para mostrar o resumo por intervalo, a hora-pico e o CSV.
 */

// Volume médio por intervalo de 15 min em uma via arterial (valores ilustrativos).
const VOLUME_BASE: Record<CategoriaId, number> = {
  carro: 170,
  moto: 46,
  onibus: 14,
  caminhao: 12,
  van: 16,
  bicicleta: 5,
};

// Fator de cada intervalo: o pico fica entre 07:30 e 08:30.
const PERFIL_PICO = [0.72, 0.84, 0.97, 1.08, 1.12, 1.03, 0.9, 0.81];

/** Gerador pseudoaleatório com semente fixa: o exemplo sai sempre igual. */
function criarSorteio(semente: number) {
  let estado = semente;
  return () => {
    estado = (estado * 1664525 + 1013904223) % 4294967296;
    return estado / 4294967296;
  };
}

export function gerarContagemExemplo(usuarioId: string, pesquisador: string): Contagem {
  const sorteio = criarSorteio(2026);
  const inicio = new Date();
  inicio.setDate(inicio.getDate() - 1);
  inicio.setHours(7, 0, 0, 0);
  const primeiroIntervalo = inicioDoIntervalo(inicio.getTime());

  const intervalos: Record<string, ContagemPorCategoria> = {};
  PERFIL_PICO.forEach((fator, indice) => {
    const valores: ContagemPorCategoria = {};
    for (const c of CATEGORIAS) {
      const variacao = 0.88 + sorteio() * 0.24;
      valores[c.id] = Math.max(0, Math.round(VOLUME_BASE[c.id] * fator * variacao));
    }
    intervalos[String(primeiroIntervalo + indice * DURACAO_INTERVALO_MS)] = valores;
  });

  const fim = new Date(primeiroIntervalo + PERFIL_PICO.length * DURACAO_INTERVALO_MS);
  return {
    id: Crypto.randomUUID(),
    usuarioId,
    pesquisador,
    local: 'Av. Brasil, altura da Fiocruz (exemplo)',
    sentido: 'Centro → Zona Oeste',
    observacoes: 'Dados fictícios gerados pelo app para demonstração.',
    coordenadas: { latitude: -22.8758, longitude: -43.2416, precisao: 8 },
    criadaEm: new Date(primeiroIntervalo).toISOString(),
    atualizadaEm: fim.toISOString(),
    intervalos,
  };
}
