import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { cores, espaco, fonte } from '@/constants/tema';

import { Botao } from './Botao';

interface Props {
  icone: ComponentProps<typeof Ionicons>['name'];
  titulo: string;
  descricao?: string;
  tom?: 'neutro' | 'erro';
  acao?: { titulo: string; onPress: () => void; carregando?: boolean };
}

/** Tela "vazia" ou de erro, com ícone, texto e uma ação (ex.: tentar novamente). */
export function EstadoTela({ icone, titulo, descricao, tom = 'neutro', acao }: Props) {
  const cor = tom === 'erro' ? cores.erro : cores.primariaClara;
  return (
    <View style={styles.container}>
      <View style={[styles.circulo, { backgroundColor: tom === 'erro' ? cores.erroFundo : cores.destaqueSuave }]}>
        <Ionicons name={icone} size={40} color={cor} />
      </View>
      <Text style={styles.titulo}>{titulo}</Text>
      {descricao ? <Text style={styles.descricao}>{descricao}</Text> : null}
      {acao ? (
        <Botao titulo={acao.titulo} onPress={acao.onPress} carregando={acao.carregando} estilo={styles.botao} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: espaco.xl, gap: espaco.md },
  circulo: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontSize: fonte.grande, fontWeight: '700', color: cores.texto, textAlign: 'center' },
  descricao: { fontSize: fonte.normal, color: cores.textoSecundario, textAlign: 'center', lineHeight: 21 },
  botao: { marginTop: espaco.sm, alignSelf: 'stretch' },
});
