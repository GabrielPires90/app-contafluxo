import { Alert, Platform } from 'react-native';

interface OpcoesConfirmacao {
  titulo: string;
  mensagem: string;
  textoConfirmar: string;
  destrutivo?: boolean;
}

/** Caixa de confirmação que devolve uma Promise<boolean> (Alert no celular, confirm na web). */
export function confirmar({ titulo, mensagem, textoConfirmar, destrutivo }: OpcoesConfirmacao): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm(`${titulo}\n\n${mensagem}`));
  }
  return new Promise((resolver) => {
    Alert.alert(
      titulo,
      mensagem,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => resolver(false) },
        { text: textoConfirmar, style: destrutivo ? 'destructive' : 'default', onPress: () => resolver(true) },
      ],
      { cancelable: true, onDismiss: () => resolver(false) },
    );
  });
}

/** Aviso simples (só com botão OK). */
export function avisar(titulo: string, mensagem: string): void {
  if (Platform.OS === 'web') {
    window.alert(`${titulo}\n\n${mensagem}`);
    return;
  }
  Alert.alert(titulo, mensagem);
}
