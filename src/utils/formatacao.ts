/**
 * Formatação manual em pt-BR (não depende do suporte a Intl do aparelho).
 */

const doisDigitos = (n: number) => String(n).padStart(2, '0');

/** 1234567 → "1.234.567" */
export function formatarNumero(n: number): string {
  const sinal = n < 0 ? '-' : '';
  return sinal + String(Math.abs(Math.trunc(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** 0.9134 → "0,91" */
export function formatarDecimal(n: number, casas = 2): string {
  return n.toFixed(casas).replace('.', ',');
}

/** Percentual com uma casa: 0.256 → "25,6%" */
export function formatarPercentual(fracao: number): string {
  return `${formatarDecimal(fracao * 100, 1)}%`;
}

function paraData(valor: string | number | Date): Date {
  return valor instanceof Date ? valor : new Date(valor);
}

/** → "12/12/2026" */
export function formatarData(valor: string | number | Date): string {
  const d = paraData(valor);
  return `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** → "07:15" */
export function formatarHora(valor: string | number | Date): string {
  const d = paraData(valor);
  return `${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`;
}

/** → "07:15:09" */
export function formatarHoraCompleta(valor: string | number | Date): string {
  const d = paraData(valor);
  return `${formatarHora(d)}:${doisDigitos(d.getSeconds())}`;
}

/** → "12/12/2026 às 07:15" */
export function formatarDataHora(valor: string | number | Date): string {
  return `${formatarData(valor)} às ${formatarHora(valor)}`;
}

/** Data/hora local em formato que Excel, pandas e QGIS reconhecem: "2026-12-12 07:15" */
export function formatarDataHoraISO(valor: string | number | Date): string {
  const d = paraData(valor);
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())} ${formatarHora(d)}`;
}

/** Duração em milissegundos → "01:02:03" */
export function formatarDuracao(ms: number): string {
  const totalSegundos = Math.max(0, Math.floor(ms / 1000));
  const horas = Math.floor(totalSegundos / 3600);
  const minutos = Math.floor((totalSegundos % 3600) / 60);
  const segundos = totalSegundos % 60;
  return `${doisDigitos(horas)}:${doisDigitos(minutos)}:${doisDigitos(segundos)}`;
}

/** Coordenada com 6 casas (precisão de ~10 cm), com ponto decimal como nos softwares de SIG. */
export function formatarCoordenada(valor: number): string {
  return valor.toFixed(6);
}

export function pluralizar(quantidade: number, singular: string, plural: string): string {
  return `${formatarNumero(quantidade)} ${quantidade === 1 ? singular : plural}`;
}
