=========================
GLOBAL SOLUTION - RESUMO
=========================

1. VISÃO GERAL
---------------
Aplicativo mobile (Expo/React Native) que oferece autenticação corporativa, gestão de perfil, agendamento/cancelamento de salas e chats com assistente virtual ou suporte. O consumo de dados ocorre via API Node/Express integrada a Oracle/PLSQL. O código está organizado em módulos de serviços e telas Expo Router.

2. FUNÇÕES, MÉTODOS E CLASSES RELEVANTES
----------------------------------------
SERVICES/API-CLIENT.TS
- apiClient: instância axios com timeout 10s e cabeçalhos JSON; intercepta cada request para anexar token JWT recuperado do AsyncStorage. Garante consistência de headers em toda a aplicação.
- saveToken / clearToken / getToken: abstraem persistência do JWT, facilitando logon/logoff seguro.
- getApiErrorMessage(error, fallback): converte AxiosError em mensagens amigáveis; reduz repetição na UI.

SERVICES/AUTH.TS
- registerUser(payload): chama POST `/auth/register`, persiste token e retorna o cliente. Usado pela tela de cadastro.
- loginUser(payload): executa POST `/auth/login` e salva o token para toda a sessão.
- logoutUser(): apenas remove o token armazenado.

SERVICES/PROFILE.TS
- getUserProfile(): GET `/profile/me`, normaliza campos (avatar padrão, disponibilidade por dia) para consumo pela UI.
- updateUserProfile(payload): PUT `/profile/me`, converte disponibilidade local para formato `{ weekday: ["HH:MM-HH:MM"] }`.
- Types `AvailabilityMap` e `UserProfile`: garantem que telas e hooks utilizem um contrato claro.

SERVICES/BOOKINGS.TS
- getSchedule(force?): obtém e transforma `/bookings` em `DaySchedule[]`, com cache local para evitar requisições repetidas.
- createBooking(payload): POST `/bookings` e invalida o cache após sucesso.
- updateBooking / cancelBooking: tratam edições e cancelamentos, sempre limpando o cache para refletir mudanças.
- bookingToEvent e mapBookingsToSchedule: funções internas que formatam datas e agrupam reservas por dia para a home.

SERVICES/CHAT.TS
- sendAIMessage / sendSupportMessage: POST nos canais respectivos, retornando mensagens já normalizadas.
- getChatPreset(type, message?): busca inicial de histórico e fallback para mensagens padrão.

HOOKS/USE-USER-PROFILE.TS
- Hook que combina React Query com `getUserProfile`. Retorna `profile`, `loading`, `error` e `refreshProfile()`, facilitando reuso em Home, Perfil e Chat.

APP/INDEX.TSX (HomeScheduleScreen)
- Hooks de estado para agenda, modal de agendamento e feedbacks de erro.
- handleConfirmBooking(): chama `createBooking`, exibe alerta e recarrega cronograma; inclui sanitização do horário e validações de preenchimento.
- fetchSchedule(): responsável por refrescar o estado com `getSchedule`, reutilizado quando ocorre erro.
- Renderiza cartões diários, modal para criação de reservas e BottomMenu para navegar aos chats.

APP/DAY-DETAILS.TSX
- handleCancelEvent(): abre `Alert` e executa `cancelBooking`, atualizando o cronograma com `getSchedule(true)`.
- Mostra lista de eventos com botão “X” e feedback de loading por evento cancelado.

APP/LOGIN.TSX e APP/REGISTER.TSX
- Validação básica dos campos e uso de `loginUser` / `registerUser`. Atualizam rota via Expo Router após sucesso.

APP/PROFILE.TSX
- loadProfile(): utiliza `getUserProfile` e popula campos editáveis.
- handleSave(): chama `updateUserProfile` com todos os campos validados; mostra Alert com resultado.

APP/CHAT-AI.TSX e APP/CHAT-SUPPORT.TSX
- loadPreset(): carrega histórico inicial com `getChatPreset`.
- handleSendMessage(): usa `sendAIMessage` ou `sendSupportMessage` e injeta a resposta na UI por meio de `ChatTemplate`.

APP/CHAT-TEMPLATE.TSX
- Componente genérico de chat. Mantém histórico em memória, usa `onSendMessage` para disparar chamadas remotas e apresenta `ActivityIndicator` no botão de envio.

3. TECNOLOGIAS E JUSTIFICATIVAS
-------------------------------
- **Expo Router + React Native**: acelera prototipagem móvel, oferece navegação declarativa e suporte multiplataforma (iOS/Android/Web) com um único código.
- **TypeScript**: tipos estritos evitam erros em tempo de execução e documentam contratos entre serviços e telas.
- **React Query**: fornece cache e controle de estados assíncronos (loading, error), reduzindo boilerplate em hooks como `use-user-profile`.
- **Axios**: simplifica chamadas HTTP e manipulação de interceptores (token), garantindo consistência nas requisições.
- **AsyncStorage**: armazenamento persistente e seguro do JWT no dispositivo, requisito para manter sessões.
- **Alert (React Native)**: usado para confirmações críticas (cancelar agendamento) e falhas de rede, garantindo comunicação clara ao usuário.
- **PL/SQL + Oracle (backend)**: mantém rotinas operacionais (logs, liberação de reservas, sumarização diária) próximas aos dados, reduzindo latência e assegurando integridade.

4. INSTRUÇÕES DE EXECUÇÃO
-------------------------
1. Instale dependências:
   ```
   yarn install
   ```
2. Configure `.env` com `EXPO_PUBLIC_API_URL` apontando para `http://<host>:4000`.
3. Inicie o backend Express com acesso Oracle (fora deste repositório) ou utilize um mock compatível.
4. Execute o aplicativo:
   ```
   yarn start
   ```
   Em seguida pressione `a` (Android) ou `i` (iOS) para abrir o simulador.
5. Scripts adicionais:
   - `yarn lint` – linting
   - `yarn tsc --noEmit` – verificação de tipos
   - `yarn reset-project` – limpeza do ambiente Expo

5. BENEFÍCIOS DAS TECNOLOGIAS
-----------------------------
- **Modularização em services**: alteração em endpoints ou autenticação acontece em um único lugar (ex.: troca de baseURL, novos headers).
- **React Query**: reduz latência percebida pelo usuário ao reutilizar dados e oferece re-validação automática após mutações.
- **Expo**: evita configuração manual de n-bundlers, permitindo foco na regra de negócio e UI; facilita testes em dispositivos reais via Expo Go.
- **PL/SQL no backend**: garante consistência de métricas e automatiza rotinas críticas sem depender do app móvel, otimizando operações.
- **Arquitetura baseada em hooks**: promove reuso (`use-user-profile`) e separa responsabilidades entre lógica e UI.

Esse README.TXT complementa o README.md, oferecendo uma visão orientada a funções/métodos e às decisões técnicas do projeto.
