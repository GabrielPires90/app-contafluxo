import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider, type Theme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { cores } from '@/constants/tema';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';

// A splash fica na tela até as fontes de ícones e a sessão salva estarem prontas.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

const temaNavegacao: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: cores.primaria,
    background: cores.fundo,
    card: cores.superficie,
    text: cores.texto,
    border: cores.borda,
  },
};

export default function LayoutRaiz() {
  const [fontesProntas, erroFontes] = useFonts({ ...Ionicons.font, ...MaterialCommunityIcons.font });

  return (
    <ThemeProvider value={temaNavegacao}>
      <AuthProvider>
        <StatusBar style="light" />
        <ControleSplash pronto={fontesProntas || erroFontes != null} />
        <NavegacaoRaiz />
      </AuthProvider>
    </ThemeProvider>
  );
}

function ControleSplash({ pronto }: { pronto: boolean }) {
  const { restaurandoSessao } = useAuth();
  useEffect(() => {
    if (pronto && !restaurandoSessao) SplashScreen.hideAsync().catch(() => undefined);
  }, [pronto, restaurandoSessao]);
  return null;
}

/**
 * Proteção de rotas: o grupo (app) só existe com usuário logado e as telas de
 * login/cadastro só existem sem usuário. Quando `usuario` muda (login, logout ou
 * sessão restaurada), o Expo Router troca as telas sozinho.
 */
function NavegacaoRaiz() {
  const { usuario } = useAuth();
  const logado = usuario != null;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.fundo } }}>
      <Stack.Protected guard={logado}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!logado}>
        <Stack.Screen name="login" />
        <Stack.Screen name="cadastro" />
      </Stack.Protected>
    </Stack>
  );
}
