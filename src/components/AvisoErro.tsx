import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { cores, espaco, fonte, raio } from '@/constants/tema';

/** Faixa vermelha para erros (credenciais inválidas, falha ao salvar, GPS...). */
export function AvisoErro({ mensagem }: { mensagem: string }) {
  return (
    <View style={styles.aviso} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Ionicons name="alert-circle" size={20} color={cores.erro} />
      <Text style={styles.texto}>{mensagem}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    backgroundColor: cores.erroFundo,
    borderRadius: raio.md,
    padding: espaco.md,
  },
  texto: { flex: 1, color: cores.erro, fontSize: fonte.normal, fontWeight: '500' },
});
