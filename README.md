<div align="center">
  <h1>⚡ Hardware Shop API</h1>
  <p><strong>Marketplace de Hardware com Assistente de IA, Arquitetura Limpa, DDD e Consistência Eventual</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Node.js-Native_TS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js Native TypeScript" />
    <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Fastify-5.8-000000?style=for-the-badge&logo=fastify&logoColor=white" alt="Fastify" />
    <img src="https://img.shields.io/badge/PostgreSQL-ACID-336791?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/Prisma_ORM-7.x-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma ORM" />
    <img src="https://img.shields.io/badge/Stripe-Payments-635BFF?style=for-the-badge&logo=stripe&logoColor=white" alt="Stripe" />
    <img src="https://img.shields.io/badge/AI_Assistant-OpenAI_Compatible-10A37F?style=for-the-badge&logo=openai&logoColor=white" alt="AI Assistant" />
    <img src="https://img.shields.io/badge/Swagger-OpenAPI_3.0-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" alt="Swagger" />
    <img src="https://img.shields.io/badge/Vitest-4.1-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
  </p>

  <p>
    API RESTful projetada com <strong>Clean Architecture</strong>, <strong>Domain-Driven Design (DDD)</strong>,
    <strong>Ports &amp; Adapters (Hexagonal)</strong>, <strong>Transactional Outbox Pattern</strong>,
    <strong>Criptografia AES-256-GCM</strong> e <strong>Assistente de IA com Tool Calling &amp; Human-in-the-Loop</strong>.
  </p>
</div>

---

## 📑 Sumário

- [Visão Geral](#-visão-geral)
- [Stack Tecnológica](#-stack-tecnológica)
- [Arquitetura do Projeto](#-arquitetura-do-projeto)
  - [Visão Macro em Camadas](#visão-macro-em-camadas)
  - [Clean Architecture & Ports and Adapters](#clean-architecture--ports-and-adapters)
  - [Domain-Driven Design (DDD) & Bounded Contexts](#domain-driven-design-ddd--bounded-contexts)
  - [Estrutura de Diretórios](#estrutura-de-diretórios)
- [Design Patterns & Padrões Arquiteturais](#-design-patterns--padrões-arquiteturais)
- [Fluxos Críticos do Sistema](#-fluxos-críticos-do-sistema)
  - [1. Domain Events & Transactional Outbox (Pub/Sub)](#1-domain-events--transactional-outbox-pubsub)
  - [2. Checkout Multi-Vendedor & Reserva de Estoque](#2-checkout-multi-vendedor--reserva-de-estoque)
  - [3. Assistente de IA com Tool Calling & Human-in-the-Loop](#3-assistente-de-ia-com-tool-calling--human-in-the-loop)
- [Segurança & Privacidade](#-segurança--privacidade)
- [Endpoints da API](#-endpoints-da-api)
- [Documentação Interativa (Swagger / OpenAPI)](#-documentação-interativa-swagger--openapi)
- [Instalação e Execução](#-instalação-e-execução)
- [Suíte de Testes](#-suíte-de-testes)

---

## 🚀 Visão Geral

O **Hardware Shop API** é um backend completo para um marketplace especializado em componentes de hardware (GPUs, CPUs, placas-mãe, memórias, periféricos e montagens de PC). Ele foi construído para resolver problemas reais de sistemas distribuídos e e-commerce com alto rigor arquitetural:

- **Multi-papéis com RBAC (`Client`, `Seller`, `Admin`)**: clientes compram, fazem perguntas e usam o assistente de IA; vendedores gerenciam catálogo, estoque, perguntas e pedidos; administradores configuram provedor, modelo e chave da IA.
- **Catálogo Rico & Mídia em Nuvem**: produtos com especificações técnicas flexíveis em JSON (`specs`), upload de imagens via multipart no **Cloudinary** e controle incremental de anexos.
- **Checkout Multi-Vendedor Resiliente**: validação contra adulteração de preços, divisão automática de um carrinho em pedidos separados por vendedor (`OrderSplitter`), reserva atômica de estoque com **estorno compensatório automático** em caso de falha ou recusa no **Stripe**.
- **Consistência Eventual Garantida**: eventos de domínio persistidos na mesma transação ACID do PostgreSQL via **Transactional Outbox**, processados por um relay concorrente (`FOR UPDATE SKIP LOCKED`) com *retry*, *dead-letter* e limpeza automática de retenção.
- **Assistente de IA Especialista em Hardware**: suporte a qualquer provedor compatível com a API da OpenAI (padrão **DeepSeek**), executando *tools* de leitura automaticamente e exigindo **confirmação explícita do usuário (Human-in-the-Loop)** antes de modificar o carrinho.
- **Proteção de Dados Sensíveis em Repouso**: e-mails de usuários e chaves de API da IA criptografados com **AES-256-GCM** e busca determinística de e-mails via **Blind Index (HMAC-SHA256)**.

---

## 🛠 Stack Tecnológica

| Categoria | Tecnologia | Finalidade |
| :--- | :--- | :--- |
| **Runtime & Linguagem** | **Node.js (Native TS) & TypeScript 5.9** | Execução nativa de `.ts` (`erasableSyntaxOnly`, `noEmit`) sem etapa de transpiler/bundler |
| **HTTP Framework** | **Fastify 5.8** | Servidor HTTP de baixa latência com validação JSON Schema e ecossistema de plugins |
| **Banco de Dados & ORM** | **PostgreSQL + Prisma 7 (`@prisma/adapter-pg`)** | Persistência ACID relacional com driver adapter nativo e tipagem gerada |
| **Autenticação & Validação** | **@fastify/jwt, BcryptJS, Zod 4** | Autenticação stateless JWT, hashing de senhas com salt e validação de payloads/env |
| **Criptografia** | **Node.js `node:crypto` (AES-256-GCM + HMAC-SHA256)** | Criptografia autenticada de segredos/e-mails em repouso e *blind indexing* |
| **Pagamentos** | **Stripe SDK** | Processamento de pagamentos via `PaymentIntents` |
| **Armazenamento de Mídia** | **Cloudinary + @fastify/multipart** | Upload e hospedagem otimizada de imagens (JPEG, PNG, WEBP) |
| **Inteligência Artificial** | **OpenAI SDK (OpenAI-Compatible)** | Integração agnóstica de LLM (DeepSeek, OpenAI, etc.) com *Function/Tool Calling* |
| **Documentação** | **@fastify/swagger & @fastify/swagger-ui** | Especificação OpenAPI 3.0 interativa disponível em `/docs` (fora de produção) |
| **Testes** | **Vitest 4.1** | Testes unitários e de integração rápidos com repositórios em memória e *fakes* |

---

## 🏛 Arquitetura do Projeto

### Visão Macro em Camadas

```mermaid
flowchart TD
    subgraph InfraIn ["🌐 Entrada (HTTP / Presentation)"]
        Routes["Fastify Routes & OpenAPI Schemas"]
        Middlewares["Middlewares (JWT, Login, RBAC)"]
        Controllers["HTTP Controllers"]
        Factories["Factories (Composition Root)"]
        Presenters["HTTP Presenters & Error Mapper"]
    end

    subgraph Core ["🔹 Core Layer (Agnóstico de Framework)"]
        Either["Either (Left / Right)"]
        BaseEntities["Entity & AggregateRoot"]
        WatchedList["WatchedList"]
        DomainEventsBus["DomainEvents (Pub/Sub Bus)"]
        CoreErrors["Domain Errors & Status Map"]
    end

    subgraph Domain ["💎 Domain Layer (5 Bounded Contexts)"]
        Accounts["Accounts Context\n(User, Role)"]
        Catalog["Catalog Context\n(Product, Attachment, Question, Answer)"]
        Orders["Orders Context\n(Cart, Order, OrderSplitter, StockReservation)"]
        Notification["Notification Context\n(Notification, Event Subscribers)"]
        AI["AI Assistant Context\n(AiConfig, ChatSession, PendingAction, Tools)"]
    end

    subgraph InfraOut ["🗄️ Infraestrutura & Adaptadores (Ports & Adapters)"]
        ACL["Cross-Context Adapters (ACL)"]
        PrismaRepos["Prisma Repositories + Mappers"]
        Crypto["AesGcmSecretCipher & BcryptAdapter"]
        OutboxTable["PostgreSQL Outbox Table"]
        OutboxRelay["OutboxRelay (FOR UPDATE SKIP LOCKED)"]
        External["Stripe | Cloudinary | OpenAI-Compatible LLM"]
    end

    Routes --> Middlewares --> Controllers --> Factories
    Factories --> Domain
    Controllers --> Presenters

    Domain -.-> Core
    Accounts & Catalog & Orders & AI --> PrismaRepos
    Catalog & Orders & AI --> ACL --> PrismaRepos
    Accounts & AI --> Crypto
    Orders & Catalog & AI --> External

    PrismaRepos -->|"Mesma $transaction ACID"| OutboxTable
    OutboxTable -->|"Polling + Retry/DLQ"| OutboxRelay
    OutboxRelay --> DomainEventsBus
    DomainEventsBus --> Notification
    Notification --> PrismaRepos
```

### Clean Architecture & Ports and Adapters

A codebase segue rigorosamente a **Regra da Dependência** — camadas internas nunca conhecem detalhes de camadas externas:

1. **`src/core/` (Núcleo Compartilhado)**
   - Primitivas táticas de DDD (`Entity`, `AggregateRoot`, `UniqueEntityId`, `WatchedList`).
   - Tratamento funcional de erros (`Either`, `Left`, `Right`), contrato `UseCaseError` e hierarquia de erros de domínio.
   - Infraestrutura em memória de eventos (`DomainEvent`, `DomainEvents`, `EventHandler`) e utilitários (`PaginationParams`, `Optional`).
2. **`src/domain/<context>/` (Regras de Negócio)**
   - **`enterprise/`**: Entidades, Agregados, Value Objects, Eventos de Domínio e Serviços de Domínio puros (regras invariantes).
   - **`app/`**: Casos de Uso (*Use Cases*), Serviços de Aplicação, *Prompts*, *Tools* e **Portas** (interfaces de repositórios, gateways de pagamento, criptografia, storage e LLM).
3. **`src/infra/` (Detalhes Técnicos & Adaptadores)**
   - **`http/`**: Servidor Fastify, rotas com schemas OpenAPI, middlewares de autenticação/RBAC, controllers enxutos, factories (injeção de dependência) e presenters.
   - **`db/`**: Cliente Prisma com `@prisma/adapter-pg`, repositórios concretos, mappers bidirecionais (`toDomain` / `toPrisma`) e o mecanismo de **Transactional Outbox**.
   - **`adapters/`**: Adaptadores que implementam os *Gateways* entre contextos delimitados (*Anti-Corruption Layer*).
   - **`ai/`, `cryptography/`, `libs/`, `storage/`, `events/`**: Provedor LLM OpenAI-compatible, cifra AES-256-GCM, Bcrypt, Stripe, Cloudinary e bootstrap dos *subscribers*.

### Domain-Driven Design (DDD) & Bounded Contexts

O domínio foi dividido em **5 Bounded Contexts** desacoplados que se comunicam apenas por **Gateways (ACL)** ou **Domain Events**:

| Bounded Context | Diretório | Responsabilidade | Principais Modelos & Serviços |
| :--- | :--- | :--- | :--- |
| **Accounts** | `src/domain/accounts` | Identidade, autenticação, perfil e papéis de acesso | `User`, `Role` (`Client`, `Seller`, `Admin`) |
| **Catalog** | `src/domain/catalog` | Produtos de hardware, anexos e sistema de perguntas/respostas | `Product`, `ProductAttachment`, `ProductAttachmentList`, `Attachment`, `Question`, `AnswerQuestion`, `QuestionCreatedEvent`, `AnswerQuestionsCreatedEvent` |
| **Orders** | `src/domain/orders` | Carrinho, checkout multi-vendedor, estoque e ciclo de vida do pedido | `Cart`, `CartProduct`, `CartProductList`, `Order`, `OrderItem`, `OrderCreatedEvent`, `OrderSplitter`, `CartCheckoutValidator`, `StockReservationService` |
| **Notification** | `src/domain/notification` | Consumo assíncrono de eventos e persistência de notificações | `Notification`, `EventType`, `OnQuestionCreated`, `OnAnswerQuestionCreated`, `OnOrderCreated` |
| **AI Assistant** | `src/domain/ai-assistant` | Configuração de IA (Admin), sessões de chat, *tool calling* e ações pendentes | `AiConfig`, `ChatSession`, `ChatMessage`, `PendingAction`, `PendingActionProposalAccumulator`, `AssistantConversationRunner`, `AssistantToolExecutor`, `AiConfigResolver` |

### Estrutura de Diretórios

```text
Hardware-Shop/
├── prisma/
│   ├── schema.prisma                   # Modelagem PostgreSQL (Users, Products, Cart, Orders, Outbox, AI...)
│   └── migrations/                     # Histórico de migrations SQL
├── src/
│   ├── core/                           # Primitivas DDD, Either, DomainEvents, Erros e Status Map
│   ├── domain/
│   │   ├── accounts/                   # Bounded Context: Contas & RBAC
│   │   ├── catalog/                    # Bounded Context: Catálogo, Mídia & Q&A
│   │   ├── orders/                     # Bounded Context: Carrinho, Checkout, Estoque & Pedidos
│   │   ├── notification/               # Bounded Context: Notificações & Event Subscribers
│   │   └── ai-assistant/               # Bounded Context: Chat IA, Tools & Pending Actions
│   └── infra/
│       ├── adapters/                   # Anti-Corruption Layer entre Bounded Contexts
│       ├── ai/                         # OpenAiCompatibleLlmProvider
│       ├── cryptography/               # AesGcmSecretCipher (AES-256-GCM + HMAC) & BcryptAdapter
│       ├── db/
│       │   ├── libs/                   # Instância Prisma + @prisma/adapter-pg
│       │   ├── mappers/                # Conversores Prisma <-> Domain
│       │   ├── outbox/                 # OutboxRelay (worker) & OutboxEventMapper
│       │   └── repo/                   # Implementações concretas dos repositórios
│       ├── events/                     # Registro dos Subscribers e exportação do OutboxRelay
│       ├── http/
│       │   ├── controller/             # Controllers HTTP enxutos
│       │   ├── env/                    # Validação de variáveis de ambiente com Zod
│       │   ├── factories/              # Composition Root (injeção manual de dependências)
│       │   ├── middleware/             # verifyJwt, loginRequired, verifySellerRole, requireAdmin
│       │   ├── presenters/             # Serialização HTTP & HttpErrorPresenter
│       │   ├── routes/                 # Rotas Fastify + Schemas Swagger/OpenAPI 3.0
│       │   ├── app.ts                  # Bootstrap da aplicação Fastify
│       │   └── server.ts               # Inicialização HTTP, OutboxRelay e Graceful Shutdown
│       ├── libs/                       # Cliente Stripe
│       └── storage/                    # CloudinaryUploader
└── test/
    ├── factories/                      # Test Data Builders (makeUser, makeProduct, makeOrder...)
    ├── repo/                           # In-Memory Repositories & Fake Gateways/Ciphers/LLMs
    └── utils/                          # Utilitários de asserção assíncrona (waitFor)
```

---

## 💎 Design Patterns & Padrões Arquiteturais

A aplicação combina padrões clássicos (GoF), padrões táticos de DDD e padrões de sistemas distribuídos:

### 1. Hexagonal Architecture (Ports & Adapters) e Anti-Corruption Layer (ACL)
- **Onde está**: `src/domain/*/app/gateways/` (Portas) e `src/infra/adapters/` (Adaptadores).
- **Por que é usado**: Evita acoplamento direto entre contextos delimitados. O contexto `orders` não importa repositórios de `catalog` nem `accounts`; ele depende das interfaces `ProductGateway` e `UserGateway`, implementadas por `ProductRepositoryAdapter` e `OrdersUsersRepositoryAdapter`. O mesmo ocorre no contexto `ai-assistant` via `AiProductCatalogAdapter` e `AiShoppingCartAdapter`.
- **Benefício**: Cada contexto define apenas o contrato mínimo de dados que precisa, facilitando testes isolados e eventual extração para microsserviços.

### 2. Repository Pattern & Data Mapper Pattern
- **Onde está**: `src/domain/*/app/repo/`, `src/infra/db/repo/`, `src/infra/db/mappers/` e `test/repo/`.
- **Por que é usado**: Desacopla completamente a lógica de negócio do Prisma ORM. Os *Mappers* traduzem entre modelos de persistência e entidades ricas de domínio (`toDomain` / `toPrisma`), inclusive encapsulando criptografia de campos no `PrismaUserMapper`. Em testes, os repositórios Prisma são substituídos por implementações *In-Memory* sem tocar no banco de dados.

### 3. Factory Pattern (Composition Root) & Test Data Builders
- **Onde está**: `src/infra/http/factories/` e `test/factories/`.
- **Por que é usado**: Centraliza a montagem do grafo de dependências (repositórios, adaptadores ACL, gateways externos, cifra AES-GCM e casos de uso) sem acoplar controllers à instanciação de classes concretas. Nos testes, fábricas como `makeProduct`, `makeOrder` e `makeUser` simplificam a criação de cenários complexos.

### 4. Aggregate & Aggregate Root (DDD)
- **Onde está**: `src/core/entities/aggregate-root.ts` e entidades raízes (`Product`, `Cart`, `Order`, `Question`, `AnswerQuestion`).
- **Por que é usado**: Garante fronteiras de consistência transacional e encapsula o registro de eventos de domínio (`addDomainEvent`) no momento exato em que o estado do agregado muda.

### 5. Value Object Pattern
- **Onde está**: `Role` (`src/domain/accounts/enterprise/value-objects/role.ts`), `EventType` (`src/domain/notification/enterprise/value-objects/event-type.ts`) e `UniqueEntityId` (`src/core/unique-entity-id.ts`).
- **Por que é usado**: Substitui tipos primitivos soltos por objetos imutáveis (`Object.freeze`) com validação embutida e semântica de domínio (`role.isSeller()`, `role.isAdmin()`, `Role.fromString(...)`).

### 6. WatchedList Pattern (Rastreamento de Deltas)
- **Onde está**: `src/core/entities/watched-list.ts`, `ProductAttachmentList` e `CartProductList`.
- **Por que é usado**: Rastreia exatamente quais itens foram adicionados (`getNewItems()`) ou removidos (`getRemovedItems()`) em coleções agregadas durante uma edição, evitando apagar e recriar toda a relação no PostgreSQL.

### 7. Domain Services & Application Services
- **Onde está**: `enterprise/services/` e `app/services/`.
- **Exemplos reais**:
  - `OrderSplitter`: serviço de domínio puro que particiona itens validados do carrinho por `sellerId` e constrói os agregados `Order`.
  - `CartCheckoutValidator`: valida existência, estoque e integridade de preço (`PriceMismatchError`) antes da cobrança.
  - `StockReservationService`: reserva e libera estoque de forma coordenada.
  - `PendingActionProposalAccumulator`: acumula e deduplica múltiplas propostas de carrinho em um turno de conversa da IA.
  - `AssistantConversationRunner` & `AiConfigResolver`: orquestram o loop multi-iteração de *tool calling* e resolução/descriptografia da configuração ativa da IA.

### 8. Transactional Outbox Pattern com Lock Concorrente, Retry & Dead-Letter
- **Onde está**: `src/infra/db/outbox/outbox-relay.ts`, `outbox-event-mapper.ts` e repositórios Prisma.
- **Por que é usado**: Resolve o problema do *dual-write* (persistir no banco e publicar evento sem risco de perda). O agregado e o registro na tabela `Outbox` são gravados na **mesma transação ACID (`db.$transaction`)**. O `OutboxRelay` usa `SELECT ... FOR UPDATE SKIP LOCKED` para evitar duplicidade sob concorrência, aplica retentativas até `maxAttempts = 5` (marcando `failedAt` e `lastError` em caso de falha permanente) e executa limpeza automática de eventos publicados após 7 dias.

### 9. Compensating Transaction (Saga-Style Rollback)
- **Onde está**: `CheckoutUseCase` + `StockReservationService`.
- **Por que é usado**: Como a cobrança ocorre em um serviço externo (Stripe) fora da transação do banco, o estoque é decrementado atomicamente antes do pagamento. Se qualquer item falhar por falta de estoque ou se o pagamento no Stripe for recusado/falhar, o sistema executa automaticamente `stockReservation.release(...)`, devolvendo todas as unidades reservadas.

### 10. Strategy / Command & Registry Pattern (AI Tool Calling)
- **Onde está**: `src/domain/ai-assistant/app/tools/`.
- **Por que é usado**: Cada capacidade do assistente implementa a interface `AssistantTool` (`name` + `execute(args, context)`). O `AssistantToolExecutor` atua como um *Registry/Invoker* (`Map<string, AssistantTool>`), despachando dinamicamente as chamadas da LLM para `SearchProductsTool`, `GetProductDetailsTool`, `GetCartTool`, `ProposeAddToCartTool` e `ProposeRemoveFromCartTool`, respeitando o Princípio Aberto/Fechado (OCP).

### 11. Human-in-the-Loop (HITL) & State Machine
- **Onde está**: `PendingAction` (`src/domain/ai-assistant/enterprise/entities/pending-action.ts`), `ConfirmPendingActionUseCase` e `CancelPendingActionUseCase`.
- **Por que é usado**: Impede que a IA realize mutações silenciosas no carrinho do usuário. Operações de escrita geram uma `PendingAction` com máquina de estados explícita (`PENDING` → `CONFIRMED` | `CANCELED` | `EXPIRED`, com TTL padrão de **15 minutos**). Na confirmação, todos os itens passam por pré-validação de estoque em lote antes de aplicar qualquer alteração.

### 12. Either Monad (Functional Error Handling)
- **Onde está**: `src/core/either.ts`.
- **Por que é usado**: Torna falhas esperadas de negócio explícitas no sistema de tipos (`Either<DomainError, Result>`), evitando o uso de `throw` para controle de fluxo e forçando tratamento tipado nos controllers.

### 13. Presenter Pattern & Centralized Error Mapping
- **Onde está**: `src/infra/http/presenters/` e `src/core/errors/erros-status-map.ts`.
- **Por que é usado**: Separa a representação de saída HTTP das entidades internas (ex.: ocultando hashes de senha no `UserPresenter` e mascarando API keys como `sk-****1234` no `AiConfigPresenter`). O `HttpErrorPresenter` consulta o `errorStatusMap` para traduzir 19 erros de domínio em códigos HTTP semânticos (`400`, `401`, `403`, `404`, `409`, `410`, `502`, `503`).

---

## 🔄 Fluxos Críticos do Sistema

### 1. Domain Events & Transactional Outbox (Pub/Sub)

```mermaid
sequenceDiagram
    autonumber
    actor User as 👤 Usuário
    participant Controller as 🌐 Controller
    participant UseCase as ⚙️ Use Case
    participant Aggregate as 📦 Aggregate Root
    participant Repo as 🗄️ Prisma Repository
    participant DB as 🐘 PostgreSQL
    participant Relay as 🔄 OutboxRelay
    participant Bus as 📢 DomainEvents
    participant Sub as 📬 Subscriber

    User->>Controller: POST /products/:id/question
    Controller->>UseCase: execute(...)
    UseCase->>Aggregate: Question.create(...)
    Aggregate->>Aggregate: addDomainEvent(QuestionCreatedEvent)
    UseCase->>Repo: create(question)

    rect rgb(30, 41, 59)
        Note over Repo,DB: Transação Atômica ACID (db.$transaction)
        Repo->>DB: INSERT INTO "Question" ...
        Repo->>DB: INSERT INTO "Outbox" (aggregateId, eventType, payload)
    end

    Repo->>Bus: clearEventsForAggregate(question.id)
    UseCase-->>Controller: Right({ question })
    Controller-->>User: 201 Created

    loop Polling Assíncrono (a cada 5s)
        Relay->>DB: SELECT ... FROM "Outbox" WHERE publishedAt IS NULL AND failedAt IS NULL FOR UPDATE SKIP LOCKED
        Relay->>Bus: DomainEvents.dispatch(domainEvent)
        Bus->>Sub: OnQuestionCreated.handle(event)
        Sub->>DB: INSERT INTO "Notification" (recipientId = sellerId, ...)
        alt Sucesso
            Relay->>DB: UPDATE "Outbox" SET publishedAt = NOW(), lastError = NULL
        else Falha (Retry até 5x -> Dead-Letter)
            Relay->>DB: UPDATE "Outbox" SET attempts = attempts + 1, lastError = ..., failedAt = (se attempts >= 5)
        end
    end
```

#### Eventos de Domínio & Subscribers Registrados

| Evento de Domínio | Origem | Subscriber | Efeito Colateral |
| :--- | :--- | :--- | :--- |
| `QuestionCreatedEvent` | Criação de pergunta sobre um produto | `OnQuestionCreated` | Notifica o vendedor dono do produto sobre a nova dúvida |
| `AnswerQuestionsCreatedEvent` | Resposta do vendedor a uma pergunta | `OnAnswerQuestionCreated` | Notifica o cliente autor da pergunta sobre a resposta recebida |
| `OrderCreatedEvent` | Criação de pedido no checkout | `OnOrderCreated` | Notifica o vendedor responsável pelo pedido recém-criado |

---

### 2. Checkout Multi-Vendedor & Reserva de Estoque

```mermaid
flowchart LR
    A["POST /orders/checkout"] --> B["Busca Carrinho do Cliente"]
    B --> C["CartCheckoutValidator\n(Valida produto, estoque e preço)"]
    C -->|"PriceMismatch / Stock"| Err1["❌ 400 / 404 (Either.Left)"]
    C -->|"Válido"| D["OrderSplitter.splitBySeller\n(Agrupa itens por vendedor)"]
    D --> E["StockReservationService.reserve\n(Decrementa estoque atomicamente)"]
    E -->|"Falta de estoque"| Rollback1["↩️ Release itens já reservados"]
    E -->|"Reservado"| F["StripePaymentGateway.processPayment\n(Valor total consolidado)"]
    F -->|"Pagamento Recusado / Erro"| Rollback2["↩️ Release total do estoque"]
    F -->|"Aprovado"| G["Cria 1 Order por vendedor\n+ Grava OrderCreatedEvent no Outbox"]
    G --> H["Limpa Carrinho & Retorna 201"]
```

---

### 3. Assistente de IA com Tool Calling & Human-in-the-Loop

```mermaid
sequenceDiagram
    autonumber
    actor Client as 👤 Cliente
    participant API as 🌐 Chat Routes / UseCase
    participant Runner as 🤖 AssistantConversationRunner
    participant LLM as 🧠 OpenAI-Compatible LLM
    participant Tools as 🛠️ AssistantToolExecutor
    participant Acc as 📋 ProposalAccumulator
    participant DB as 🐘 PostgreSQL

    Client->>API: POST /chat/sessions/:id/messages ("Monte um PC com RTX e adicione ao carrinho")
    API->>DB: Salva mensagem USER & carrega histórico
    API->>Runner: run({ aiConfig, decryptedApiKey, history })

    loop Até 6 iterações de Tool Calling
        Runner->>LLM: chat(messages, HARDWARE_ASSISTANT_TOOLS)
        alt LLM solicita Tool de Leitura
            LLM-->>Runner: toolCall: search_products / get_product_details / get_cart
            Runner->>Tools: execute(toolCall)
            Tools-->>Runner: Resultado real do catálogo/carrinho (JSON)
        else LLM solicita Tool de Mutação
            LLM-->>Runner: toolCall: propose_add_to_cart / propose_remove_from_cart
            Runner->>Tools: execute(toolCall)
            Tools->>Acc: Acumula itens e valida estoque
            Tools-->>Runner: Confirmação de proposta acumulada
        else Resposta Final em Texto
            LLM-->>Runner: content (recomendações e resumo)
        end
    end

    Runner->>Acc: buildPendingAction() (TTL 15 min)
    Runner-->>API: { replyContent, pendingAction }
    API->>DB: Persiste mensagem ASSISTANT e PendingAction (status: PENDING)
    API-->>Client: 200 OK { message, pendingAction }

    Note over Client,API: Human-in-the-Loop: carrinho só muda após ação explícita do cliente
    Client->>API: POST /chat/actions/:actionId/confirm (ou /cancel)
    API->>DB: Pré-valida estoque em lote, aplica no carrinho, marca CONFIRMED e registra mensagem SYSTEM
    API-->>Client: 200 OK { action, cart }
```

---

## 🔐 Segurança & Privacidade

- **Criptografia em Repouso (AES-256-GCM)**: Implementada em `AesGcmSecretCipher` com IV aleatório de 12 bytes e *Authentication Tag* (formato `iv:authTag:ciphertext` em Base64) derivada via SHA-256 de `AI_ENCRYPTION_KEY` (mínimo 32 caracteres). Protege:
  - **E-mails de usuários (`User.email`)** no banco de dados.
  - **Chaves de API dos provedores de IA (`AiConfig.encryptedApiKey`)**.
- **Blind Indexing (HMAC-SHA256)**: E-mails normalizados recebem um hash keyed (`User.emailHash`, escopado por contexto `"user-email"`), permitindo validação de unicidade e login sem expor e-mails em texto claro na base.
- **Autenticação & RBAC**: Autenticação via JWT (`@fastify/jwt`) combinada com validação de papel em banco de dados (`verifySellerRole`, `requireAdmin`) para impedir escalonamento de privilégio via tokens desatualizados.
- **Mascaramento de Segredos**: O `AiConfigPresenter` nunca retorna a chave de API completa — apenas uma versão mascarada (`sk-****1234`).
- **Hardening de Produção**: A UI do Swagger (`/docs`) é automaticamente desabilitada quando `NODE_ENV=production`, variáveis de ambiente são validadas no boot via **Zod** e o servidor trata `SIGINT`/`SIGTERM` com **Graceful Shutdown** (parando o `OutboxRelay` e fechando conexões Fastify).

---

## 📋 Endpoints da API

### 👤 Usuários e Autenticação

| Método | Rota | Acesso | Descrição |
| :--- | :--- | :---: | :--- |
| `POST` | `/users/register` | Público | Registra novo usuário com papel padrão `Client` |
| `POST` | `/users/login` | Público | Autentica usuário e retorna token JWT |
| `GET` | `/me` | JWT | Retorna perfil do usuário autenticado |
| `PATCH` | `/users/change-password` | JWT | Altera a senha validando a senha atual |
| `PATCH` | `/users/change-email` | JWT | Altera o e-mail validando a senha atual |
| `PATCH` | `/users/upgrade-to-seller` | JWT | Promove a conta de `Client` para `Seller` (unidirecional) |

### 📦 Catálogo de Produtos & Anexos

| Método | Rota | Acesso | Descrição |
| :--- | :--- | :---: | :--- |
| `POST` | `/attachments` | Seller | Upload multipart de imagem (JPEG/PNG/WEBP) para Cloudinary |
| `POST` | `/products/create` | Seller | Cadastra produto com preço em centavos, estoque, `specs` JSON e anexos |
| `GET` | `/products/list` | Público | Lista produtos paginados (`?page=1`) |
| `GET` | `/products/search` | Público | Busca produtos por termo (`?search=RTX`) |
| `GET` | `/products/by-seller` | Seller | Lista produtos cadastrados pelo vendedor autenticado |
| `PATCH` | `/products/:productId/edit` | Seller | Atualiza parcialmente um produto (com verificação de posse) |
| `DELETE` | `/products/:productId/delete` | Seller | Remove um produto do vendedor autenticado |

### ❓ Perguntas e Respostas

| Método | Rota | Acesso | Descrição |
| :--- | :--- | :---: | :--- |
| `POST` | `/products/:productId/question` | JWT | Cria pergunta sobre um produto (dispara `QuestionCreatedEvent`) |
| `GET` | `/products/:productId/questions` | Público | Lista perguntas paginadas de um produto |
| `PUT` | `/products/questions/:questionId/edit` | JWT | Edita uma pergunta (apenas autor) |
| `DELETE` | `/products/questions/:questionId/delete` | JWT | Remove uma pergunta (apenas autor) |
| `GET` | `/products/seller/questions` | Seller | Lista perguntas recebidas nos produtos do vendedor |
| `POST` | `/products/:productId/question/:questionId/answer` | Seller | Responde pergunta (dispara `AnswerQuestionsCreatedEvent`) |
| `GET` | `/products/questions/:questionId/answers` | Público | Lista respostas paginadas de uma pergunta |
| `PUT` | `/products/answers/:answerId/edit` | Seller | Edita uma resposta (apenas autor) |
| `DELETE` | `/products/answers/:answerId/delete` | Seller | Remove uma resposta (apenas autor) |

### 🛒 Carrinho de Compras

| Método | Rota | Acesso | Descrição |
| :--- | :--- | :---: | :--- |
| `POST` | `/cart/add/:productId` | JWT | Adiciona item ou incrementa quantidade no carrinho |
| `GET` | `/cart/items` | JWT | Retorna itens, quantidade total e valor consolidado (centavos) |
| `DELETE` | `/cart/:productId/delete` | JWT | Remove um item específico do carrinho |

### 💳 Pedidos e Checkout

| Método | Rota | Acesso | Descrição |
| :--- | :--- | :---: | :--- |
| `POST` | `/orders/checkout` | JWT | Valida carrinho, reserva estoque, cobra no Stripe e cria pedidos por vendedor |
| `GET` | `/orders/history` | JWT | Lista histórico de pedidos do cliente autenticado |
| `GET` | `/orders/seller/pending` | Seller | Lista pedidos `PENDING` recebidos pelo vendedor |
| `GET` | `/orders/seller/confirmed` | Seller | Lista pedidos `CONFIRMED` do vendedor |
| `PATCH` | `/orders/:orderId/approve` | Seller | Aprova pedido (`PENDING` → `CONFIRMED`) |
| `PATCH` | `/orders/:orderId/reject` | JWT | Cancela/rejeita pedido (`CANCELED`) |

### 🔔 Notificações

| Método | Rota | Acesso | Descrição |
| :--- | :--- | :---: | :--- |
| `GET` | `/notifications/questions` | Seller | Lista notificações de novas perguntas recebidas |
| `GET` | `/notifications/answers` | JWT | Lista notificações de respostas recebidas às perguntas do cliente |

### 🤖 Assistente de IA & Configuração Admin

| Método | Rota | Acesso | Descrição |
| :--- | :--- | :---: | :--- |
| `GET` | `/admin/ai-config` | Admin | Consulta a configuração ativa da IA (com API key mascarada) |
| `PUT` | `/admin/ai-config` | Admin | Configura provedor, `baseUrl`, modelo, API key (AES-GCM), `systemPrompt` e status |
| `POST` | `/chat/sessions` | JWT | Inicia nova sessão de chat com o assistente de hardware |
| `GET` | `/chat/sessions` | JWT | Lista todas as sessões de chat do usuário |
| `GET` | `/chat/sessions/:sessionId/messages` | JWT | Retorna histórico de mensagens e ações pendentes válidas da sessão |
| `POST` | `/chat/sessions/:sessionId/messages` | JWT | Envia mensagem ao assistente (executa tools e gera `PendingAction` se aplicável) |
| `POST` | `/chat/actions/:actionId/confirm` | JWT | Confirma e executa em lote uma ação pendente no carrinho |
| `POST` | `/chat/actions/:actionId/cancel` | JWT | Cancela uma ação pendente e registra o cancelamento no histórico |

---

## 📖 Documentação Interativa (Swagger / OpenAPI)

Em ambiente de desenvolvimento (`NODE_ENV !== "production"`), a especificação **OpenAPI 3.0** interativa fica disponível automaticamente em:

```text
http://localhost:3333/docs
```

Recursos disponíveis no Swagger UI:
- Schemas completos de entrada/saída com exemplos reais para todas as 10 tags da API.
- Autenticação interativa via botão **Authorize** (`Bearer <token>`).
- Teste direto de endpoints sem ferramentas externas.

---

## ⚙️ Instalação e Execução

### Pré-requisitos

- **Node.js** `>= 22.6` (recomendado `>= 24.x`, com suporte nativo à execução de TypeScript)
- **PostgreSQL** em execução (local ou via Docker)
- Credenciais **Cloudinary** (para upload de imagens) e **Stripe** (para checkout)
- Chave de API de um provedor **OpenAI-compatible** (ex.: DeepSeek ou OpenAI) para utilizar o Assistente de IA

### 1. Clonar o repositório e instalar dependências

```bash
git clone https://github.com/LBDev06/Hardware-Shop.git
cd Hardware-Shop
npm install
```

### 2. Configurar variáveis de ambiente

Copie `.env.example` para `.env` e preencha os valores:

```bash
cp .env.example .env
```

```env
# Banco de Dados
DATABASE_URL="postgresql://admin:123456@localhost:5432/hardware_shop?schema=public"

# Servidor & Autenticação
NODE_ENV="dev"
PORT=3333
JWT_SECRET="hardware_shop_jwt_secret"

# Armazenamento de Imagens (Cloudinary)
CLOUDINARY_CLOUD_NAME="seu_cloud_name"
CLOUDINARY_API_KEY="sua_api_key"
CLOUDINARY_API_SECRET="seu_api_secret"

# Gateway de Pagamento (Stripe)
STRIPE_SECRET_KEY="sk_test_..."

# Admin & Criptografia (AES-256-GCM — mínimo 32 caracteres)
ADMIN_EMAIL="admin@hardwareshop.com"
AI_ENCRYPTION_KEY="substitua_por_uma_chave_secreta_forte_com_32_ou_mais_caracteres"
```

### 3. Gerar o Prisma Client e rodar as migrations

```bash
npx prisma generate
npx prisma migrate dev
```

### 4. Iniciar a aplicação

```bash
# Modo desenvolvimento (watch nativo do Node.js)
npm run dev

# Modo produção (execução nativa sem etapa de build)
npm start

# Verificação estática de tipos (TypeScript)
npm run typecheck
```

---

## 🧪 Suíte de Testes

O projeto conta com **72 arquivos de testes** automatizados com **Vitest**, cobrindo casos de uso, serviços de domínio, entidades, value objects, mappers, adaptadores ACL, criptografia AES-GCM, middlewares RBAC, presenters, *tool calling* da IA e o fluxo completo do **Transactional Outbox** — utilizando *In-Memory Repositories*, *Fake Gateways* e *Test Data Builders* em `test/`.

```bash
# Executar toda a suíte de testes
npm test

# Executar em modo watch (interativo)
npm run test:watch
```
