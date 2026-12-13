import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Vibração (expo-haptics). Cada toque de contagem vibra, para o pesquisador
 * confirmar o registro sem tirar os olhos da via. Falhas são ignoradas:
 * a vibração nunca pode travar a contagem.
 */

const disponivel = Platform.OS !== 'web';

function executar(acao: () => Promise<void>) {
  if (!disponivel) return;
  acao().catch(() => undefined);
}

export const vibrarRegistro = () => executar(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));

export const vibrarDesfazer = () =>
  executar(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));

export const vibrarSucesso = () =>
  executar(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));

export const vibrarErro = () => executar(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
