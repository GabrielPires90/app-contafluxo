# ContaFluxo — contagem classificada de veículos

Aplicativo mobile em **React Native + Expo** para pesquisas de campo em engenharia de transportes. O pesquisador fica no ponto de pesquisa e registra cada veículo que passa com um toque, separado por categoria (carro, moto, ônibus, caminhão, van/utilitário e bicicleta). O app agrupa os registros em **intervalos de 15 minutos**, calcula a **hora-pico** e o **fator hora-pico (FHP)** e exporta tudo em **CSV com as coordenadas do ponto**, pronto para Excel, pandas ou QGIS.

## O problema

Nas pesquisas de campo, a contagem do fluxo de veículos ainda é feita com prancheta e contador manual: a cada 15 minutos o pesquisador anota quanto passou de cada tipo de veículo e, depois, digita tudo em uma planilha. Isso gera erros de anotação, intervalos perdidos e retrabalho. No ContaFluxo, cada toque já é salvo com o horário e cai no intervalo certo. O celular vibra a cada registro, então o pesquisador não precisa olhar para a tela, e os dados saem prontos para análise.

## Funcionalidades

- **Login** com validação dos campos e aviso de credenciais inválidas, **cadastro** de novos pesquisadores, **sessão mantida** ao fechar e reabrir o app e **logout**.
- **CRUD de contagens**: criar, listar, ver detalhes, editar e excluir um ponto de contagem (local, sentido do tráfego, observações e coordenadas de GPS).
- **Tela de contagem** com botões grandes, **vibração** a cada toque, botão de desfazer, cronômetro e tela sempre ligada.
- **Resumo** com total e composição por categoria, hora-pico, FHP e tabela por intervalo de 15 minutos.
- **Exportação em CSV**, com uma linha por intervalo, latitude e longitude.
- **Funciona sem internet**: os dados ficam salvos no aparelho.

## Capturas de tela

<!-- Substitua pelos prints tirados no seu celular, salvos em docs/prints/ com estes nomes. -->

| Login | Lista de contagens | Nova contagem (GPS) |
|:---:|:---:|:---:|
| <img src="docs/prints/01-login.PNG" width="220"> | <img src="docs/prints/02-lista 2.PNG" width="220"> | <img src="docs/prints/03-nova-contagem.PNG" width="220"> |
| **Tela de contagem** | **Detalhes e hora-pico** | **Perfil** |
| <img src="docs/prints/04-contagem.PNG" width="220"> | <img src="docs/prints/05-detalhes.PNG" width="220"> | <img src="docs/prints/06-perfil.PNG" width="220"> |

## Tecnologias e bibliotecas

| Tecnologia | Para que serve no app |
|---|---|
| Expo SDK 58, React Native 0.88, React 19 e TypeScript | Base do projeto |
| Expo Router | Navegação por arquivos: Stack (login, detalhes, contagem) + Tabs (Contagens, Nova, Perfil) e rotas protegidas com `Stack.Protected` |
| Context API | Estado global da sessão (`AuthContext`) e das contagens (`ContagensContext`) |
| `@react-native-async-storage/async-storage` | Persistência local de usuários e contagens |
| `expo-secure-store` | Sessão do usuário guardada no Keychain (iOS) / Keystore (Android) |
| `expo-crypto` | Hash SHA-256 das senhas (com sal) e geração de IDs |
| `expo-location` | Coordenadas GPS do ponto de contagem **(recurso nativo)** |
| `expo-haptics` | Vibração a cada veículo registrado **(recurso nativo)** |
| `expo-keep-awake` | Mantém a tela ligada durante a contagem |
| `expo-file-system` + `expo-sharing` | Gera o arquivo CSV e abre o menu de compartilhamento |
| `react-native-safe-area-context` | Respeita notch, barra de status e barra de navegação |
| `@expo/vector-icons` | Ícones |

## Arquitetura

```
src/
├── app/                        # Telas (rotas do Expo Router)
│   ├── _layout.tsx             # Providers, splash e proteção de rotas (Stack.Protected)
│   ├── login.tsx               # Login (público)
│   ├── cadastro.tsx            # Cadastro (público)
│   └── (app)/                  # Área logada
│       ├── _layout.tsx         # ContagensProvider + Stack
│       ├── (tabs)/             # Abas principais
│       │   ├── _layout.tsx
│       │   ├── index.tsx       # Lista de contagens (FlatList)
│       │   ├── nova.tsx        # Criar contagem
│       │   └── perfil.tsx      # Perfil, estatísticas e logout
│       └── contagem/[id]/
│           ├── index.tsx       # Detalhes, hora-pico e intervalos (SectionList)
│           ├── contar.tsx      # Tela de contagem (vibração + tela ligada)
│           └── editar.tsx      # Editar contagem
├── components/                 # Componentes reutilizáveis (Botao, CampoTexto, FormularioContagem...)
├── contexts/                   # AuthContext e ContagensContext (estado global)
├── hooks/                      # useLocalizacao, useRelogio, useManterTelaLigada
├── services/                   # Armazenamento, autenticação, contagens, GPS, CSV, vibração
├── constants/                  # Tema (cores, espaçamentos) e categorias de veículos
├── types/                      # Tipos TypeScript (Contagem, Usuario...)
└── utils/                      # Intervalos de 15 min, hora-pico, validação e formatação
```

As telas não acessam o armazenamento diretamente: elas usam os contextos, que chamam os serviços. Os cálculos (intervalos, hora-pico, FHP) ficam em funções puras em `src/utils`.

### Onde está cada requisito do trabalho

| Requisito | Implementação |
|---|---|
| Login com validação e feedback | `src/app/login.tsx`, `src/utils/validacao.ts`, `src/components/AvisoErro.tsx` |
| Cadastro de usuário | `src/app/cadastro.tsx`, `src/services/authService.ts` |
| Persistência de sessão | `expo-secure-store` em `src/services/authService.ts` (`restaurarSessao`) |
| Proteção de rotas e logout | `Stack.Protected` em `src/app/_layout.tsx`; botão "Sair da conta" no Perfil |
| Dois padrões de navegação | Stack (`src/app/(app)/_layout.tsx`) + Tabs (`src/app/(app)/(tabs)/_layout.tsx`) |
| Mínimo de 4 telas | 8 telas: login, cadastro, lista, nova, perfil, detalhes, contagem e edição |
| Estado global da sessão | `src/contexts/AuthContext.tsx` (Context API) |
| CRUD completo | `src/contexts/ContagensContext.tsx` + `src/services/contagemService.ts` (AsyncStorage) |
| Carregamento e erros assíncronos | `ActivityIndicator` (lista, GPS, botões), telas de erro com "Tentar novamente", erros de GPS e de gravação |
| Recurso nativo | `expo-location` (GPS) e `expo-haptics` (vibração), além de `expo-keep-awake` |
| FlatList / SectionList | Lista de contagens (FlatList) e intervalos de 15 min nos detalhes (SectionList) |
| SafeAreaView, KeyboardAvoidingView e Flexbox | Login, cadastro e formulário de contagem; grade de botões em Flexbox |

## Decisões técnicas

- **Nenhum toque se perde.** A tela é atualizada na hora e a gravação no AsyncStorage entra numa fila (uma gravação por vez, em ordem), mesmo quando o pesquisador conta muito rápido.
- **Intervalos de 15 minutos.** Cada toque soma no intervalo do horário em que aconteceu. Intervalos sem veículos no meio da contagem entram com zero, para a hora-pico ser calculada corretamente.
- **Hora-pico e FHP.** A hora-pico é a janela de 4 intervalos consecutivos com maior volume. O FHP é o volume dessa hora dividido por 4 vezes o maior volume de 15 minutos dentro dela.
- **Segurança.** As senhas nunca são salvas, só o hash SHA-256 com sal. A sessão fica no SecureStore, e o login mostra a mesma mensagem para e-mail inexistente e senha errada.
- **Offline-first e sem servidor.** Em campo, o sinal costuma ser ruim, e sem backend a manutenção fica perto de zero. Para sincronizar entre aparelhos, dá para ligar um backend (ex.: Supabase) depois, sem mudar as telas.

## Como rodar

**Pré-requisitos:** Node.js 22.13 ou mais recente e o app **Expo Go** no celular ([expo.dev/go](https://expo.dev/go)).

```bash
git clone <url-deste-repositorio>
cd contafluxo
npm install
npx expo start
```

Depois, escaneie o QR code que aparece no terminal: com o próprio Expo Go no Android ou com a câmera no iPhone. O celular e o computador precisam estar na mesma rede Wi-Fi. Se a rede bloquear a conexão (comum em Wi-Fi de faculdade), use:

```bash
npx expo start --tunnel
```

**Se aparecer "Project is incompatible with this version of Expo Go":** o projeto usa o SDK 58. Se o Expo Go do seu celular for do SDK 57, rode o comando abaixo e inicie de novo:

```bash
npx expo install expo@^57.0.0 && npx expo install --fix
```

## Credenciais de teste

| E-mail | Senha |
|---|---|
| `pesquisador@teste.com` | `123456` |

Esse usuário é criado automaticamente na primeira vez que o app abre, junto com uma contagem de exemplo de 2 horas (dados fictícios) que mostra a hora-pico e o FHP. Novos usuários podem ser criados em **Criar conta**.

## Formato do CSV exportado

Uma linha por intervalo de 15 minutos, com vírgula como separador, ponto como decimal e codificação UTF-8:

```
id_contagem,local,sentido,pesquisador,latitude,longitude,precisao_m,intervalo_inicio,intervalo_fim,carro,moto,onibus,caminhao,van,bicicleta,total
```

No QGIS, abra como camada de texto delimitado usando `longitude` (X) e `latitude` (Y), com o sistema de referência EPSG:4326.

## Autor

Gabriel de Oliveira Pires: Engenharia da Computação, IFRJ.
