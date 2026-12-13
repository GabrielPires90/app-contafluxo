import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AvisoErro } from '@/components/AvisoErro';
import { Botao } from '@/components/Botao';
import { BotaoCategoria } from '@/components/BotaoCategoria';
import { EstadoTela } from '@/components/EstadoTela';
import { buscarCategoria, CATEGORIAS } from '@/constants/categorias';
import { cores, espaco, fonte, raio } from '@/constants/tema';
import { useContagens } from '@/contexts/ContagensContext';
import { useManterTelaLigada } from '@/hooks/useManterTelaLigada';
import { useRelogio } from '@/hooks/useRelogio';
import { vibrarDesfazer, vibrarRegistro } from '@/services/feedback';
import { formatarDuracao, formatarHora, formatarHoraCompleta, formatarNumero } from '@/utils/formatacao';
import { DURACAO_INTERVALO_MS, inicioDoIntervalo, somarCategorias, totaisPorCategoria } from '@/utils/intervalos';
import type { CategoriaId, RegistroVeiculo } from '@/types';

// Botões em 3 linhas de 2, ocupando toda a área disponível.
const LINHAS = [CATEGORIAS.slice(0, 2), CATEGORIAS.slice(2, 4), CATEGORIAS.slice(4, 6)];

interface ToqueRecente {
  registro: RegistroVeiculo;
  instante: number;
}

/**
 * Tela usada em campo: um toque por veículo, com vibração (expo-haptics),
 * tela sempre ligada (expo-keep-awake) e opção de desfazer.
 */
export default function TelaContar() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { buscar, registrarVeiculo, desfazerRegistro, erroGravacao } = useContagens();
  const contagem = buscar(id);
  const agora = useRelogio(1000);
  const [inicioSessao] = useState(() => Date.now());
  const [toques, setToques] = useState<ToqueRecente[]>([]);
  useManterTelaLigada();

  const totais = useMemo(() => (contagem ? totaisPorCategoria(contagem) : null), [contagem]);

  if (!contagem || !totais) {
    return (
      <EstadoTela
        tom="erro"
        icone="alert-circle"
        titulo="Contagem não encontrada"
        acao={{ titulo: 'Voltar', onPress: () => router.back() }}
      />
    );
  }

  const idContagem = contagem.id;
  const inicioIntervalo = inicioDoIntervalo(agora);
  const noIntervaloAtual = somarCategorias(contagem.intervalos[String(inicioIntervalo)]);
  const total = CATEGORIAS.reduce((soma, c) => soma + totais[c.id], 0);
  const ultimo = toques.at(-1);

  function registrar(categoria: CategoriaId) {
    const registro = registrarVeiculo(idContagem, categoria);
    if (!registro) return;
    vibrarRegistro();
    setToques((lista) => [...lista.slice(-99), { registro, instante: Date.now() }]);
  }

  function desfazer() {
    if (!ultimo) return;
    desfazerRegistro(idContagem, ultimo.registro);
    vibrarDesfazer();
    setToques((lista) => lista.slice(0, -1));
  }

  function concluir() {
    // Volta para os detalhes se eles estiverem na pilha; senão, abre os detalhes no lugar desta tela.
    router.dismissTo({ pathname: '/contagem/[id]', params: { id: idContagem } });
  }

  return (
    <View style={styles.tela}>
      <Stack.Screen options={{ title: contagem.local }} />

      <View style={styles.painel}>
        <View style={styles.painelTopo}>
          <View style={styles.sentido}>
            <Ionicons name="navigate" size={14} color={cores.textoSecundario} />
            <Text style={styles.sentidoTexto} numberOfLines={1}>
              {contagem.sentido}
            </Text>
          </View>
          <View style={styles.cronometro}>
            <Ionicons name="time-outline" size={14} color={cores.primaria} />
            <Text style={styles.cronometroTexto}>{formatarDuracao(agora - inicioSessao)}</Text>
          </View>
        </View>

        <View style={styles.indicadores}>
          <View style={styles.indicador}>
            <Text style={styles.indicadorValor}>{formatarNumero(noIntervaloAtual)}</Text>
            <Text style={styles.indicadorRotulo}>
              {formatarHora(inicioIntervalo)}–{formatarHora(inicioIntervalo + DURACAO_INTERVALO_MS)} (intervalo atual)
            </Text>
          </View>
          <View style={styles.indicador}>
            <Text style={styles.indicadorValor}>{formatarNumero(total)}</Text>
            <Text style={styles.indicadorRotulo}>total da contagem</Text>
          </View>
        </View>

        <Text style={styles.ultimo} numberOfLines={1}>
          {ultimo
            ? `Último: ${buscarCategoria(ultimo.registro.categoria).rotulo} às ${formatarHoraCompleta(ultimo.instante)}`
            : 'Toque no tipo de veículo a cada passagem.'}
        </Text>
        {erroGravacao ? <AvisoErro mensagem={erroGravacao} /> : null}
      </View>

      <View style={styles.grade}>
        {LINHAS.map((linha, indice) => (
          <View key={indice} style={styles.linha}>
            {linha.map((categoria) => (
              <BotaoCategoria
                key={categoria.id}
                categoria={categoria}
                quantidade={totais[categoria.id]}
                onPress={() => registrar(categoria.id)}
              />
            ))}
          </View>
        ))}
      </View>

      <SafeAreaView edges={['bottom']} style={styles.barra}>
        <Botao
          variante="secundario"
          icone="arrow-undo"
          titulo="Desfazer"
          onPress={desfazer}
          desabilitado={!ultimo}
          estilo={styles.botaoBarra}
        />
        <Botao titulo="Concluir" icone="checkmark-circle" onPress={concluir} estilo={styles.botaoBarra} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  painel: {
    backgroundColor: cores.superficie,
    paddingHorizontal: espaco.lg,
    paddingTop: espaco.md,
    paddingBottom: espaco.sm,
    gap: espaco.sm,
    borderBottomWidth: 1,
    borderBottomColor: cores.borda,
  },
  painelTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espaco.md },
  sentido: { flexDirection: 'row', alignItems: 'center', gap: espaco.xs, flexShrink: 1 },
  sentidoTexto: { fontSize: fonte.normal, color: cores.textoSecundario, flexShrink: 1 },
  cronometro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.xs,
    backgroundColor: cores.destaqueSuave,
    borderRadius: raio.pilula,
    paddingHorizontal: espaco.sm + 2,
    paddingVertical: 3,
  },
  cronometroTexto: { fontSize: fonte.normal, fontWeight: '700', color: cores.primaria, fontVariant: ['tabular-nums'] },
  indicadores: { flexDirection: 'row', gap: espaco.md },
  indicador: { flex: 1, backgroundColor: cores.fundo, borderRadius: raio.md, padding: espaco.sm + 2 },
  indicadorValor: { fontSize: 26, fontWeight: '800', color: cores.primaria, fontVariant: ['tabular-nums'] },
  indicadorRotulo: { fontSize: fonte.pequena - 1, color: cores.textoSecundario },
  ultimo: { fontSize: fonte.pequena, color: cores.textoSecundario, textAlign: 'center' },
  grade: { flex: 1, padding: espaco.sm },
  linha: { flex: 1, flexDirection: 'row' },
  barra: {
    flexDirection: 'row',
    gap: espaco.md,
    paddingHorizontal: espaco.lg,
    paddingTop: espaco.sm,
    paddingBottom: espaco.sm,
    backgroundColor: cores.superficie,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
  botaoBarra: { flex: 1 },
});
