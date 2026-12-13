import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import * as authService from '@/services/authService';
import type { Usuario } from '@/types';

interface AuthContextValor {
  /** Usuário logado, ou null quando não há sessão. */
  usuario: Usuario | null;
  /** true enquanto o app lê a sessão salva (na abertura). */
  restaurandoSessao: boolean;
  entrar: (email: string, senha: string) => Promise<void>;
  cadastrar: (nome: string, email: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValor | null>(null);

/**
 * Estado global da sessão. As telas não acessam o armazenamento diretamente:
 * elas chamam entrar/cadastrar/sair, e a navegação reage ao `usuario`
 * (ver Stack.Protected em src/app/_layout.tsx).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [restaurandoSessao, setRestaurandoSessao] = useState(true);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        await authService.prepararPrimeiroUso();
        const salvo = await authService.restaurarSessao();
        if (ativo) setUsuario(salvo);
      } catch (erro) {
        console.warn('Não foi possível restaurar a sessão', erro);
      } finally {
        if (ativo) setRestaurandoSessao(false);
      }
    })();
    return () => {
      ativo = false;
    };
  }, []);

  const entrar = useCallback(async (email: string, senha: string) => {
    setUsuario(await authService.entrar(email, senha));
  }, []);

  const cadastrar = useCallback(async (nome: string, email: string, senha: string) => {
    setUsuario(await authService.cadastrar(nome, email, senha));
  }, []);

  const sair = useCallback(async () => {
    await authService.sair();
    setUsuario(null);
  }, []);

  const valor = useMemo(
    () => ({ usuario, restaurandoSessao, entrar, cadastrar, sair }),
    [usuario, restaurandoSessao, entrar, cadastrar, sair],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValor {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth precisa estar dentro de <AuthProvider>.');
  return contexto;
}
