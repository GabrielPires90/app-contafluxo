/** Categorias de veículos contadas em campo. */
export type CategoriaId = 'carro' | 'moto' | 'onibus' | 'caminhao' | 'van' | 'bicicleta';

/** Quantidade de veículos por categoria (categorias sem registro podem estar ausentes). */
export type ContagemPorCategoria = Partial<Record<CategoriaId, number>>;

export interface Coordenadas {
  latitude: number;
  longitude: number;
  /** Precisão estimada pelo GPS, em metros (nem sempre disponível). */
  precisao: number | null;
}

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  criadoEm: string;
}

/** Como o usuário fica salvo no aparelho: a senha nunca é guardada, só o hash. */
export interface UsuarioArmazenado extends Usuario {
  senhaHash: string;
  sal: string;
}

/** Dados guardados no SecureStore enquanto o usuário está logado. */
export interface Sessao {
  usuarioId: string;
  iniciadaEm: string;
}

/** Entidade principal do CRUD: um ponto de contagem e os veículos registrados nele. */
export interface Contagem {
  id: string;
  usuarioId: string;
  pesquisador: string;
  local: string;
  sentido: string;
  observacoes: string;
  coordenadas: Coordenadas | null;
  criadaEm: string;
  atualizadaEm: string;
  /**
   * Veículos agrupados em intervalos de 15 minutos.
   * A chave é o início do intervalo em milissegundos (epoch), salvo como texto.
   */
  intervalos: Record<string, ContagemPorCategoria>;
}

/** Campos que o pesquisador preenche no formulário (criar/editar). */
export interface DadosContagem {
  local: string;
  sentido: string;
  observacoes: string;
  coordenadas: Coordenadas | null;
}

/** Um toque registrado, guardado para permitir o "desfazer". */
export interface RegistroVeiculo {
  categoria: CategoriaId;
  chaveIntervalo: string;
}

export interface ResumoIntervalo {
  inicio: number;
  fim: number;
  porCategoria: Record<CategoriaId, number>;
  total: number;
}

export interface HoraPico {
  inicio: number;
  fim: number;
  volume: number;
  /** Fator hora-pico: volume da hora / (4 × maior volume de 15 min dentro dela). */
  fhp: number;
}
