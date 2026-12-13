import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState, type ComponentProps } from 'react';
import { Linking, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';

import { Botao } from '@/components/Botao';
import { Carregando } from '@/components/Carregando';
import { Cartao } from '@/components/Cartao';
import { EstadoTela } from '@/components/EstadoTela';
import { ResumoCategorias } from '@/components/ResumoCategorias';
import { CATEGORIAS, type Categoria } from '@/constants/categorias';
import { cores, espaco, fonte, raio } from '@/constants/tema';
import { useContagens } from '@/contexts/ContagensContext';
import { exportarCSV } from '@/services/exportacaoService';
import { vibrarSucesso } from '@/services/feedback';
import { avisar, confirmar } from '@/utils/confirmar';
import {
  formatarCoordenada,
  formatarData,
  formatarDataHora,
  formatarDecimal,
  formatarHora,
  formatarNumero,
  pluralizar,
} from '@/utils/formatacao';
import { calcularHoraPico, montarSerie, totaisPorCategoria, totalDeVeiculos } from '@/utils/intervalos';
import type { ResumoIntervalo } from '@/types';

interface Secao {
  intervalo: ResumoIntervalo;
  noPico: boolean;
  data: { categoria: Categoria; quantidade: number }[];
}

/** Detalhes de uma contagem: dados do ponto, totais, hora-pico e intervalos de 15 min (SectionList). */
export default function TelaDetalhesContagem() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { buscar, carregando, excluir } = useContagens();
  const contagem = buscar(id);
  const [exportando, setExportando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  const resumo = useMemo(() => {
    if (!contagem) return null;
    const serie = montarSerie(contagem);
    const pico = calcularHoraPico(serie);
    const secoes: Secao[] = serie.map((intervalo) => ({
      intervalo,
      noPico: pico != null && intervalo.inicio >= pico.inicio && intervalo.fim <= pico.fim,
      data: CATEGORIAS.filter((c) => intervalo.porCategoria[c.id] > 0).map((c) => ({
        categoria: c,
        quantidade: intervalo.porCategoria[c.id],
      })),
    }));
    return {
      serie,
      pico,
      secoes,
      totais: totaisPorCategoria(contagem),
      total: totalDeVeiculos(contagem),
    };
  }, [contagem]);

  if (carregando) return <Carregando />;
  if (!contagem || !resumo) {
    if (excluindo) return null; // acabou de ser excluída: a tela já está voltando
    return (
      <EstadoTela
        tom="erro"
        icone="alert-circle"
        titulo="Contagem não encontrada"
        descricao="Ela pode ter sido excluída."
        acao={{ titulo: 'Voltar', onPress: () => router.back() }}
      />
    );
  }

  const { serie, pico, secoes, totais, total } = resumo;
  const idContagem = contagem.id;
  const periodo =
    serie.length > 0
      ? `${formatarData(serie[0].inicio)} · ${formatarHora(serie[0].inicio)} às ${formatarHora(serie[serie.length - 1].fim)}`
      : `Criada em ${formatarDataHora(contagem.criadaEm)}`;

  function abrirNoMapa() {
    if (!contagem?.coordenadas) return;
    const { latitude, longitude } = contagem.coordenadas;
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`).catch(() =>
      avisar('Não foi possível abrir o mapa', 'Nenhum aplicativo de mapas disponível.'),
    );
  }

  async function aoExportar() {
    if (!contagem) return;
    if (serie.length === 0) {
      avisar('Nada para exportar', 'Registre veículos antes de exportar a contagem.');
      return;
    }
    setExportando(true);
    try {
      await exportarCSV(contagem);
    } catch (erro) {
      avisar('Não foi possível exportar', erro instanceof Error ? erro.message : 'Tente novamente.');
    } finally {
      setExportando(false);
    }
  }

  async function aoExcluir() {
    if (!contagem) return;
    const confirmado = await confirmar({
      titulo: 'Excluir contagem?',
      mensagem: `"${contagem.local}" e todos os veículos registrados serão apagados deste aparelho.`,
      textoConfirmar: 'Excluir',
      destrutivo: true,
    });
    if (!confirmado) return;
    setExcluindo(true);
    try {
      await excluir(idContagem);
      vibrarSucesso();
      router.back();
    } catch {
      setExcluindo(false);
      avisar('Não foi possível excluir', 'Tente novamente.');
    }
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Detalhes',
          headerRight: () => (
            <Pressable
              onPress={() => router.push({ pathname: '/contagem/[id]/editar', params: { id: idContagem } })}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Editar contagem">
              <Ionicons name="create-outline" size={24} color={cores.textoInvertido} />
            </Pressable>
          ),
        }}
      />
      <SectionList
        sections={secoes}
        keyExtractor={(item) => item.categoria.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.lista}
        ListHeaderComponent={
          <View style={styles.cabecalho}>
            <Cartao>
              <Text style={styles.local}>{contagem.local}</Text>
              <Info icone="navigate" texto={contagem.sentido} />
              <Info icone="person-outline" texto={contagem.pesquisador} />
              <Info icone="time-outline" texto={periodo} />
              {contagem.coordenadas ? (
                <Pressable onPress={abrirNoMapa} accessibilityRole="link" accessibilityLabel="Abrir local no mapa">
                  <Info
                    icone="location"
                    texto={`${formatarCoordenada(contagem.coordenadas.latitude)}, ${formatarCoordenada(contagem.coordenadas.longitude)}`}
                    destaque
                  />
                </Pressable>
              ) : (
                <Info icone="location-outline" texto="Sem coordenadas de GPS" />
              )}
              {contagem.observacoes ? <Text style={styles.observacoes}>{contagem.observacoes}</Text> : null}
            </Cartao>

            <View style={styles.acoes}>
              <Botao
                titulo="Contar"
                icone="add-circle"
                variante="destaque"
                estilo={styles.acao}
                onPress={() => router.push({ pathname: '/contagem/[id]/contar', params: { id: idContagem } })}
              />
              <Botao
                titulo="Exportar CSV"
                icone="share-outline"
                variante="secundario"
                estilo={styles.acao}
                onPress={aoExportar}
                carregando={exportando}
              />
            </View>

            <Cartao>
              <View style={styles.totalLinha}>
                <Text style={styles.totalNumero}>{formatarNumero(total)}</Text>
                <Text style={styles.totalRotulo}>{total === 1 ? 'veículo no total' : 'veículos no total'}</Text>
              </View>
              <ResumoCategorias totais={totais} total={total} />
            </Cartao>

            <Cartao estilo={styles.cartaoPico}>
              <Text style={styles.tituloCartao}>Hora-pico</Text>
              {pico ? (
                <>
                  <Text style={styles.picoHorario}>
                    {formatarHora(pico.inicio)} – {formatarHora(pico.fim)}
                  </Text>
                  <View style={styles.picoIndicadores}>
                    <Indicador valor={formatarNumero(pico.volume)} rotulo="veículos/hora" />
                    <Indicador valor={formatarDecimal(pico.fhp)} rotulo="FHP" />
                  </View>
                  <Text style={styles.nota}>
                    FHP = volume da hora-pico ÷ (4 × maior volume de 15 min). Quanto mais perto de 1, mais
                    uniforme é o fluxo dentro da hora.
                  </Text>
                </>
              ) : (
                <Text style={styles.nota}>
                  Conte por pelo menos 1 hora (4 intervalos de 15 min) para calcular a hora-pico e o FHP.
                </Text>
              )}
            </Cartao>

            <Text style={styles.tituloSecao}>
              {serie.length > 0
                ? 'Por intervalo de 15 minutos'
                : 'Nenhum veículo registrado ainda. Toque em "Contar" para começar.'}
            </Text>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={[styles.secao, section.noPico && styles.secaoPico]}>
            <Text style={styles.secaoHora}>
              {formatarHora(section.intervalo.inicio)} – {formatarHora(section.intervalo.fim)}
            </Text>
            {section.noPico ? <Text style={styles.seloPico}>PICO</Text> : null}
            <Text style={styles.secaoTotal}>{pluralizar(section.intervalo.total, 'veículo', 'veículos')}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.linhaCategoria}>
            <MaterialCommunityIcons name={item.categoria.icone} size={20} color={item.categoria.cor} />
            <Text style={styles.linhaRotulo}>{item.categoria.rotulo}</Text>
            <Text style={styles.linhaValor}>{formatarNumero(item.quantidade)}</Text>
          </View>
        )}
        ListFooterComponent={
          <Botao
            variante="perigo"
            icone="trash-outline"
            titulo="Excluir contagem"
            onPress={aoExcluir}
            carregando={excluindo}
            estilo={styles.excluir}
          />
        }
      />
    </>
  );
}

function Info({
  icone,
  texto,
  destaque = false,
}: {
  icone: ComponentProps<typeof Ionicons>['name'];
  texto: string;
  destaque?: boolean;
}) {
  return (
    <View style={styles.info}>
      <Ionicons name={icone} size={16} color={destaque ? cores.primariaClara : cores.textoSecundario} />
      <Text style={[styles.infoTexto, destaque && styles.infoDestaque]}>{texto}</Text>
    </View>
  );
}

function Indicador({ valor, rotulo }: { valor: string; rotulo: string }) {
  return (
    <View style={styles.indicador}>
      <Text style={styles.indicadorValor}>{valor}</Text>
      <Text style={styles.indicadorRotulo}>{rotulo}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  lista: { padding: espaco.lg, paddingBottom: espaco.xxl },
  cabecalho: { gap: espaco.lg, marginBottom: espaco.sm },
  local: { fontSize: fonte.grande, fontWeight: '800', color: cores.texto },
  info: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm },
  infoTexto: { flex: 1, fontSize: fonte.normal, color: cores.textoSecundario },
  infoDestaque: { color: cores.primariaClara, fontWeight: '600', textDecorationLine: 'underline' },
  observacoes: {
    fontSize: fonte.normal,
    color: cores.texto,
    backgroundColor: cores.fundo,
    borderRadius: raio.md,
    padding: espaco.md,
    lineHeight: 21,
  },
  acoes: { flexDirection: 'row', gap: espaco.md },
  acao: { flex: 1 },
  totalLinha: { flexDirection: 'row', alignItems: 'baseline', gap: espaco.sm },
  totalNumero: { fontSize: 34, fontWeight: '800', color: cores.primaria },
  totalRotulo: { fontSize: fonte.normal, color: cores.textoSecundario },
  cartaoPico: { backgroundColor: cores.destaqueSuave },
  tituloCartao: { fontSize: fonte.media, fontWeight: '700', color: cores.texto },
  picoHorario: { fontSize: 26, fontWeight: '800', color: cores.primaria },
  picoIndicadores: { flexDirection: 'row', gap: espaco.md },
  indicador: { flex: 1, backgroundColor: cores.superficie, borderRadius: raio.md, padding: espaco.md },
  indicadorValor: { fontSize: fonte.grande + 2, fontWeight: '800', color: cores.texto },
  indicadorRotulo: { fontSize: fonte.pequena, color: cores.textoSecundario },
  nota: { fontSize: fonte.pequena + 1, color: cores.textoSecundario, lineHeight: 20 },
  tituloSecao: { fontSize: fonte.media, fontWeight: '700', color: cores.texto, marginTop: espaco.sm },
  secao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    backgroundColor: cores.superficie,
    borderTopLeftRadius: raio.md,
    borderTopRightRadius: raio.md,
    paddingHorizontal: espaco.md,
    paddingVertical: espaco.sm + 2,
    marginTop: espaco.md,
    borderBottomWidth: 1,
    borderBottomColor: cores.borda,
  },
  secaoPico: { backgroundColor: cores.destaqueSuave },
  secaoHora: { fontSize: fonte.media, fontWeight: '700', color: cores.texto },
  seloPico: {
    fontSize: 11,
    fontWeight: '800',
    color: cores.primaria,
    backgroundColor: cores.destaque,
    borderRadius: raio.pilula,
    paddingHorizontal: espaco.sm,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  secaoTotal: { marginLeft: 'auto', fontSize: fonte.normal, fontWeight: '600', color: cores.primariaClara },
  linhaCategoria: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    backgroundColor: cores.superficie,
    paddingHorizontal: espaco.md,
    paddingVertical: espaco.sm,
  },
  linhaRotulo: { flex: 1, fontSize: fonte.normal, color: cores.texto },
  linhaValor: { fontSize: fonte.normal, fontWeight: '700', color: cores.texto, fontVariant: ['tabular-nums'] },
  excluir: { marginTop: espaco.xl },
});
