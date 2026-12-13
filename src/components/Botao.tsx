import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { cores, espaco, fonte, raio } from '@/constants/tema';

type Variante = 'primario' | 'destaque' | 'secundario' | 'perigo' | 'texto';

interface Props {
  titulo: string;
  onPress: () => void;
  variante?: Variante;
  icone?: ComponentProps<typeof Ionicons>['name'];
  carregando?: boolean;
  desabilitado?: boolean;
  estilo?: StyleProp<ViewStyle>;
  testID?: string;
}

const VARIANTES: Record<Variante, { fundo: string; texto: string; borda?: string }> = {
  primario: { fundo: cores.primaria, texto: cores.textoInvertido },
  destaque: { fundo: cores.destaque, texto: cores.primaria },
  secundario: { fundo: cores.superficie, texto: cores.primaria, borda: cores.primaria },
  perigo: { fundo: cores.superficie, texto: cores.erro, borda: cores.erro },
  texto: { fundo: 'transparent', texto: cores.primariaClara },
};

export function Botao({
  titulo,
  onPress,
  variante = 'primario',
  icone,
  carregando = false,
  desabilitado = false,
  estilo,
  testID,
}: Props) {
  const visual = VARIANTES[variante];
  const inativo = desabilitado || carregando;

  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityState={{ disabled: inativo, busy: carregando }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: visual.fundo,
          borderColor: visual.borda ?? 'transparent',
          borderWidth: visual.borda ? 1.5 : 0,
        },
        variante === 'texto' && styles.somenteTexto,
        pressed && !inativo && styles.pressionado,
        inativo && styles.inativo,
        estilo,
      ]}>
      {carregando ? (
        <ActivityIndicator color={visual.texto} />
      ) : (
        <View style={styles.conteudo}>
          {icone ? <Ionicons name={icone} size={20} color={visual.texto} /> : null}
          <Text style={[styles.titulo, { color: visual.texto }]} numberOfLines={1} adjustsFontSizeToFit>
            {titulo}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 50,
    borderRadius: raio.md,
    paddingHorizontal: espaco.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  somenteTexto: { minHeight: 40 },
  conteudo: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm, maxWidth: '100%' },
  titulo: { flexShrink: 1, fontSize: fonte.media, fontWeight: '700' },
  pressionado: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  inativo: { opacity: 0.55 },
});
