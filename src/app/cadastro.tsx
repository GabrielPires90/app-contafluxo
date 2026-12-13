import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AvisoErro } from '@/components/AvisoErro';
import { Botao } from '@/components/Botao';
import { CampoTexto, type ReferenciaCampo } from '@/components/CampoTexto';
import { Cartao } from '@/components/Cartao';
import { cores, espaco, fonte } from '@/constants/tema';
import { useAuth } from '@/contexts/AuthContext';
import { ErroAutenticacao } from '@/services/authService';
import { vibrarErro } from '@/services/feedback';
import { TAMANHO_MINIMO_SENHA, temErros, validarCadastro, type ErrosDeCampo } from '@/utils/validacao';

type Campo = 'nome' | 'email' | 'senha' | 'confirmacao';

export default function TelaCadastro() {
  const { cadastrar } = useAuth();
  const [valores, setValores] = useState<Record<Campo, string>>({ nome: '', email: '', senha: '', confirmacao: '' });
  const [erros, setErros] = useState<ErrosDeCampo<Campo>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const emailRef = useRef<ReferenciaCampo>(null);
  const senhaRef = useRef<ReferenciaCampo>(null);
  const confirmacaoRef = useRef<ReferenciaCampo>(null);

  function alterar(campo: Campo, texto: string) {
    setValores((v) => ({ ...v, [campo]: texto }));
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }));
  }

  async function aoCadastrar() {
    const novosErros = validarCadastro(valores);
    setErros(novosErros);
    setErroGeral(null);
    if (temErros(novosErros)) {
      vibrarErro();
      return;
    }
    setEnviando(true);
    try {
      await cadastrar(valores.nome, valores.email, valores.senha);
    } catch (erro) {
      setErroGeral(erro instanceof ErroAutenticacao ? erro.message : 'Não foi possível criar a conta. Tente novamente.');
      vibrarErro();
    } finally {
      setEnviando(false);
    }
  }

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
          <View style={styles.cabecalho}>
            <Text style={styles.titulo}>Criar conta</Text>
            <Text style={styles.subtitulo}>Cada contagem fica registrada no nome do pesquisador.</Text>
          </View>

          <Cartao>
            <CampoTexto
              rotulo="Nome"
              placeholder="Seu nome completo"
              value={valores.nome}
              onChangeText={(t) => alterar('nome', t)}
              erro={erros.nome}
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => emailRef.current?.focus()}
            />
            <CampoTexto
              ref={emailRef}
              rotulo="E-mail"
              placeholder="voce@exemplo.com"
              value={valores.email}
              onChangeText={(t) => alterar('email', t)}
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
              placeholder={`Mínimo de ${TAMANHO_MINIMO_SENHA} caracteres`}
              value={valores.senha}
              onChangeText={(t) => alterar('senha', t)}
              erro={erros.senha}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => confirmacaoRef.current?.focus()}
            />
            <CampoTexto
              ref={confirmacaoRef}
              rotulo="Confirmar senha"
              placeholder="Repita a senha"
              value={valores.confirmacao}
              onChangeText={(t) => alterar('confirmacao', t)}
              erro={erros.confirmacao}
              secureTextEntry
              autoCapitalize="none"
              returnKeyType="go"
              onSubmitEditing={aoCadastrar}
            />

            {erroGeral ? <AvisoErro mensagem={erroGeral} /> : null}

            <Botao titulo="Criar conta" icone="person-add-outline" onPress={aoCadastrar} carregando={enviando} />
          </Cartao>

          <View style={styles.rodape}>
            <Text style={styles.rodapeTexto}>Já tem conta?</Text>
            <Pressable onPress={() => router.dismissTo('/login')} accessibilityRole="link" hitSlop={8}>
              <Text style={styles.link}>Entrar</Text>
            </Pressable>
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
  cabecalho: { gap: espaco.xs },
  titulo: { fontSize: fonte.titulo, fontWeight: '800', color: cores.textoInvertido },
  subtitulo: { fontSize: fonte.normal, color: '#C9D6E6' },
  rodape: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: espaco.sm },
  rodapeTexto: { color: '#C9D6E6', fontSize: fonte.normal },
  link: { color: cores.destaque, fontSize: fonte.normal, fontWeight: '700', padding: espaco.xs },
});
