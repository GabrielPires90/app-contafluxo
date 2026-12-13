import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import * as contagemService from '@/services/contagemService';
import type { CategoriaId, Contagem, DadosContagem, RegistroVeiculo } from '@/types';

import { useAuth } from './AuthContext';

interface ContagensContextValor {
  contagens: Contagem[];
  /** Primeira leitura do armazenamento. */
  carregando: boolean;
  /** Recarga manual (puxar a lista para baixo). */
  atualizando: boolean;
  erroCarregamento: string | null;
  erroGravacao: string | null;
  recarregar: () => Promise<void>;
  buscar: (id: string) => Contagem | undefined;
  criar: (dados: DadosContagem) => Promise<Contagem>;
  atualizar: (id: string, dados: DadosContagem) => Promise<void>;
  excluir: (id: string) => Promise<void>;
  registrarVeiculo: (id: string, categoria: CategoriaId) => RegistroVeiculo | null;
  desfazerRegistro: (id: string, registro: RegistroVeiculo) => void;
}

const ContagensContext = createContext<ContagensContextValor | null>(null);

const ERRO_LEITURA = 'Não foi possível carregar suas contagens.';
const ERRO_ESCRITA = 'Não foi possível salvar os últimos dados no aparelho.';

/**
 * Estado global das contagens do usuário logado (CRUD completo).
 * A tela é atualizada na hora e a gravação no AsyncStorage acontece numa fila,
 * em ordem: assim nenhum toque se perde, mesmo contando rápido.
 */
export function ContagensProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();
  const [contagens, setContagens] = useState<Contagem[]>([]);
  const [carregando, setCarregando] = useState(() => usuario != null);
  const [atualizando, setAtualizando] = useState(false);
  const [erroCarregamento, setErroCarregamento] = useState<string | null>(null);
  const [erroGravacao, setErroGravacao] = useState<string | null>(null);

  // Cópia sempre atualizada da lista (evita usar um estado "velho" em toques seguidos).
  const contagensRef = useRef<Contagem[]>([]);
  // Fila de gravações: cada uma só começa depois da anterior.
  const filaRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (!usuario) return;
    let ativo = true;
    contagemService
      .carregarContagens(usuario.id)
      .then((lista) => {
        if (!ativo) return;
        contagensRef.current = lista;
        setContagens(lista);
        setErroCarregamento(null);
      })
      .catch(() => {
        if (ativo) setErroCarregamento(ERRO_LEITURA);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [usuario]);

  /** Aplica uma mudança na lista, atualiza a tela e agenda a gravação. */
  const aplicar = useCallback(
    (transformar: (lista: Contagem[]) => Contagem[]): Promise<void> => {
      if (!usuario) return Promise.reject(new Error('Nenhum usuário logado.'));
      const novaLista = transformar(contagensRef.current);
      contagensRef.current = novaLista;
      setContagens(novaLista);

      const gravacao = filaRef.current.then(() => contagemService.salvarContagens(usuario.id, novaLista));
      filaRef.current = gravacao.then(
        () => setErroGravacao(null),
        (erro: unknown) => {
          console.warn('Falha ao salvar contagens', erro);
          setErroGravacao(ERRO_ESCRITA);
        },
      );
      return gravacao;
    },
    [usuario],
  );

  const recarregar = useCallback(async () => {
    if (!usuario) return;
    setAtualizando(true);
    try {
      await filaRef.current; // espera as gravações pendentes antes de reler
      const lista = await contagemService.carregarContagens(usuario.id);
      contagensRef.current = lista;
      setContagens(lista);
      setErroCarregamento(null);
    } catch {
      setErroCarregamento(ERRO_LEITURA);
    } finally {
      setAtualizando(false);
    }
  }, [usuario]);

  const buscar = useCallback((id: string) => contagens.find((c) => c.id === id), [contagens]);

  const criar = useCallback(
    async (dados: DadosContagem) => {
      if (!usuario) throw new Error('Nenhum usuário logado.');
      const nova = contagemService.criarContagem(dados, usuario);
      await aplicar((lista) => [nova, ...lista]);
      return nova;
    },
    [aplicar, usuario],
  );

  const atualizar = useCallback(
    (id: string, dados: DadosContagem) =>
      aplicar((lista) => lista.map((c) => (c.id === id ? contagemService.editarContagem(c, dados) : c))),
    [aplicar],
  );

  const excluir = useCallback(
    (id: string) => aplicar((lista) => lista.filter((c) => c.id !== id)),
    [aplicar],
  );

  const registrarVeiculo = useCallback(
    (id: string, categoria: CategoriaId): RegistroVeiculo | null => {
      const atual = contagensRef.current.find((c) => c.id === id);
      if (!atual) return null;
      const { contagem, registro } = contagemService.adicionarVeiculo(atual, categoria, Date.now());
      aplicar((lista) => lista.map((c) => (c.id === id ? contagem : c))).catch(() => undefined);
      return registro;
    },
    [aplicar],
  );

  const desfazerRegistro = useCallback(
    (id: string, registro: RegistroVeiculo) => {
      aplicar((lista) =>
        lista.map((c) => (c.id === id ? contagemService.removerVeiculo(c, registro) : c)),
      ).catch(() => undefined);
    },
    [aplicar],
  );

  const valor = useMemo(
    () => ({
      contagens,
      carregando,
      atualizando,
      erroCarregamento,
      erroGravacao,
      recarregar,
      buscar,
      criar,
      atualizar,
      excluir,
      registrarVeiculo,
      desfazerRegistro,
    }),
    [
      contagens,
      carregando,
      atualizando,
      erroCarregamento,
      erroGravacao,
      recarregar,
      buscar,
      criar,
      atualizar,
      excluir,
      registrarVeiculo,
      desfazerRegistro,
    ],
  );

  return <ContagensContext.Provider value={valor}>{children}</ContagensContext.Provider>;
}

export function useContagens(): ContagensContextValor {
  const contexto = useContext(ContagensContext);
  if (!contexto) throw new Error('useContagens precisa estar dentro de <ContagensProvider>.');
  return contexto;
}
