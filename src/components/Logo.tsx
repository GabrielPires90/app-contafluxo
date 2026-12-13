import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StyleSheet, Text, View } from 'react-native';

import { cores, espaco, fonte } from '@/constants/tema';

export function Logo() {
  return (
    <View style={styles.container}>
      <View style={styles.icone}>
        <MaterialCommunityIcons name="tally-mark-5" size={44} color={cores.primaria} />
      </View>
      <Text style={styles.nome}>ContaFluxo</Text>
      <Text style={styles.slogan}>Contagem classificada de veículos em campo</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: espaco.sm },
  icone: {
    width: 84,
    height: 84,
    borderRadius: 24,
    backgroundColor: cores.destaque,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nome: { fontSize: fonte.titulo + 4, fontWeight: '800', color: cores.textoInvertido, letterSpacing: 0.5 },
  slogan: { fontSize: fonte.normal, color: '#C9D6E6', textAlign: 'center' },
});
