import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { CATEGORIAS } from '@/constants/categorias';
import { formatarDataHoraISO } from '@/utils/formatacao';
import { montarSerie } from '@/utils/intervalos';
import type { Contagem } from '@/types';

/**
 * Exportação em CSV (separador vírgula, decimal com ponto, UTF-8): abre direto no
 * QGIS como camada de pontos (latitude/longitude), no pandas e no Google Planilhas.
 * Uma linha por intervalo de 15 minutos.
 */

function campoCSV(valor: string | number | null | undefined): string {
  if (valor == null) return '';
  const texto = String(valor);
  return /[",\n\r]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

export function gerarCSV(contagem: Contagem): string {
  const cabecalho = [
    'id_contagem',
    'local',
    'sentido',
    'pesquisador',
    'latitude',
    'longitude',
    'precisao_m',
    'intervalo_inicio',
    'intervalo_fim',
    ...CATEGORIAS.map((c) => c.id),
    'total',
  ];

  const { coordenadas } = contagem;
  const linhas = montarSerie(contagem).map((intervalo) =>
    [
      contagem.id,
      contagem.local,
      contagem.sentido,
      contagem.pesquisador,
      coordenadas?.latitude.toFixed(6),
      coordenadas?.longitude.toFixed(6),
      coordenadas?.precisao != null ? Math.round(coordenadas.precisao) : null,
      formatarDataHoraISO(intervalo.inicio),
      formatarDataHoraISO(intervalo.fim),
      ...CATEGORIAS.map((c) => intervalo.porCategoria[c.id]),
      intervalo.total,
    ]
      .map(campoCSV)
      .join(','),
  );

  // O BOM no início faz o Excel reconhecer os acentos (UTF-8).
  return '﻿' + [cabecalho.join(','), ...linhas].join('\r\n') + '\r\n';
}

export function nomeDoArquivo(contagem: Contagem): string {
  const base = contagem.local
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase()
    .slice(0, 40);
  const data = formatarDataHoraISO(contagem.criadaEm).slice(0, 10);
  return `contagem_${base || 'ponto'}_${data}.csv`;
}

/** Gera o arquivo e abre o menu de compartilhamento (WhatsApp, Drive, e-mail...). */
export async function exportarCSV(contagem: Contagem): Promise<void> {
  const conteudo = gerarCSV(contagem);
  const nome = nomeDoArquivo(contagem);

  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([conteudo], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = nome;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('O compartilhamento de arquivos não está disponível neste aparelho.');
  }

  const arquivo = new File(Paths.cache, nome);
  if (arquivo.exists) arquivo.delete();
  arquivo.create();
  await arquivo.write(conteudo);

  // No iOS o tipo vem da extensão .csv; no Android informamos o MIME type.
  await Sharing.shareAsync(
    arquivo.uri,
    Platform.OS === 'android' ? { mimeType: 'text/csv', dialogTitle: 'Exportar contagem (CSV)' } : undefined,
  );
}
