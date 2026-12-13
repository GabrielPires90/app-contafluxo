import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AvisoErro } from '@/components/AvisoErro';
import { Botao } from '@/components/Botao';
import { CampoTexto, type ReferenciaCampo } from '@/components/CampoTexto';
import { Cartao } from '@/components/Cartao';
import { Logo } from '@/components/Logo';
import { cores, espaco, fonte } from '@/constants/tema';
import { useAuth } from '@/contexts/AuthContext';
import { ErroAutenticacao, USUARIO_DEMO } from '@/services/authService';
import { vibrarErro } from '@/services/feedback';
import { temErros, validarLogin, type ErrosDeCampo } from '@/utils/validacao';

export default function TelaLogin() {
  const { entrar } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erros, setErros] = useState<ErrosDeCampo<'email' | 'senha'>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const senhaRef = useRef<ReferenciaCampo>(null);

  async function aoEntrar() {
    const novosErros = validarLogin(email, senha);
    setErros(novosErros);
    setErroGeral(null);
    if (temErros(novosErros)) {
      vibrarErro();
      return;
    }
    setEnviando(true);
    try {
      // Se der certo, o Stack.Protected troca para as telas internas automaticamente.
      await entrar(email, senha);
    } catch (erro) {
      setErroGeral(
        erro instanceof ErroAutenticacao ? erro.message : 'Não foi possível entrar agora. Tente novamente.',
      );
      vibrarErro();
    } finally {
      setEnviando(false);
    }
  }

  function preencherContaTeste() {
    setEmail(USUARIO_DEMO.email);
    setSenha(USUARIO_DEMO.senha);
    setErros({});
    setErroGeral(null);
  }

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
          <Logo />

          <Cartao>
            <Text style={styles.titulo}>Entrar</Text>
            <CampoTexto
              rotulo="E-mail"
              placeholder="voce@exemplo.com"
              value={email}
              onChangeText={(texto) => {
                setEmail(texto);
                if (erros.email) setErros((e) => ({ ...e, email: undefined }));
              }}
              erro={erros.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => senhaRef.current?.focus()}
            />
            <CampoTexto
              ref={senhaRef}
              rotulo="Senha"
              placeholder="Sua senha"
              value={senha}
              onChangeText={(texto) => {
                setSenha(texto);
                if (erros.senha) setErros((e) => ({ ...e, senha: undefined }));
              }}
              erro={erros.senha}
              secureTextEntry={!mostrarSenha}
              autoCapitalize="none"
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={aoEntrar}
              acessorio={
                <Pressable
                  onPress={() => setMostrarSenha((v) => !v)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}>
                  <Ionicons
                    name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
                    size={22}
                    color={cores.textoSecundario}
                  />
                </Pressable>
              }
            />

            {erroGeral ? <AvisoErro mensagem={erroGeral} /> : null}

            <Botao titulo="Entrar" icone="log-in-outline" onPress={aoEntrar} carregando={enviando} />
            {__DEV__ ? (
              <Botao variante="texto" titulo="Preencher conta de teste" onPress={preencherContaTeste} />
            ) : null}
          </Cartao>

          <View style={styles.rodape}>
            <Text style={styles.rodapeTexto}>Ainda não tem conta?</Text>
            <Link href="/cadastro" style={styles.link}>
              Criar conta
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.primaria },
  flex: { flex: 1 },
  conteudo: { flexGrow: 1, justifyContent: 'center', padding: espaco.xl, gap: espaco.xl },
  titulo: { fontSize: fonte.grande + 2, fontWeight: '800', color: cores.texto },
  rodape: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: espaco.sm },
  rodapeTexto: { color: '#C9D6E6', fontSize: fonte.normal },
  link: { color: cores.destaque, fontSize: fonte.normal, fontWeight: '700', padding: espaco.xs },
});
