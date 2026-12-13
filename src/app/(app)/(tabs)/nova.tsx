import { router } from 'expo-router';
import { useState } from 'react';

import { FormularioContagem } from '@/components/FormularioContagem';
import { useContagens } from '@/contexts/ContagensContext';
import { vibrarSucesso } from '@/services/feedback';
import type { DadosContagem } from '@/types';

/** Create do CRUD: cria o ponto de contagem e já abre a tela de contagem. */
export default function TelaNovaContagem() {
  const { criar } = useContagens();
  // Trocar a key recria o formulário vazio para a próxima contagem.
  const [versaoFormulario, setVersaoFormulario] = useState(0);

  async function aoSalvar(dados: DadosContagem) {
    const nova = await criar(dados);
    vibrarSucesso();
    setVersaoFormulario((v) => v + 1);
    router.push({ pathname: '/contagem/[id]/contar', params: { id: nova.id } });
  }

  return (
    <FormularioContagem key={versaoFormulario} textoBotao="Criar e começar a contar" aoSalvar={aoSalvar} />
  );
}
