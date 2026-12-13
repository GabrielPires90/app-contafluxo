import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';

import { cores } from '@/constants/tema';

const corDoIcone = (ativa: boolean) => (ativa ? cores.primaria : cores.textoSecundario);

/** Navegação principal em abas: lista de contagens, nova contagem e perfil. */
export default function LayoutAbas() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: cores.primaria },
        headerTintColor: cores.textoInvertido,
        headerTitleStyle: { fontWeight: '700' },
        tabBarActiveTintColor: cores.primaria,
        tabBarInactiveTintColor: cores.textoSecundario,
        tabBarStyle: { backgroundColor: cores.superficie, borderTopColor: cores.borda },
        tabBarLabelStyle: { fontWeight: '600' },
        tabBarHideOnKeyboard: true,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Minhas contagens',
          tabBarLabel: 'Contagens',
          tabBarIcon: ({ focused, size }) => <Ionicons name="list" color={corDoIcone(focused)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="nova"
        options={{
          title: 'Nova contagem',
          tabBarLabel: 'Nova',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name="add-circle" color={corDoIcone(focused)} size={size + 4} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name="person-circle" color={corDoIcone(focused)} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
