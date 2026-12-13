/**
 * Paleta inspirada na sinalização viária: azul-marinho para a interface
 * e âmbar para destaques. Tema claro, que lê melhor sob sol em campo.
 */
export const cores = {
  primaria: '#0F2A4A',
  primariaClara: '#1E4B7A',
  destaque: '#F5A524',
  destaqueSuave: '#FFF4DC',
  fundo: '#F2F4F7',
  superficie: '#FFFFFF',
  texto: '#111827',
  textoSecundario: '#5B6472',
  textoInvertido: '#FFFFFF',
  borda: '#D9DEE6',
  erro: '#B42318',
  erroFundo: '#FDECEA',
  sucesso: '#1E7B34',
  sucessoFundo: '#E7F5EA',
  desabilitado: '#A9B1BD',
} as const;

export const espaco = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const raio = { sm: 8, md: 12, lg: 16, xl: 20, pilula: 999 } as const;

export const fonte = { pequena: 13, normal: 15, media: 17, grande: 20, titulo: 28 } as const;

export const sombra = {
  shadowColor: '#0F172A',
  shadowOpacity: 0.08,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
} as const;
