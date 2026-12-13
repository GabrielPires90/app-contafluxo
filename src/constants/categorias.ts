import type MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';

import type { CategoriaId } from '@/types';

type NomeIcone = ComponentProps<typeof MaterialCommunityIcons>['name'];

export interface Categoria {
  id: CategoriaId;
  rotulo: string;
  icone: NomeIcone;
  cor: string;
}

/**
 * Categorias da contagem classificada. Para adaptar o app a outra pesquisa
 * (ex.: pedestres), basta mudar esta lista e o tipo CategoriaId.
 */
export const CATEGORIAS: readonly Categoria[] = [
  { id: 'carro', rotulo: 'Carro', icone: 'car-side', cor: '#1D4ED8' },
  { id: 'moto', rotulo: 'Moto', icone: 'motorbike', cor: '#7C3AED' },
  { id: 'onibus', rotulo: 'Ônibus', icone: 'bus', cor: '#15803D' },
  { id: 'caminhao', rotulo: 'Caminhão', icone: 'truck', cor: '#B91C1C' },
  { id: 'van', rotulo: 'Van/Utilitário', icone: 'van-utility', cor: '#C2410C' },
  { id: 'bicicleta', rotulo: 'Bicicleta', icone: 'bicycle', cor: '#0E7490' },
];

export function buscarCategoria(id: CategoriaId): Categoria {
  const categoria = CATEGORIAS.find((c) => c.id === id);
  if (!categoria) throw new Error(`Categoria desconhecida: ${id}`);
  return categoria;
}
