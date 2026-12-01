# Family Vault Web

Painel web (SPA) do sistema **Family Vault**, para gerenciar transações financeiras, usuários e categorias, com um dashboard de resumo financeiro. Interface 100% em PT-BR, acesso restrito a usuários com papel de Administrador.

Faz parte de um sistema de três repositórios: [API](https://github.com/Filipe-Saulo/Family-Vault-Api) (.NET 8, dona dos dados e das regras), este painel web e o [app mobile](https://github.com/Filipe-Saulo/family-vault-app) (Expo).

**No ar:** [familyvault.filipesaulo.com.br](https://familyvault.filipesaulo.com.br) — conta demo pública, somente leitura: `demo@familyvault.filipesaulo.com.br` / `Demo@Vault2026` (também na tela de login). Roda num servidor gratuito que desliga sem uso, então o primeiro acesso pode levar alguns segundos.

```mermaid
flowchart LR
    App["App (Expo)"] -->|"/app/*"| API["API (.NET 8)"]
    Web["Web (React)"] -->|"/web/*"| API
    API --> DB[("SQL Server")]
```

## ✨ Destaques técnicos

- **Refresh de token com lock entre abas** (`navigator.locks`): só um refresh por vez, mesmo com várias abas abertas
- **Sessão que sobrevive ao F5**: estado de autenticação lido de forma síncrona na primeira renderização
- **Proxy de dev do Vite** para que o cookie de refresh (`HttpOnly`, `SameSite=Lax`) seja first-party
- **CRUD com hook comum** (`useCrudMutations`): toasts e invalidação de cache em um só lugar
- Formulários tipados com react-hook-form + zod
- **Vitest com 113 testes**

---

## 🛠 Tecnologias

- **Base:** React 19, TypeScript, Vite
- **Roteamento:** React Router DOM
- **Data fetching:** Axios + TanStack React Query (cache, revalidação, mutations)
- **Formulários:** react-hook-form + zod + @hookform/resolvers
- **UI:** Tailwind CSS 4, shadcn/ui (Radix UI + class-variance-authority), lucide-react, next-themes (dark mode)
- **Notificações:** sonner
- **Autenticação:** JWT (Bearer token) via Axios, jwt-decode para leitura de claims no client
- **Qualidade:** ESLint (flat config) + Prettier + Vitest/Testing Library

## ⚡ Comandos

```bash
npm run dev        # servidor de desenvolvimento (Vite)
npm run build      # type-check (tsc -b) + build de produção (vite build)
npm run lint       # ESLint
npm run preview    # preview do build de produção
npm test           # Vitest (jsdom + Testing Library), execução única
npm run test:watch # Vitest em modo watch
```

## 📁 Estrutura do projeto

```
src/
├─ Pages/            # Uma página por rota; dona do estado de filtro/paginação e das chamadas React Query
├─ components/
│  ├─ <Feature>/      # <Feature>Form.tsx + <Feature>List.tsx por recurso (Transactions, Users, Category)
│  └─ ui/             # Primitivos shadcn/ui; ui/common/ para peças compartilhadas (PageHeader, EmptyState, etc.)
├─ services/          # Chamadas à API, uma subpasta por recurso
├─ schemas/           # Schemas zod usados com react-hook-form
├─ types/             # Interfaces TypeScript (IBaseResponse<T>, IPagedResult<T>, etc.)
├─ contexts/          # AuthContext (estado de autenticação) e AuthRedirector
├─ routes/            # ProtectedRoute
├─ lib/               # Utilitários (cn(), extração de erro de API, cliente do React Query)
├─ api.ts             # Instância Axios com interceptors de JWT (attach + refresh automático em 403)
├─ App.tsx            # Rotas da aplicação
└─ main.tsx           # Entry point (providers: ThemeProvider, QueryClientProvider, BrowserRouter)
```

Todo recurso CRUD (Transações, Usuários, Categorias) segue o mesmo padrão: a Page mantém estado local (`showForm`, filtros, paginação), usa `useQuery` para listar e `useMutation` para criar/editar/excluir, e renderiza `PageHeader` + `FilterPanel` + `<Feature>List` + `<Feature>Form`. O Dashboard é a exceção: só leitura, um único `useQuery` de resumo por período.

## 🔐 Autenticação e permissões

Login via JWT; o token carrega claims de papel (`Administrator`) e permissões granulares (ex: `ManageTransactions`, `ManageCategories`). O front decodifica essas claims uma única vez no `AuthContext` e usa isso para: (a) bloquear rotas administrativas via `ProtectedRoute`, e (b) esconder ações de editar/excluir que o usuário não tem permissão pra executar — puramente por UX, a validação real acontece no backend.

## ▶️ Como rodar

1. Suba a API em `https://localhost:7072`.
2. `npm install`
3. `npm run dev`

Em dev o painel chama a API pela própria origem: o Vite faz proxy de `/api` para `VITE_API_PROXY_TARGET` (padrão `https://localhost:7072`, certificado autoassinado aceito). Isso é necessário porque o cookie de refresh é `HttpOnly`, `Secure`, `SameSite=Lax` e `Path=/api` (só first-party).

Em produção não existe o proxy do Vite: o servidor que entrega o build precisa expor a API em `/api` na mesma origem do painel (proxy reverso), senão o `VITE_API_URL=/api` aponta para lugar nenhum e o cookie de refresh, sendo `SameSite=Lax`, não é enviado.

## 🐳 Container (produção)

O [`Dockerfile`](Dockerfile) faz o build do Vite (`VITE_API_URL=/api`, `VITE_BASE_PATH_NAME=/`; o `.env` de dev fica fora da imagem) e serve o resultado num nginx sem root, na porta 8080. A config ([`nginx/default.conf.template`](nginx/default.conf.template)) faz o papel do proxy do Vite:

- `/api/*` vai para `API_UPSTREAM` (variável de ambiente obrigatória; sem ela o container não sobe), com o caminho intacto, o `Host`/SNI da API (o ingress do Container Apps roteia por eles) e o `X-Forwarded-For`/`-Proto` do ingress do painel repassados sem acréscimo: a API confia em 2 saltos (`ForwardedHeaders__ForwardLimit=2`). Com esse valor, a API não pode ser alcançável direto da internet (ingress interno), senão um `X-Forwarded-For` forjado escolhe o IP que o limite por IP enxerga. `API_UPSTREAM` é só esquema e host, sem barra no fim (o container recusa subir com barra ou caminho). Timeouts longos porque a API escala a zero, e corpo de até 12 MB para o upload de contas.
- Rotas desconhecidas caem no `index.html` (SPA), servido com `Cache-Control: no-cache`; `/assets/*` (nome com hash) com cache de um ano, `immutable`.
- `/healthz` responde 200 sem tocar na API, para a sonda do container.

```bash
docker build -t family-vault-web .
docker run --rm -p 8080:8080 -e API_UPSTREAM=https://<host da API> family-vault-web
```

O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) roda lint, testes e build a cada push/PR, monta a imagem e testa o container (fallback, cache e repasse de `/api` contra uma API falsa); no push para a `main` publica `ghcr.io/<dono>/family-vault-web` no GitHub Container Registry. O deploy na Azure (OIDC) está desenhado e comentado até os recursos existirem.

## 💻 Requisitos

- Node.js >= 20 (a imagem e o CI usam 22)
- Uma instância da API do Family Vault rodando (alvo do proxy em `VITE_API_PROXY_TARGET` no `.env`)

## ⚙️ Variáveis de ambiente

O `.env` versionado já traz os valores de dev (`.env.example` é igual); sobrescreva em `.env.local`. Conteúdo:

```
VITE_API_URL=/api
VITE_API_PROXY_TARGET=https://localhost:7072
VITE_BASE_PATH_NAME=/
```
