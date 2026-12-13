import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { cores, espaco, fonte, raio } from '@/constants/tema';
import { useLocalizacao } from '@/hooks/useLocalizacao';
import { vibrarErro } from '@/services/feedback';
import { temErros, validarContagem, type ErrosDeCampo } from '@/utils/validacao';
import type { DadosContagem } from '@/types';

import { AvisoErro } from './AvisoErro';
import { Botao } from './Botao';
import { CampoTexto, type ReferenciaCampo } from './CampoTexto';
import { CartaoLocalizacao } from './CartaoLocalizacao';

const SUGESTOES_SENTIDO = [
  'Bairro → Centro',
  'Centro → Bairro',
  'Norte → Sul',
  'Sul → Norte',
  'Leste → Oeste',
  'Oeste → Leste',
];

interface Props {
  valoresIniciais?: DadosContagem;
  textoBotao: string;
  aoSalvar: (dados: DadosContagem) => Promise<void>;
}

/** Formulário compartilhado pelas telas "Nova contagem" e "Editar contagem". */
export function FormularioContagem({ valoresIniciais, textoBotao, aoSalvar }: Props) {
  // Desconta a altura do cabeçalho para o teclado não cobrir o campo em foco.
  const alturaCabecalho = useHeaderHeight();
  const [local, setLocal] = useState(valoresIniciais?.local ?? '');
  const [sentido, setSentido] = useState(valoresIniciais?.sentido ?? '');
  const [observacoes, setObservacoes] = useState(valoresIniciais?.observacoes ?? '');
  const [erros, setErros] = useState<ErrosDeCampo<'local' | 'sentido'>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const localizacao = useLocalizacao(valoresIniciais?.coordenadas ?? null);
  const sentidoRef = useRef<ReferenciaCampo>(null);

  async function capturarLocalizacao() {
    const resultado = await localizacao.capturar();
    // Sugere o endereço como nome do ponto, se o campo ainda estiver vazio.
    if (resultado?.endereco) {
      setLocal((atual) => (atual.trim() ? atual : (resultado.endereco ?? '')));
    }
  }

  async function enviar() {
    const novosErros = validarContagem({ local, sentido });
    setErros(novosErros);
    setErroGeral(null);
    if (temErros(novosErros)) {
      vibrarErro();
      return;
    }
    setSalvando(true);
    try {
      await aoSalvar({
        local: local.trim(),
        sentido: sentido.trim(),
        observacoes: observacoes.trim(),
        coordenadas: localizacao.coordenadas,
      });
    } catch {
      setErroGeral('Não foi possível salvar a contagem. Tente novamente.');
      vibrarErro();
    } finally {
      setSalvando(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={alturaCabecalho} style={styles.flex}>
      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag">
        <CampoTexto
          rotulo="Ponto de contagem *"
          placeholder="Ex.: Av. Brasil, altura da Passarela 9"
          value={local}
          onChangeText={(texto) => {
            setLocal(texto);
            if (erros.local) setErros((e) => ({ ...e, local: undefined }));
          }}
          erro={erros.local}
          returnKeyType="next"
          onSubmitEditing={() => sentidoRef.current?.focus()}
          submitBehavior="submit"
        />

        <View style={styles.grupo}>
          <CampoTexto
            ref={sentidoRef}
            rotulo="Sentido do tráfego *"
            placeholder="Ex.: Centro → Zona Oeste"
            value={sentido}
            onChangeText={(texto) => {
              setSentido(texto);
              if (erros.sentido) setErros((e) => ({ ...e, sentido: undefined }));
            }}
            erro={erros.sentido}
            returnKeyType="next"
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.sugestoes}>
            {SUGESTOES_SENTIDO.map((sugestao) => (
              <Pressable
                key={sugestao}
                accessibilityRole="button"
                onPress={() => {
                  setSentido(sugestao);
                  setErros((e) => ({ ...e, sentido: undefined }));
                }}
                style={[styles.chip, sentido === sugestao && styles.chipAtivo]}>
                <Text style={[styles.chipTexto, sentido === sugestao && styles.chipTextoAtivo]}>{sugestao}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <CampoTexto
          rotulo="Observações"
          placeholder="Clima, faixas observadas, interferências..."
          value={observacoes}
          onChangeText={setObservacoes}
          multiline
        />

        <CartaoLocalizacao
          coordenadas={localizacao.coordenadas}
          carregando={localizacao.carregando}
          erro={localizacao.erro}
          motivoErro={localizacao.motivoErro}
          onCapturar={capturarLocalizacao}
          onRemover={localizacao.limpar}
        />

        {erroGeral ? <AvisoErro mensagem={erroGeral} /> : null}

        <Botao titulo={textoBotao} icone="checkmark-circle" onPress={enviar} carregando={salvando} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  conteudo: { padding: espaco.lg, gap: espaco.lg, paddingBottom: espaco.xxl },
  grupo: { gap: espaco.sm },
  sugestoes: { gap: espaco.sm, paddingRight: espaco.lg },
  chip: {
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
    borderRadius: raio.pilula,
    paddingHorizontal: espaco.md,
    paddingVertical: espaco.xs + 2,
  },
  chipAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  chipTexto: { fontSize: fonte.pequena + 1, color: cores.texto },
  chipTextoAtivo: { color: cores.textoInvertido, fontWeight: '600' },
});
