import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, Linking, StyleSheet, Text, View } from 'react-native';

import { cores, espaco, fonte } from '@/constants/tema';
import type { MotivoErroLocalizacao } from '@/services/localizacaoService';
import { formatarCoordenada } from '@/utils/formatacao';
import type { Coordenadas } from '@/types';

import { AvisoErro } from './AvisoErro';
import { Botao } from './Botao';
import { Cartao } from './Cartao';

interface Props {
  coordenadas: Coordenadas | null;
  carregando: boolean;
  erro: string | null;
  motivoErro: MotivoErroLocalizacao | null;
  onCapturar: () => void;
  onRemover: () => void;
}

/** Bloco do formulário que captura as coordenadas do ponto com o GPS (expo-location). */
export function CartaoLocalizacao({ coordenadas, carregando, erro, motivoErro, onCapturar, onRemover }: Props) {
  return (
    <Cartao>
      <View style={styles.cabecalho}>
        <Ionicons name="location" size={20} color={cores.primaria} />
        <Text style={styles.titulo}>Localização do ponto (GPS)</Text>
      </View>

      {carregando ? (
        <View style={styles.linha}>
          <ActivityIndicator color={cores.primaria} />
          <Text style={styles.texto}>Obtendo localização...</Text>
        </View>
      ) : coordenadas ? (
        <View style={styles.coordenadas}>
          <Text style={styles.valor} selectable>
            {formatarCoordenada(coordenadas.latitude)}, {formatarCoordenada(coordenadas.longitude)}
          </Text>
          {coordenadas.precisao != null ? (
            <Text style={styles.texto}>Precisão aproximada: ±{Math.round(coordenadas.precisao)} m</Text>
          ) : null}
        </View>
      ) : (
        <Text style={styles.texto}>
          Registre as coordenadas para localizar o ponto no mapa e abrir os dados exportados no QGIS.
        </Text>
      )}

      {erro ? <AvisoErro mensagem={erro} /> : null}
      {motivoErro === 'permissao' ? (
        <Botao variante="texto" icone="settings-outline" titulo="Abrir configurações" onPress={() => Linking.openSettings()} />
      ) : null}

      {!carregando &&
        (coordenadas ? (
          <View style={styles.acoes}>
            <Botao variante="secundario" icone="refresh" titulo="Atualizar" onPress={onCapturar} estilo={styles.acao} />
            <Botao variante="texto" titulo="Remover" onPress={onRemover} estilo={styles.acao} />
          </View>
        ) : (
          <Botao variante="secundario" icone="locate" titulo="Capturar localização" onPress={onCapturar} />
        ))}
    </Cartao>
  );
}

const styles = StyleSheet.create({
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm },
  titulo: { fontSize: fonte.media, fontWeight: '700', color: cores.texto },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm },
  texto: { fontSize: fonte.normal, color: cores.textoSecundario, lineHeight: 21 },
  coordenadas: { gap: 2 },
  valor: { fontSize: fonte.media, fontWeight: '700', color: cores.primaria, fontVariant: ['tabular-nums'] },
  acoes: { flexDirection: 'row', gap: espaco.sm },
  acao: { flex: 1 },
});
