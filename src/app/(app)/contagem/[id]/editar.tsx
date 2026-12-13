import { router, useLocalSearchParams } from 'expo-router';

import { EstadoTela } from '@/components/EstadoTela';
import { FormularioContagem } from '@/components/FormularioContagem';
import { useContagens } from '@/contexts/ContagensContext';
import { vibrarSucesso } from '@/services/feedback';
import type { DadosContagem } from '@/types';

/** Update do CRUD: edita os dados do ponto (os veículos registrados são mantidos). */
export default function TelaEditarContagem() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { buscar, atualizar } = useContagens();
  const contagem = buscar(id);

  if (!contagem) {
    return (
      <EstadoTela
        tom="erro"
        icone="alert-circle"
        titulo="Contagem não encontrada"
        acao={{ titulo: 'Voltar', onPress: () => router.back() }}
      />
    );
  }

  const idContagem = contagem.id;

  async function aoSalvar(dados: DadosContagem) {
    await atualizar(idContagem, dados);
    vibrarSucesso();
    router.back();
  }

  return (
    <FormularioContagem
      valoresIniciais={{
        local: contagem.local,
        sentido: contagem.sentido,
        observacoes: contagem.observacoes,
        coordenadas: contagem.coordenadas,
      }}
      textoBotao="Salvar alterações"
      aoSalvar={aoSalvar}
    />
  );
}
