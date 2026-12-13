import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Camada fina sobre o armazenamento local:
 * - AsyncStorage para os dados do app (usuários e contagens), em JSON;
 * - SecureStore (Keychain no iOS / Keystore no Android) para a sessão.
 */

export class ErroArmazenamento extends Error {}

export async function lerJSON<T>(chave: string, valorPadrao: T): Promise<T> {
  const bruto = await AsyncStorage.getItem(chave);
  if (bruto == null) return valorPadrao;
  try {
    return JSON.parse(bruto) as T;
  } catch {
    // Não devolvemos o valor padrão aqui: isso faria o app sobrescrever dados existentes.
    throw new ErroArmazenamento(`Dados corrompidos na chave ${chave}.`);
  }
}

export async function salvarJSON(chave: string, valor: unknown): Promise<void> {
  await AsyncStorage.setItem(chave, JSON.stringify(valor));
}

// O SecureStore não existe na web; lá (apenas para testes no navegador) usamos o AsyncStorage.
const secureStoreDisponivel = Platform.OS !== 'web';

export async function lerSeguro(chave: string): Promise<string | null> {
  return secureStoreDisponivel ? SecureStore.getItemAsync(chave) : AsyncStorage.getItem(chave);
}

export async function salvarSeguro(chave: string, valor: string): Promise<void> {
  if (secureStoreDisponivel) await SecureStore.setItemAsync(chave, valor);
  else await AsyncStorage.setItem(chave, valor);
}

export async function removerSeguro(chave: string): Promise<void> {
  if (secureStoreDisponivel) await SecureStore.deleteItemAsync(chave);
  else await AsyncStorage.removeItem(chave);
}
