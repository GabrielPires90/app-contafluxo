import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { Carregando } from '@/components/Carregando';
import { EstadoTela } from '@/components/EstadoTela';
import { ItemContagem } from '@/components/ItemContagem';
import { cores, espaco, fonte } from '@/constants/tema';
import { useContagens } from '@/contexts/ContagensContext';
import { pluralizar } from '@/utils/formatacao';
import { totalDeVeiculos } from '@/utils/intervalos';

/** Lista de contagens (Read do CRUD), com recarga ao puxar para baixo. */
export default function TelaContagens() {
  const { contagens, carregando, atualizando, erroCarregamento, recarregar } = useContagens();
  const totalGeral = useMemo(() => contagens.reduce((soma, c) => soma + totalDeVeiculos(c), 0), [contagens]);

  if (carregando) return <Carregando mensagem="Carregando suas contagens..." />;

  if (erroCarregamento && contagens.length === 0) {
    return (
      <EstadoTela
        tom="erro"
        icone="cloud-offline-outline"
        titulo="Algo deu errado"
        descricao={erroCarregamento}
        acao={{ titulo: 'Tentar novamente', onPress: recarregar, carregando: atualizando }}
      />
    );
  }

  return (
    <FlatList
      data={contagens}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <ItemContagem
          contagem={item}
          onPress={() => router.push({ pathname: '/contagem/[id]', params: { id: item.id } })}
        />
      )}
      ItemSeparatorComponent={Separador}
      contentContainerStyle={[styles.lista, contagens.length === 0 && styles.listaVazia]}
      ListHeaderComponent={
        contagens.length > 0 ? (
          <Text style={styles.resumo}>
            {pluralizar(contagens.length, 'contagem', 'contagens')} · {pluralizar(totalGeral, 'veículo', 'veículos')}
          </Text>
        ) : undefined
      }
      ListEmptyComponent={
        <EstadoTela
          icone="stats-chart"
          titulo="Nenhuma contagem ainda"
          descricao="Crie um ponto de contagem para começar a registrar o fluxo de veículos."
          acao={{ titulo: 'Nova contagem', onPress: () => router.navigate('/nova') }}
        />
      }
      refreshControl={
        <RefreshControl
          refreshing={atualizando}
          onRefresh={recarregar}
          colors={[cores.primaria]}
          tintColor={cores.primaria}
        />
      }
    />
  );
}

function Separador() {
  return <View style={styles.separador} />;
}

const styles = StyleSheet.create({
  lista: { padding: espaco.lg, paddingBottom: espaco.xxl },
  listaVazia: { flexGrow: 1 },
  resumo: { fontSize: fonte.normal, color: cores.textoSecundario, marginBottom: espaco.md, fontWeight: '500' },
  separador: { height: espaco.md },
});
