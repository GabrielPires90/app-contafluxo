import * as Crypto from 'expo-crypto';

import { chaveDoIntervalo } from '@/utils/intervalos';
import type { CategoriaId, Contagem, DadosContagem, RegistroVeiculo, Usuario } from '@/types';

import { lerJSON, salvarJSON } from './armazenamento';

/**
 * Persistência das contagens (AsyncStorage) e as transformações puras usadas pelo contexto.
 * Cada usuário tem a própria lista, salva em uma chave separada.
 */

const chaveDoUsuario = (usuarioId: string) => `@contafluxo:contagens:${usuarioId}`;

export function ordenarMaisRecentes(contagens: Contagem[]): Contagem[] {
  return [...contagens].sort((a, b) => b.criadaEm.localeCompare(a.criadaEm));
}

export async function carregarContagens(usuarioId: string): Promise<Contagem[]> {
  const lista = await lerJSON<Contagem[]>(chaveDoUsuario(usuarioId), []);
  return ordenarMaisRecentes(lista);
}

export async function salvarContagens(usuarioId: string, contagens: Contagem[]): Promise<void> {
  await salvarJSON(chaveDoUsuario(usuarioId), contagens);
}

export function criarContagem(dados: DadosContagem, usuario: Usuario, agora = new Date()): Contagem {
  const iso = agora.toISOString();
  return {
    id: Crypto.randomUUID(),
    usuarioId: usuario.id,
    pesquisador: usuario.nome,
    local: dados.local,
    sentido: dados.sentido,
    observacoes: dados.observacoes,
    coordenadas: dados.coordenadas,
    criadaEm: iso,
    atualizadaEm: iso,
    intervalos: {},
  };
}

export function editarContagem(contagem: Contagem, dados: DadosContagem, agora = new Date()): Contagem {
  return { ...contagem, ...dados, atualizadaEm: agora.toISOString() };
}

/** Soma 1 veículo da categoria no intervalo de 15 min do instante informado. */
export function adicionarVeiculo(
  contagem: Contagem,
  categoria: CategoriaId,
  instante: number,
): { contagem: Contagem; registro: RegistroVeiculo } {
  const chaveIntervalo = chaveDoIntervalo(instante);
  const intervalo = contagem.intervalos[chaveIntervalo] ?? {};
  return {
    registro: { categoria, chaveIntervalo },
    contagem: {
      ...contagem,
      atualizadaEm: new Date(instante).toISOString(),
      intervalos: {
        ...contagem.intervalos,
        [chaveIntervalo]: { ...intervalo, [categoria]: (intervalo[categoria] ?? 0) + 1 },
      },
    },
  };
}

/** Desfaz um registro: tira 1 veículo do mesmo intervalo em que ele foi contado. */
export function removerVeiculo(contagem: Contagem, registro: RegistroVeiculo, instante = Date.now()): Contagem {
  const intervalo = contagem.intervalos[registro.chaveIntervalo];
  const atual = intervalo?.[registro.categoria] ?? 0;
  if (!intervalo || atual <= 0) return contagem;

  const atualizado = { ...intervalo, [registro.categoria]: atual - 1 };
  const intervalos = { ...contagem.intervalos, [registro.chaveIntervalo]: atualizado };
  // Remove o intervalo se ele ficou vazio, para não "esticar" a série à toa.
  if (Object.values(atualizado).every((n) => !n)) delete intervalos[registro.chaveIntervalo];

  return { ...contagem, intervalos, atualizadaEm: new Date(instante).toISOString() };
}
