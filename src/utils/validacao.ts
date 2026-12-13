export type ErrosDeCampo<Campo extends string> = Partial<Record<Campo, string>>;

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const TAMANHO_MINIMO_SENHA = 6;

export function normalizarEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function emailValido(email: string): boolean {
  return REGEX_EMAIL.test(normalizarEmail(email));
}

export function validarLogin(email: string, senha: string): ErrosDeCampo<'email' | 'senha'> {
  const erros: ErrosDeCampo<'email' | 'senha'> = {};
  if (!email.trim()) erros.email = 'Informe seu e-mail.';
  else if (!emailValido(email)) erros.email = 'E-mail em formato inválido.';
  if (!senha) erros.senha = 'Informe sua senha.';
  return erros;
}

export function validarCadastro(dados: {
  nome: string;
  email: string;
  senha: string;
  confirmacao: string;
}): ErrosDeCampo<'nome' | 'email' | 'senha' | 'confirmacao'> {
  const erros: ErrosDeCampo<'nome' | 'email' | 'senha' | 'confirmacao'> = {};
  if (dados.nome.trim().length < 3) erros.nome = 'Informe seu nome (mínimo de 3 letras).';
  if (!dados.email.trim()) erros.email = 'Informe seu e-mail.';
  else if (!emailValido(dados.email)) erros.email = 'E-mail em formato inválido.';
  if (dados.senha.length < TAMANHO_MINIMO_SENHA)
    erros.senha = `A senha precisa ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`;
  if (!dados.confirmacao) erros.confirmacao = 'Repita a senha.';
  else if (dados.confirmacao !== dados.senha) erros.confirmacao = 'As senhas não conferem.';
  return erros;
}

export function validarContagem(dados: {
  local: string;
  sentido: string;
}): ErrosDeCampo<'local' | 'sentido'> {
  const erros: ErrosDeCampo<'local' | 'sentido'> = {};
  if (dados.local.trim().length < 3) erros.local = 'Descreva o ponto de contagem (mínimo de 3 letras).';
  if (!dados.sentido.trim()) erros.sentido = 'Informe o sentido do tráfego observado.';
  return erros;
}

export function temErros(erros: object): boolean {
  return Object.keys(erros).length > 0;
}
