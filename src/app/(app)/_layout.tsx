import { Stack } from 'expo-router';

import { cores } from '@/constants/tema';
import { ContagensProvider } from '@/contexts/ContagensContext';

/**
 * Área logada. O ContagensProvider só existe aqui dentro: ao sair da conta,
 * este grupo é desmontado e os dados do usuário saem da memória.
 * Navegação em pilha (Stack) por cima das abas (Tabs).
 */
export default function LayoutAreaLogada() {
  return (
    <ContagensProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: cores.primaria },
          headerTintColor: cores.textoInvertido,
          headerTitleStyle: { fontWeight: '700' },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: cores.fundo },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="contagem/[id]/index" options={{ title: 'Detalhes' }} />
        <Stack.Screen name="contagem/[id]/contar" options={{ title: 'Contando' }} />
        <Stack.Screen name="contagem/[id]/editar" options={{ title: 'Editar contagem' }} />
      </Stack>
    </ContagensProvider>
  );
}
