import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CATEGORIAS } from '@/constants/categorias';
import { cores, espaco, fonte, raio, sombra } from '@/constants/tema';
import { formatarDataHora, formatarNumero } from '@/utils/formatacao';
import { totaisPorCategoria, totalDeVeiculos } from '@/utils/intervalos';
import type { Contagem } from '@/types';

interface Props {
  contagem: Contagem;
  onPress: () => void;
}

/** Cartão de uma contagem na lista (FlatList). */
export function ItemContagem({ contagem, onPress }: Props) {
  const total = totalDeVeiculos(contagem);
  const totais = totaisPorCategoria(contagem);
  const principais = CATEGORIAS.filter((c) => totais[c.id] > 0)
    .sort((a, b) => totais[b.id] - totais[a.id])
    .slice(0, 3);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${contagem.local}, ${total} veículos`}
      style={({ pressed }) => [styles.item, pressed && styles.pressionado]}>
      <View style={styles.topo}>
        <Text style={styles.local} numberOfLines={2}>
          {contagem.local}
        </Text>
        <Ionicons name="chevron-forward" size={20} color={cores.textoSecundario} />
      </View>

      <View style={styles.linha}>
        <Ionicons name="navigate" size={14} color={cores.textoSecundario} />
        <Text style={styles.detalhe} numberOfLines={1}>
          {contagem.sentido}
        </Text>
      </View>
      <View style={styles.linha}>
        <Ionicons name="time-outline" size={14} color={cores.textoSecundario} />
        <Text style={styles.detalhe}>{formatarDataHora(contagem.criadaEm)}</Text>
        {contagem.coordenadas ? (
          <View style={styles.selo}>
            <Ionicons name="location" size={12} color={cores.sucesso} />
            <Text style={styles.seloTexto}>GPS</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.rodape}>
        <Text style={styles.total}>
          {formatarNumero(total)}
          <Text style={styles.totalRotulo}> {total === 1 ? 'veículo' : 'veículos'}</Text>
        </Text>
        <View style={styles.chips}>
          {principais.map((c) => (
            <View key={c.id} style={[styles.chip, { backgroundColor: `${c.cor}1A` }]}>
              <MaterialCommunityIcons name={c.icone} size={14} color={c.cor} />
              <Text style={[styles.chipTexto, { color: c.cor }]}>{formatarNumero(totais[c.id])}</Text>
            </View>
          ))}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    backgroundColor: cores.superficie,
    borderRadius: raio.lg,
    padding: espaco.lg,
    gap: espaco.xs + 2,
    ...sombra,
  },
  pressionado: { opacity: 0.8 },
  topo: { flexDirection: 'row', alignItems: 'flex-start', gap: espaco.sm },
  local: { flex: 1, fontSize: fonte.media, fontWeight: '700', color: cores.texto },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco.xs + 2 },
  detalhe: { flexShrink: 1, fontSize: fonte.pequena + 1, color: cores.textoSecundario },
  selo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: cores.sucessoFundo,
    borderRadius: raio.pilula,
    paddingHorizontal: espaco.sm,
    paddingVertical: 2,
    marginLeft: espaco.xs,
  },
  seloTexto: { fontSize: 11, fontWeight: '700', color: cores.sucesso },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: espaco.sm,
    gap: espaco.sm,
  },
  total: { fontSize: fonte.grande + 2, fontWeight: '800', color: cores.primaria },
  totalRotulo: { fontSize: fonte.pequena, fontWeight: '500', color: cores.textoSecundario },
  chips: { flexDirection: 'row', gap: espaco.xs + 2, flexShrink: 1, flexWrap: 'wrap', justifyContent: 'flex-end' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: raio.pilula,
    paddingHorizontal: espaco.sm,
    paddingVertical: 3,
  },
  chipTexto: { fontSize: fonte.pequena - 1, fontWeight: '700' },
});
