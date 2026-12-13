import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StyleSheet, Text, View } from 'react-native';

import { CATEGORIAS } from '@/constants/categorias';
import { cores, espaco, fonte, raio } from '@/constants/tema';
import { formatarNumero, formatarPercentual } from '@/utils/formatacao';
import type { CategoriaId } from '@/types';

interface Props {
  totais: Record<CategoriaId, number>;
  total: number;
}

/** Grade com o total e o percentual de cada categoria (composição do tráfego). */
export function ResumoCategorias({ totais, total }: Props) {
  return (
    <View style={styles.grade}>
      {CATEGORIAS.map((c) => (
        <View key={c.id} style={styles.celula}>
          <MaterialCommunityIcons name={c.icone} size={24} color={c.cor} />
          <Text style={styles.numero}>{formatarNumero(totais[c.id])}</Text>
          <Text style={styles.rotulo} numberOfLines={1}>
            {c.rotulo}
          </Text>
          <Text style={styles.percentual}>{total > 0 ? formatarPercentual(totais[c.id] / total) : '–'}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -espaco.xs },
  celula: {
    width: '33.33%',
    alignItems: 'center',
    paddingVertical: espaco.sm,
    paddingHorizontal: espaco.xs,
    gap: 1,
    borderRadius: raio.md,
  },
  numero: { fontSize: fonte.grande, fontWeight: '800', color: cores.texto, fontVariant: ['tabular-nums'] },
  rotulo: { fontSize: fonte.pequena - 1, color: cores.textoSecundario },
  percentual: { fontSize: fonte.pequena - 1, fontWeight: '600', color: cores.primariaClara },
});
