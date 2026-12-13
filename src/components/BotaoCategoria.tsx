import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { Categoria } from '@/constants/categorias';
import { espaco, fonte, raio } from '@/constants/tema';
import { formatarNumero } from '@/utils/formatacao';

interface Props {
  categoria: Categoria;
  quantidade: number;
  onPress: () => void;
}

/** Botão grande da tela de contagem: um toque = um veículo. */
export function BotaoCategoria({ categoria, quantidade, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      testID={`botao-${categoria.id}`}
      accessibilityRole="button"
      accessibilityLabel={`Registrar ${categoria.rotulo}`}
      accessibilityHint={`Total até agora: ${quantidade}`}
      android_ripple={{ color: 'rgba(255,255,255,0.3)' }}
      style={({ pressed }) => [styles.botao, { backgroundColor: categoria.cor }, pressed && styles.pressionado]}>
      <MaterialCommunityIcons name={categoria.icone} size={46} color="#FFFFFF" />
      <Text style={styles.rotulo} numberOfLines={1} adjustsFontSizeToFit>
        {categoria.rotulo}
      </Text>
      <Text style={styles.quantidade}>{formatarNumero(quantidade)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    flex: 1,
    margin: espaco.xs + 2,
    borderRadius: raio.xl,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: espaco.sm,
    overflow: 'hidden',
  },
  pressionado: { opacity: 0.8, transform: [{ scale: 0.97 }] },
  rotulo: { color: '#FFFFFF', fontSize: fonte.media, fontWeight: '700', marginTop: espaco.xs },
  quantidade: { color: '#FFFFFF', fontSize: 34, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
