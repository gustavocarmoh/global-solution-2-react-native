# Global Solution

Aplicativo mobile desenvolvido com Expo Router + React Native para apoiar colaboradores em rotinas de trabalho hibrido. O app consome uma API Node/Express (porta padrao 4000) integrada a Oracle/PLSQL para fornecer autenticacao, perfil, agendamentos de salas, chats (assistente e suporte) e rotinas operacionais.

## Sumario

- [Global Solution](#global-solution)
  - [Sumario](#sumario)
  - [Stack e arquitetura](#stack-e-arquitetura)
  - [Funcionalidades principais](#funcionalidades-principais)
  - [Estrutura de pastas](#estrutura-de-pastas)
  - [Configuracao e variaveis de ambiente](#configuracao-e-variaveis-de-ambiente)
    - [Pre-requisitos](#pre-requisitos)
  - [Scripts disponiveis](#scripts-disponiveis)
  - [Fluxo de dados e APIs](#fluxo-de-dados-e-apis)
    - [Tratamento de erros](#tratamento-de-erros)
  - [Guia de desenvolvimento](#guia-de-desenvolvimento)
  - [Testes e qualidade](#testes-e-qualidade)

## Stack e arquitetura

- **Frontend**: Expo Router (React Native 0.81), TypeScript estrito, React Query para cache, AsyncStorage para JWT e axios como HTTP client centralizado.
- **Backend esperado**: Express rodando em `http://<host>:4000` com integracao Oracle descrita em `docs/`. O app utiliza os endpoints listados em [Fluxo de dados](#fluxo-de-dados-e-apis).
- **Organizacao**:
  - `services/api-client.ts` cria a instancia axios, injeta token e traduz erros.
  - `services/auth|profile|bookings|chat|automation.ts` encapsulam cada dominio.
  - `hooks/use-user-profile.ts` usa React Query para manter o perfil em cache.
  - `services/app-data.ts` reexporta helpers usados diretamente nas telas.

## Funcionalidades principais

- **Autenticacao (login/cadastro)**: `/auth/login` e `/auth/register` retornam `token` + `client`. O token e salvo no AsyncStorage.
- **Home / Cronograma**: `app/index.tsx` busca agendamentos (`GET /bookings`), permite abrir detalhes e criar reservas via modal (POST `/bookings`). O modal coleta sala, dia, horario e descricao opcional.
- **Detalhe do dia**: `app/day-details.tsx` lista eventos de um dia especifico e permite cancelar uma reserva (PATCH `/bookings/:id/cancel`) com confirmacao.
- **Perfil corporativo**: `app/profile.tsx` consume `GET /profile/me`, disponibiliza formulario (nome, cargo, idade, manager, avatar e disponibilidade) e salva via `PUT /profile/me`.
- **Chats**:
  - `app/chat-ai.tsx` usa `GET /chat/ai` para prefetchar a conversa e `POST /chat/ai` para cada nova mensagem.
  - `app/chat-support.tsx` faz o mesmo para o canal de suporte humano (`/chat/support`).
- **Automacao**: `services/automation.ts` expone `releaseExpiredBookings()` para acionar `/automation/release-expired` (libera reservas vencidas).

## Estrutura de pastas

```
.
├── app/                 # Telas Expo Router (login, register, home, day-details, chats, profile)
├── components/ui/       # Componentes compartilhados (Menus, LoadingOverlay, etc.)
├── constants/           # Paleta (COLORS) e tipos de cronograma
├── hooks/               # Hooks customizados (use-user-profile)
├── services/            # HTTP client e dominios da API
├── docs/                # MER e scripts PL/SQL de apoio
├── scripts/             # Utilitarios (ex.: reset do projeto)
├── package.json         # Scripts Expo
└── README.md            # Este documento
```

## Configuracao e variaveis de ambiente

1. Crie um arquivo `.env`:

   ```bash
   cp .env.example .env
   ```

2. Ajuste as variaveis:
   - `EXPO_PUBLIC_API_URL` (ou `API_URL`): base da API (ex.: `http://192.168.0.10:4000`). Use IP acessivel pelo dispositivo.
3. Caso rode o backend lado a lado, consulte `docs/plsql-routines.sql` e `docs/database-design.md` para provisionar Oracle e packages `app_ops_pkg`.
4. Garanta que o host configurado esteja acessivel para o simulador/emulador.

### Pre-requisitos

- Node.js >= 18
- Yarn 1.22+ (ou npm)
- Expo CLI (instalado automaticamente via `npx expo start`)
- Backend disponivel na URL configurada (para dev local use `yarn start` na API)

## Scripts disponiveis

| Script                | Descricao                                                  |
|-----------------------|------------------------------------------------------------|
| `yarn start`          | Inicia Metro bundler (Expo)                                |
| `yarn android`        | Abre o app em um dispositivo/emulador Android              |
| `yarn ios`            | Abre o app em simulador iOS (macOS)                        |
| `yarn web`            | Executa Expo Web                                           |
| `yarn lint`           | Roda ESLint com preset Expo                                |
| `yarn tsc --noEmit`   | Checagem de tipos TypeScript                               |
| `yarn reset-project`  | Executa `scripts/reset-project.js`                         |

## Fluxo de dados e APIs

Todos os requests passam por `apiClient` (axios) com timeout de 10s. O interceptor adiciona `Authorization: Bearer <token>` quando o JWT existe.

| Dominio        | Endpoints (metodo)                                                                 | Onde e usado                                                  |
|----------------|------------------------------------------------------------------------------------|---------------------------------------------------------------|
| Autenticacao   | `POST /auth/register`, `POST /auth/login`                                          | Telas `register.tsx` e `login.tsx`. Salva token + perfil base |
| Perfil         | `GET /profile/me`, `PUT /profile/me`                                               | Hook `use-user-profile` e tela `profile.tsx`                  |
| Agendamentos   | `GET /bookings`, `POST /bookings`, `PATCH /bookings/:id`, `PATCH /bookings/:id/cancel` | Home (carrega/cria), Day details (cancela)                     |
| Chats          | `GET /chat/ai`, `POST /chat/ai`, `GET /chat/support`, `POST /chat/support`         | `chat-ai.tsx` e `chat-support.tsx`                            |
| Automacao      | `POST /automation/release-expired`                                                 | `services/automation.ts` (opcional nas telas)                |

### Tratamento de erros

- `getApiErrorMessage` converte `AxiosError` em mensagens amigaveis (portugues).
- Telas exibem `Alert` em falhas criticas (ex.: cancelar agendamento) e botoes assumem estado de carregamento (`bookingLoading`, `sending` nos chats).
- React Query marca `error` e `loading` para o perfil, permitindo `refreshProfile` sem remontar a arvore.

## Guia de desenvolvimento

1. Instale dependencias e inicie o app:

 ```bash
   yarn install
   yarn start
```

2. Use `a` (Android) ou `i` (iOS) no terminal do Expo para abrir o simulador.
3. Configure `EXPO_PUBLIC_API_URL` apontando para o backend desejado (localhost ou nuvem).
4. Novas chamadas HTTP devem ser criadas em `services/` e reexportadas em `services/app-data.ts` quando precisarem ser acessadas por telas.
5. Utilize os componentes em `components/ui/` e `constants/colors.ts` para manter consistencia visual.
6. Ao incluir novas funcoes que dependem do token, use `apiClient` para herdar os interceptores existentes.

## Testes e qualidade

- **Type checking**: `yarn tsc --noEmit` (executado no pipeline e recomendado antes de commits).
- **Lint**: `yarn lint` garante alinhamento com o preset Expo/ESLint.
- **Testes manuais sugeridos**:
  1. Login/cadastro com um usuario valido.
  2. Criar agendamento pela home, verificar na lista e abrir detalhes do dia.
  3. Cancelar um agendamento a partir de `day-details` e validar atualizacao da UI.
  4. Editar todos os campos do perfil e confirmar persistencia.
  5. Enviar mensagens nos dois chats (AI e suporte) e observar estados de carregamento/erro.
