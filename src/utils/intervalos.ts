import { CATEGORIAS } from '@/constants/categorias';
import type { CategoriaId, Contagem, ContagemPorCategoria, HoraPico, ResumoIntervalo } from '@/types';

/** Duração de cada intervalo da contagem (padrão em estudos de tráfego). */
export const DURACAO_INTERVALO_MS = 15 * 60 * 1000;

/** Quantos intervalos de 15 min formam uma hora. */
const INTERVALOS_POR_HORA = 4;

/** Início (em ms) do intervalo de 15 min que contém o instante informado. */
export function inicioDoIntervalo(instante: number): number {
  return Math.floor(instante / DURACAO_INTERVALO_MS) * DURACAO_INTERVALO_MS;
}

/** Chave usada no objeto `intervalos` da contagem. */
export function chaveDoIntervalo(instante: number): string {
  return String(inicioDoIntervalo(instante));
}

function zerado(): Record<CategoriaId, number> {
  return { carro: 0, moto: 0, onibus: 0, caminhao: 0, van: 0, bicicleta: 0 };
}

export function somarCategorias(valores: ContagemPorCategoria | undefined): number {
  if (!valores) return 0;
  return CATEGORIAS.reduce((soma, c) => soma + (valores[c.id] ?? 0), 0);
}

/** Total de cada categoria somando todos os intervalos. */
export function totaisPorCategoria(contagem: Contagem): Record<CategoriaId, number> {
  const totais = zerado();
  for (const valores of Object.values(contagem.intervalos)) {
    for (const c of CATEGORIAS) totais[c.id] += valores[c.id] ?? 0;
  }
  return totais;
}

export function totalDeVeiculos(contagem: Contagem): number {
  return Object.values(contagem.intervalos).reduce((soma, v) => soma + somarCategorias(v), 0);
}

/**
 * Série contínua de intervalos, do primeiro ao último com registro.
 * Intervalos sem nenhum veículo no meio da série entram com zero,
 * o que é necessário para o cálculo correto da hora-pico.
 */
export function montarSerie(contagem: Contagem): ResumoIntervalo[] {
  const inicios = Object.keys(contagem.intervalos)
    .map(Number)
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => a - b);
  if (inicios.length === 0) return [];

  const serie: ResumoIntervalo[] = [];
  const ultimo = inicios[inicios.length - 1];
  for (let inicio = inicios[0]; inicio <= ultimo; inicio += DURACAO_INTERVALO_MS) {
    const valores = contagem.intervalos[String(inicio)] ?? {};
    const porCategoria = zerado();
    for (const c of CATEGORIAS) porCategoria[c.id] = valores[c.id] ?? 0;
    serie.push({
      inicio,
      fim: inicio + DURACAO_INTERVALO_MS,
      porCategoria,
      total: somarCategorias(porCategoria),
    });
  }
  return serie;
}

/**
 * Hora-pico: a janela de 4 intervalos consecutivos (1 hora) com o maior volume.
 * FHP = volume da hora-pico / (4 × maior volume de 15 min dentro dela).
 * Retorna null se a contagem tiver menos de 1 hora ou nenhum veículo.
 */
export function calcularHoraPico(serie: ResumoIntervalo[]): HoraPico | null {
  if (serie.length < INTERVALOS_POR_HORA) return null;

  let melhor: HoraPico | null = null;
  for (let i = 0; i + INTERVALOS_POR_HORA <= serie.length; i++) {
    const janela = serie.slice(i, i + INTERVALOS_POR_HORA);
    const volume = janela.reduce((soma, intervalo) => soma + intervalo.total, 0);
    if (volume === 0 || (melhor && volume <= melhor.volume)) continue;
    const maior15min = Math.max(...janela.map((intervalo) => intervalo.total));
    melhor = {
      inicio: janela[0].inicio,
      fim: janela[janela.length - 1].fim,
      volume,
      fhp: volume / (INTERVALOS_POR_HORA * maior15min),
    };
  }
  return melhor;
}
