# DevTrack

Sistema full stack de gerenciamento de projetos e tarefas para desenvolvedores. Cada usuário cria seus projetos, organiza tarefas com prioridade e prazo, filtra e pesquisa o que precisa ser feito e acompanha tudo em um dashboard.

> Projeto de portfólio feito com **Java 21 + Spring Boot**, **React** e **PostgreSQL**.

## Screenshots

> Adicione as imagens em `docs/screenshots/` (veja o README da pasta). Os links abaixo já apontam para os nomes esperados.

| Login | Dashboard |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Projetos | Detalhe do projeto |
| --- | --- |
| ![Projetos](docs/screenshots/projects.png) | ![Detalhe do projeto](docs/screenshots/project-detail.png) |

| Tarefas com filtros | Swagger |
| --- | --- |
| ![Tarefas](docs/screenshots/tasks.png) | ![Swagger](docs/screenshots/swagger.png) |

## Funcionalidades

- Cadastro e login com **JWT** (senhas com BCrypt)
- CRUD de **projetos** (com busca por nome e paginação) e **página de detalhes** com as tarefas e o progresso do projeto
- CRUD de **tarefas** vinculadas a projetos: título, descrição, prioridade (`BAIXA`, `MEDIA`, `ALTA`), prazo e status (`PENDENTE`, `EM_ANDAMENTO`, `CONCLUIDA`)
- **Filtros combináveis** por projeto, status, prioridade e prazo (atrasadas, hoje, próximos 7 dias)
- **Pesquisa** de tarefas pelo título, com ordenação e paginação
- **Dashboard** com totais, tarefas por status/prioridade, atrasadas, vencendo em 7 dias, taxa de conclusão, progresso por projeto e próximos prazos
- **Interface interativa** com tema escuro/claro, quadro kanban com arrastar e soltar, agenda semanal clicável, gráfico de rosca com hover e avisos (toasts)
- **Isolamento por usuário**: cada pessoa só enxerga e altera os próprios dados. Recursos de outro usuário respondem `404`, sem revelar que existem

## Stack

| Camada | Tecnologias |
| --- | --- |
| Backend | Java 21, Spring Boot 3.5, Spring Web, Spring Data JPA, Spring Security, Bean Validation, Flyway, jjwt, springdoc-openapi |
| Frontend | React 18, Vite, JavaScript, CSS, React Router, Axios |
| Banco | PostgreSQL 16 |
| Infra | Docker, Docker Compose, Nginx, GitHub Actions |

## Identidade visual

A interface usa uma paleta inspirada no EVA-01 (violeta, verde ácido e laranja), com tema **escuro** e **claro** (alternável no topo, a escolha fica salva no navegador). Tipografia: *Shippori Mincho* nos títulos, *DM Sans* no texto e *JetBrains Mono* nos rótulos.

| Elemento | Cor |
| --- | --- |
| Corpo / fundos | Violeta `#5b2d91` e noite `#120a22` |
| Destaque / concluído | Verde ácido `#a6ff1f` |
| Andamento / alerta | Laranja `#ff7417` |
| Prioridade alta / erro | Vermelho `#ff4040` |

Interações: troca de status arrastando cartões no quadro (com atualização otimista e reversão em caso de erro), agenda de 7 dias com navegação por semana, gráfico de rosca ligado à legenda, números animados e atalhos do dashboard que já abrem as tarefas filtradas (`/tasks?status=CONCLUIDA`, `/tasks?due=overdue`). As fontes vêm do Google Fonts, então o primeiro carregamento precisa de internet.

## Como executar

### Com Docker (recomendado)

```bash
git clone <url-do-repositorio>
cd devtrack
cp .env.example .env
docker compose up --build
```

| Serviço | URL |
| --- | --- |
| Aplicação (React) | http://localhost:3000 |
| API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui.html |

Com `DEMO_DATA_ENABLED=true` (já definido no `.env.example`) a API cria um usuário de demonstração na primeira execução:

```
E-mail: demo@devtrack.com
Senha:  demo12345
```

Para não criar dados de demonstração, use `DEMO_DATA_ENABLED=false`.

### Como configurar o PostgreSQL

O banco roda em container; você não precisa instalar o PostgreSQL.

```bash
cp .env.example .env      # ajuste POSTGRES_PASSWORD
docker compose up -d db   # sobe somente o banco
docker compose ps         # aguarde o status "healthy"
```

- O `.env` (com a senha real) está no `.gitignore`; só o `.env.example` vai para o GitHub.
- Os dados ficam no volume `devtrack-data` e sobrevivem a `docker compose down`. Para recomeçar do zero: `docker compose down -v` (apaga os dados).
- Para inspecionar o banco: `docker compose exec db psql -U devtrack -d devtrack`.
- Se a porta 5432 já estiver em uso, mude o mapeamento no `docker-compose.yml` (ex.: `"5433:5432"`) e ajuste `DB_URL` do backend.
- As tabelas são criadas automaticamente pelo **Flyway** quando a API inicia (`backend/src/main/resources/db/migration`).

### Sem Docker (desenvolvimento)

Pré-requisitos: JDK 21, Maven, Node 20+ e um PostgreSQL local.

```bash
# 1. Banco (ou use um PostgreSQL já instalado)
docker compose up -d db

# 2. Backend
cd backend
mvn spring-boot:run

# 3. Frontend (outro terminal)
cd frontend
npm install
npm run dev        # http://localhost:5173 (faz proxy de /api para o backend)
```

As variáveis do backend (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, `DEMO_DATA_ENABLED`) têm valores padrão para desenvolvimento local. Em produção, **defina uma `JWT_SECRET` própria** (`openssl rand -base64 48`).

### Testes

```bash
cd backend
mvn test
```

## Arquitetura do backend

```
backend/src/main/java/com/devtrack
├── config        SecurityConfig, OpenApiConfig, DemoDataLoader (opcional)
├── controller    Endpoints REST (somente HTTP: recebem, delegam e devolvem DTOs)
├── service       Regras de negócio e controle de propriedade dos dados
├── repository    Spring Data JPA + Specifications para os filtros de tarefas
├── entity        User, Project, Task e enums
├── dto           Records de entrada/saída (nenhuma entidade sai da API)
├── exception     Exceções de domínio e @RestControllerAdvice global
└── security      Serviço JWT, filtro de autenticação e respostas 401/403 em JSON
```

Decisões de projeto:

- **DTOs como `record`** com Bean Validation e mensagens em português.
- **Tratamento global de erros** com um formato único (`ApiError`): `400` com `fieldErrors`, `401`, `404`, `409` e `500` sem vazar detalhes internos.
- **Flyway** controla o schema (`ddl-auto: validate`). A migration `V1` cria tabelas, chaves estrangeiras com `ON DELETE CASCADE`, `CHECK`s dos enums e índices.
- **Autorização por consulta**: toda busca de projeto/tarefa inclui o id do dono (`findByIdAndOwnerId`, `Specification` com filtro obrigatório de dono).
- **Filtros dinâmicos** com `JpaSpecificationExecutor`, sem concatenar SQL. A busca por título escapa `%` e `_`.
- **`@EntityGraph`** na listagem de tarefas para evitar N+1 ao ler o projeto de cada tarefa.
- **JWT stateless**, sem sessão e sem CSRF (o token vai no header `Authorization`).

### Modelo de dados

```mermaid
erDiagram
    USERS ||--o{ PROJECTS : possui
    PROJECTS ||--o{ TASKS : contem

    USERS {
        bigint id PK
        varchar name
        varchar email UK
        varchar password
        timestamptz created_at
    }
    PROJECTS {
        bigint id PK
        varchar name
        varchar description
        bigint owner_id FK
        timestamptz created_at
        timestamptz updated_at
    }
    TASKS {
        bigint id PK
        varchar title
        varchar description
        varchar status
        varchar priority
        date due_date
        timestamptz completed_at
        bigint project_id FK
        timestamptz created_at
        timestamptz updated_at
    }
```

## API

Documentação interativa em `/swagger-ui.html`. Use **Authorize** com o token retornado por `/api/auth/login`.

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/auth/register` | Cria conta e retorna o token |
| POST | `/api/auth/login` | Autentica e retorna o token |
| GET | `/api/auth/me` | Usuário autenticado |
| GET | `/api/projects` | Lista projetos (`search`, `page`, `size`, `sort`) |
| GET | `/api/projects/{id}` | Detalha um projeto |
| POST | `/api/projects` | Cria projeto |
| PUT | `/api/projects/{id}` | Atualiza projeto |
| DELETE | `/api/projects/{id}` | Exclui projeto e suas tarefas |
| GET | `/api/tasks` | Lista tarefas com filtros (veja abaixo) |
| GET | `/api/tasks/{id}` | Detalha uma tarefa |
| POST | `/api/tasks` | Cria tarefa |
| PUT | `/api/tasks/{id}` | Atualiza tarefa |
| PATCH | `/api/tasks/{id}/status` | Altera somente o status |
| DELETE | `/api/tasks/{id}` | Exclui tarefa |
| GET | `/api/dashboard` | Estatísticas gerais |

Filtros de `GET /api/tasks` (todos opcionais e combináveis): `projectId`, `status`, `priority`, `dueFrom`, `dueTo` (`yyyy-MM-dd`), `overdue=true`, `search` (trecho do título), além de `page`, `size` (máx. 100) e `sort` (ex.: `dueDate,asc`).

Exemplo:

```bash
TOKEN=$(curl -s -X POST localhost:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@devtrack.com","password":"demo12345"}' | jq -r .token)

curl -s "localhost:8080/api/tasks?status=EM_ANDAMENTO&priority=ALTA&sort=dueDate,asc" \
  -H "Authorization: Bearer $TOKEN"
```

## Estrutura do repositório

```
devtrack/
├── backend/            API Spring Boot (Maven)
├── frontend/           SPA React + Vite
├── docs/screenshots/   Imagens usadas no README
├── docker-compose.yml  PostgreSQL + API + frontend (Nginx)
├── .env.example
└── .github/workflows/  CI (build e testes)
```

### Frontend

```
frontend/src
├── components/   Componentes reutilizáveis (Layout, Modal, TaskForm, TaskBoard, DonutChart, WeekStrip, AuthShell...)
├── pages/        Login, Cadastro, Dashboard, Projetos, Detalhe do projeto, Tarefas
├── routes/       AppRoutes, ProtectedRoute e PublicOnlyRoute
├── context/      AuthContext (JWT), ThemeContext (claro/escuro), ToastContext (avisos)
├── hooks/        useDebounce, useCountUp, usePersistentState
├── services/     Axios configurado + serviços da API (auth, projetos, tarefas, dashboard)
└── utils/        Formatação de datas e rótulos de status/prioridade
```

O Axios injeta o JWT em todas as requisições e, ao receber `401` em rota protegida, encerra a sessão e leva o usuário ao login.

## Próximos passos

- Testes de integração com Testcontainers (PostgreSQL real)
- Refresh token e logout no servidor
- Comentários e etiquetas nas tarefas
- Visão Kanban com arrastar e soltar
