import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { useMemo, useState, type ComponentProps } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Botao } from '@/components/Botao';
import { Cartao } from '@/components/Cartao';
import { cores, espaco, fonte, raio, sombra } from '@/constants/tema';
import { useAuth } from '@/contexts/AuthContext';
import { useContagens } from '@/contexts/ContagensContext';
import { avisar, confirmar } from '@/utils/confirmar';
import { formatarData, formatarNumero } from '@/utils/formatacao';
import { totalDeVeiculos } from '@/utils/intervalos';

export default function TelaPerfil() {
  const { usuario, sair } = useAuth();
  const { contagens } = useContagens();
  const [saindo, setSaindo] = useState(false);

  const estatisticas = useMemo(
    () => ({
      contagens: contagens.length,
      veiculos: contagens.reduce((soma, c) => soma + totalDeVeiculos(c), 0),
      comGps: contagens.filter((c) => c.coordenadas != null).length,
    }),
    [contagens],
  );

  async function aoSair() {
    const confirmado = await confirmar({
      titulo: 'Sair da conta?',
      mensagem: 'Suas contagens continuam salvas neste aparelho.',
      textoConfirmar: 'Sair',
      destrutivo: true,
    });
    if (!confirmado) return;
    setSaindo(true);
    try {
      await sair(); // o Stack.Protected leva de volta ao login
    } catch {
      setSaindo(false);
      avisar('Não foi possível sair', 'Tente novamente.');
    }
  }

  if (!usuario) return null;
  const iniciais = usuario.nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');

  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      <Cartao estilo={styles.perfil}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>{iniciais}</Text>
        </View>
        <Text style={styles.nome}>{usuario.nome}</Text>
        <Text style={styles.email}>{usuario.email}</Text>
        <Text style={styles.desde}>Conta criada em {formatarData(usuario.criadoEm)}</Text>
      </Cartao>

      <View style={styles.estatisticas}>
        <Estatistica
          icone="stats-chart"
          valor={estatisticas.contagens}
          rotulo={estatisticas.contagens === 1 ? 'contagem' : 'contagens'}
        />
        <Estatistica
          icone="car-outline"
          valor={estatisticas.veiculos}
          rotulo={estatisticas.veiculos === 1 ? 'veículo' : 'veículos'}
        />
        <Estatistica icone="location" valor={estatisticas.comGps} rotulo="com GPS" />
      </View>

      <Cartao>
        <Text style={styles.secao}>Sobre o ContaFluxo</Text>
        <Text style={styles.texto}>
          Substitui a prancheta e o contador manual nas pesquisas de contagem classificada de veículos. Os dados
          ficam no aparelho, funcionam sem internet e podem ser exportados em CSV para Excel, pandas ou QGIS.
        </Text>
        <Text style={styles.versao}>Versão {Constants.expoConfig?.version ?? '1.0.0'}</Text>
      </Cartao>

      <Botao variante="perigo" icone="log-out-outline" titulo="Sair da conta" onPress={aoSair} carregando={saindo} />
    </ScrollView>
  );
}

function Estatistica({
  icone,
  valor,
  rotulo,
}: {
  icone: ComponentProps<typeof Ionicons>['name'];
  valor: number;
  rotulo: string;
}) {
  return (
    <View style={styles.estatistica}>
      <Ionicons name={icone} size={20} color={cores.primariaClara} />
      <Text style={styles.estatisticaValor}>{formatarNumero(valor)}</Text>
      <Text style={styles.estatisticaRotulo}>{rotulo}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  conteudo: { padding: espaco.lg, gap: espaco.lg, paddingBottom: espaco.xxl },
  perfil: { alignItems: 'center', gap: espaco.xs },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: espaco.sm,
  },
  avatarTexto: { color: cores.destaque, fontSize: 28, fontWeight: '800' },
  nome: { fontSize: fonte.grande, fontWeight: '800', color: cores.texto, textAlign: 'center' },
  email: { fontSize: fonte.normal, color: cores.textoSecundario },
  desde: { fontSize: fonte.pequena, color: cores.textoSecundario, marginTop: espaco.xs },
  estatisticas: { flexDirection: 'row', gap: espaco.md },
  estatistica: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: cores.superficie,
    borderRadius: raio.lg,
    paddingVertical: espaco.md,
    gap: 2,
    ...sombra,
  },
  estatisticaValor: { fontSize: fonte.grande, fontWeight: '800', color: cores.texto },
  estatisticaRotulo: { fontSize: fonte.pequena, color: cores.textoSecundario },
  secao: { fontSize: fonte.media, fontWeight: '700', color: cores.texto },
  texto: { fontSize: fonte.normal, color: cores.textoSecundario, lineHeight: 22 },
  versao: { fontSize: fonte.pequena, color: cores.desabilitado },
});
