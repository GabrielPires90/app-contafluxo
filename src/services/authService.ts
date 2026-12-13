import * as Crypto from 'expo-crypto';

import { normalizarEmail } from '@/utils/validacao';
import type { Sessao, Usuario, UsuarioArmazenado } from '@/types';

import { lerJSON, lerSeguro, removerSeguro, salvarJSON, salvarSeguro } from './armazenamento';
import { salvarContagens } from './contagemService';
import { gerarContagemExemplo } from './dadosExemplo';

/**
 * Autenticação local (sem servidor): os usuários ficam no AsyncStorage com a senha
 * transformada em hash SHA-256 com "sal"; a sessão ativa fica no SecureStore.
 */

const CHAVE_USUARIOS = '@contafluxo:usuarios';
const CHAVE_SESSAO = 'contafluxo.sessao';

/** Conta criada automaticamente na primeira execução (credenciais do README). */
export const USUARIO_DEMO = {
  nome: 'Pesquisador Teste',
  email: 'pesquisador@teste.com',
  senha: '123456',
} as const;

export class ErroAutenticacao extends Error {}

const MENSAGEM_CREDENCIAIS = 'E-mail ou senha inválidos.';

function gerarHash(senha: string, sal: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${sal}:${senha}`);
}

function semDadosSensiveis({ senhaHash: _hash, sal: _sal, ...usuario }: UsuarioArmazenado): Usuario {
  return usuario;
}

function lerUsuarios(): Promise<UsuarioArmazenado[]> {
  return lerJSON<UsuarioArmazenado[]>(CHAVE_USUARIOS, []);
}

async function criarRegistro(nome: string, email: string, senha: string): Promise<UsuarioArmazenado> {
  const sal = Crypto.randomUUID();
  return {
    id: Crypto.randomUUID(),
    nome: nome.trim(),
    email: normalizarEmail(email),
    criadoEm: new Date().toISOString(),
    sal,
    senhaHash: await gerarHash(senha, sal),
  };
}

async function iniciarSessao(usuario: Usuario): Promise<void> {
  const sessao: Sessao = { usuarioId: usuario.id, iniciadaEm: new Date().toISOString() };
  await salvarSeguro(CHAVE_SESSAO, JSON.stringify(sessao));
}

/** Na primeira execução, cria o usuário de teste e uma contagem de exemplo para ele. */
export async function prepararPrimeiroUso(): Promise<void> {
  const usuarios = await lerUsuarios();
  if (usuarios.length > 0) return;
  const demo = await criarRegistro(USUARIO_DEMO.nome, USUARIO_DEMO.email, USUARIO_DEMO.senha);
  await salvarJSON(CHAVE_USUARIOS, [demo]);
  await salvarContagens(demo.id, [gerarContagemExemplo(demo.id, demo.nome)]);
}

export async function entrar(email: string, senha: string): Promise<Usuario> {
  const usuarios = await lerUsuarios();
  const registro = usuarios.find((u) => u.email === normalizarEmail(email));
  // Mesma mensagem para e-mail inexistente e senha errada: não revela quais e-mails têm conta.
  if (!registro) throw new ErroAutenticacao(MENSAGEM_CREDENCIAIS);
  if ((await gerarHash(senha, registro.sal)) !== registro.senhaHash) {
    throw new ErroAutenticacao(MENSAGEM_CREDENCIAIS);
  }
  const usuario = semDadosSensiveis(registro);
  await iniciarSessao(usuario);
  return usuario;
}

export async function cadastrar(nome: string, email: string, senha: string): Promise<Usuario> {
  const usuarios = await lerUsuarios();
  if (usuarios.some((u) => u.email === normalizarEmail(email))) {
    throw new ErroAutenticacao('Já existe uma conta com este e-mail.');
  }
  const registro = await criarRegistro(nome, email, senha);
  await salvarJSON(CHAVE_USUARIOS, [...usuarios, registro]);
  const usuario = semDadosSensiveis(registro);
  await iniciarSessao(usuario);
  return usuario;
}

/** Lê a sessão salva ao abrir o app. Retorna null se não houver sessão válida. */
export async function restaurarSessao(): Promise<Usuario | null> {
  const bruto = await lerSeguro(CHAVE_SESSAO);
  if (!bruto) return null;
  try {
    const sessao = JSON.parse(bruto) as Sessao;
    const registro = (await lerUsuarios()).find((u) => u.id === sessao.usuarioId);
    if (registro) return semDadosSensiveis(registro);
  } catch {
    // Sessão ilegível: cai no encerramento abaixo.
  }
  await removerSeguro(CHAVE_SESSAO);
  return null;
}

export async function sair(): Promise<void> {
  await removerSeguro(CHAVE_SESSAO);
}
