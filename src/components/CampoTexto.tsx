import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { cores, espaco, fonte, raio } from '@/constants/tema';

/** Tipo da referência de um campo (para chamar .focus()). */
export type ReferenciaCampo = ComponentRef<typeof TextInput>;

interface Props extends TextInputProps {
  rotulo: string;
  erro?: string;
  /** Elemento à direita do campo (ex.: botão de mostrar senha). */
  acessorio?: ReactNode;
  ref?: Ref<ReferenciaCampo>;
}

/** Campo com rótulo, destaque de foco e mensagem de erro de validação. */
export function CampoTexto({ rotulo, erro, acessorio, ref, style, onFocus, onBlur, multiline, ...props }: Props) {
  const [focado, setFocado] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <View style={[styles.caixa, focado && styles.caixaFocada, erro ? styles.caixaErro : null]}>
        <TextInput
          {...props}
          ref={ref}
          multiline={multiline}
          accessibilityLabel={rotulo}
          placeholderTextColor={cores.desabilitado}
          style={[styles.input, multiline && styles.multilinha, style]}
          onFocus={(e) => {
            setFocado(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocado(false);
            onBlur?.(e);
          }}
        />
        {acessorio}
      </View>
      {erro ? (
        <View style={styles.linhaErro}>
          <Ionicons name="alert-circle" size={15} color={cores.erro} />
          <Text style={styles.erro}>{erro}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: espaco.xs + 2 },
  rotulo: { fontSize: fonte.normal, fontWeight: '600', color: cores.texto },
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: cores.superficie,
    borderWidth: 1.5,
    borderColor: cores.borda,
    borderRadius: raio.md,
    paddingHorizontal: espaco.md,
  },
  caixaFocada: { borderColor: cores.primariaClara },
  caixaErro: { borderColor: cores.erro },
input: {
  flex: 1,
  minHeight: 48,
  fontSize: fonte.media,
  color: cores.texto,
  paddingVertical: espaco.sm,
  outlineStyle: 'solid',
  outlineWidth: 0,
},
  multilinha: { minHeight: 88, textAlignVertical: 'top' },
  linhaErro: { flexDirection: 'row', alignItems: 'center', gap: espaco.xs },
  erro: { flex: 1, color: cores.erro, fontSize: fonte.pequena },
});
