# 🌿 Livera-Wellness API

![Java](https://img.shields.io/badge/Java-17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.x-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white)
![Spring Security](https://img.shields.io/badge/Spring_Security-7-6DB33F?style=for-the-badge&logo=springsecurity&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Flyway](https://img.shields.io/badge/Flyway-Migrations-CC0200?style=for-the-badge&logo=flyway&logoColor=white)
![MinIO / S3](https://img.shields.io/badge/Storage-S3_%2F_MinIO-C72E49?style=for-the-badge&logo=minio&logoColor=white)
![Swagger](https://img.shields.io/badge/OpenAPI-Swagger_UI-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

API RESTful e aplicação web desenvolvidas em **Java 17**, **Spring Boot** e **React** para gerenciamento completo de programas de acompanhamento nutricional e bem-estar (**Livera Movement**), contemplando autenticação stateless com JWT, gestão de assinaturas com avaliação prévia obrigatória, agendamento de consultas, portal do membro com check-ins semanais, armazenamento privado de arquivos em object storage compatível com S3 e painel clínico administrativo.

---

## 📋 Índice

- [Arquitetura e Stack Tecnológica](#-arquitetura-e-stack-tecnológica)
- [Funcionalidades Implementadas](#-funcionalidades-implementadas)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Pré-requisitos e Configuração](#-pré-requisitos-e-configuração)
- [Executando a Aplicação](#-executando-a-aplicação)
- [Documentação da API (Swagger)](#-documentação-da-api-swagger)
- [Principais Endpoints](#-principais-endpoints)
- [Roadmap — Próximas Etapas](#-roadmap--próximas-etapas)
- [Autor](#-autor)

---

## 🛠 Arquitetura e Stack Tecnológica

### Backend
- **Linguagem & Runtime:** Java 17
- **Framework Principal:** Spring Boot 4.x (Web MVC, Data JPA, Validation)
- **Segurança:** Spring Security 7, Autenticação Stateless via JWT (`JJWT`), Hash de senhas com `BCrypt` (força 12) e controle de acesso baseado em papéis (`ROLE_USER`, `ROLE_ADMIN`), planos e status de assinatura
- **Banco de Dados & Versionamento:** PostgreSQL 18 com HikariCP e migrações automatizadas via **Flyway**
- **Armazenamento de Arquivos (Object Storage):** AWS SDK S3 compatível com **MinIO / RustFS** para upload privado e geração de URLs pré-assinadas temporárias (15 minutos)
- **Documentação Interativa:** SpringDoc OpenAPI 3 (Swagger UI)
- **Tratamento Global de Erros:** Padronização de respostas de erro seguindo a especificação **RFC 7807 (`ProblemDetail`)**

### Frontend
- **Core:** React + TypeScript + Vite
- **Estilização:** Tailwind CSS (v4) com tema escuro **Livera Movement** (`#0A0F12`, `#0F171C`, `#131E24`, acentos `#10B981` e `#14B8A6`)
- **Ícones & Identidade:** Lucide React e componente vetorial `LiveiraBrandMark`

---

## 🚀 Funcionalidades Implementadas

1. **Autenticação e Gestão de Sessão (`/api/v1/auth`)**
   - Cadastro de novos clientes com aceite de LGPD e criação automática de assinatura inicial.
   - Login com emissão de `accessToken` e `refreshToken` contendo claims customizadas (`uid`, `role`, `plan`, `subStatus`).
   - Renovação de sessão (`/refresh`) e revogação de token (`/logout`).

2. **Perfil do Usuário (`/api/v1/users`)**
   - Consulta e atualização parcial (`PATCH`) de dados cadastrais, contato WhatsApp, fuso horário e objetivo principal.

3. **Assinaturas e Agendamento de Consultas (`/api/v1/subscriptions`, `/api/v1/consultations`)**
   - Solicitação e acompanhamento de planos (`START`, `ESSENTIAL`, `ADVANCED`).
   - Criação de slots disponíveis na agenda clínica pelo administrador e reserva de consultas pelo cliente.
   - Fluxo manual de aprovação pós-avaliação (com liberação de link de pagamento) e ativação de assinaturas com data de início e código de rastreio do kit.

4. **Portal do Membro (`/api/v1/member`)**
   - **Check-ins Semanais:** Registro e histórico de evolução semanal (peso em kg, nível de energia, qualidade do sono, percentual de adesão ao plano e observações do cliente), com bloqueio contra duplicidade na mesma semana.
   - **Mídia Privada:** Upload `multipart/form-data` restrito a formatos validados (`PDF`, `JPG`, `PNG`, `WEBP`) categorizados (`PLAN_PROTOCOL`, `LAB_EXAM`, `PROGRESS_PHOTO`), com download seguro via URLs pré-assinadas expirando em 15 minutos.

5. **Gestão Clínica Administrativa (`/api/v1/admin`)**
   - Painel administrativo com visão de fila de assinaturas (banner de operações + Bento Grid de KPIs), gestão de horários de avaliação, resposta/feedback clínico nos check-ins semanais e trilha de auditoria paginada.

---

## 📂 Estrutura do Projeto

```text
Livera-Wellness/
├── src/main/java/com/livera_Wellness/Livera/Wellness/
│   ├── config/          # Configurações de Security, JWT Filter, CORS, OpenAPI, S3 Storage e Timezone
│   ├── controller/      # Controladores REST (Auth, User, Subscription, Consultation, Member, Admin)
│   ├── domain/          # Entidades JPA, Enums e modelos de domínio
│   ├── dto/             # Objetos de transferência de dados (Request/Response records & classes)
│   ├── exception/       # Exceções customizadas e GlobalExceptionHandler (RFC 7807)
│   ├── repository/      # Interfaces Spring Data JPA
│   └── service/         # Regras de negócio, geração de JWT e integração com Object Storage S3
├── src/main/resources/
│   ├── db/migration/    # Scripts SQL versionados do Flyway
│   └── application.yml  # Configurações de banco, segurança, JWT e storage
└── frontend/
    └── src/
        ├── components/  # layout/ (AppLayout, Sidebar, LiveiraBrandMark) e member/ (ProgressPhotosSection)
        ├── contexts/    # AuthContext
        ├── pages/       # auth/ (LoginPage), member/ (MemberDashboardPage) e admin/ (Subscriptions, Consultations, Checkins, AuditLogs)
        ├── services/    # Clientes HTTP (api.ts, adminService.ts, etc.)
        └── types/       # Tipagens TypeScript


---

## ⚙️ Pré-requisitos e Configuração

Certifique-se de ter instalados em seu ambiente:
- **Java JDK 17+**
- **Node.js 20+** e **npm**
- **Maven 3.9+** (ou utilize o wrapper `./mvnw`)
- **PostgreSQL 16+** rodando na porta `5432` com o banco `livera_wellness` criado
- **MinIO ou RustFS** rodando na porta `9000` com o bucket privado configurado (ex.: `livera-private-media`)

Configure as variáveis de ambiente ou ajuste o `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/livera_wellness
    username: ${DB_USERNAME:postgres}
    password: ${DB_PASSWORD:postgres}

livera:
  security:
    jwt:
      secret: ${JWT_SECRET:sua-chave-secreta-base64-com-minimo-256-bits}
      expiration-ms: 3600000
      refresh-expiration-ms: 604800000
  storage:
    endpoint: ${S3_ENDPOINT:http://localhost:9000}
    region: ${S3_REGION:us-east-1}
    bucket: ${S3_BUCKET:livera-private-media}
    access-key: ${S3_ACCESS_KEY:minioadmin}
    secret-key: ${S3_SECRET_KEY:minioadmin}
```

---

## ▶️ Executando a Aplicação

### 1. Clonar o repositório
```bash
git clone [https://github.com/Jorge-Gabriel97/Livera-Wellness.git](https://github.com/Jorge-Gabriel97/Livera-Wellness.git)
cd Livera-Wellness
```

### 2. Iniciar o Backend (Spring Boot)
No Linux/macOS:
```bash
./mvnw spring-boot:run
```

No Windows PowerShell:
```powershell
.\mvnw.cmd spring-boot:run
```
A API iniciará por padrão em `http://localhost:8081` e aplicará automaticamente as migrações do Flyway.

### 3. Iniciar o Frontend (React + Vite)
Em outro terminal:
```bash
cd frontend
npm install
npm run dev
```
O frontend ficará disponível por padrão em `http://localhost:5173`.

---

## 📖 Documentação da API (Swagger)

Com o backend em execução, acesse a interface interativa do Swagger UI:

- **Swagger UI:** `http://localhost:8081/swagger-ui.html`
- **OpenAPI JSON:** `http://localhost:8081/v3/api-docs`

Para testar rotas protegidas no Swagger, autentique-se em `POST /api/v1/auth/login`, copie o `accessToken` retornado e insira-o no botão **Authorize** no topo da página.

---

## 🔗 Principais Endpoints

| Método | Endpoint | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Público | Cadastra novo usuário e inicia assinatura |
| `POST` | `/api/v1/auth/login` | Público | Autentica usuário e retorna tokens JWT |
| `POST` | `/api/v1/auth/refresh` | Público | Renova o par de tokens via refresh token |
| `GET` | `/api/v1/users/me` | Autenticado | Retorna os dados do perfil logado |
| `PATCH` | `/api/v1/users/me` | Autenticado | Atualiza parcialmente dados do perfil |
| `POST` | `/api/v1/consultations/book` | Autenticado | Agenda consulta inicial em slot disponível |
| `POST` | `/api/v1/member/subscriptions/{id}/checkins` | Membro Ativo | Registra check-in semanal de evolução |
| `GET` | `/api/v1/member/subscriptions/{id}/checkins` | Membro Ativo | Lista histórico de check-ins da assinatura |
| `POST` | `/api/v1/subscriptions/{id}/media` | Membro Ativo / Admin | Faz upload privado (PDF/JPEG/PNG/WEBP) |
| `GET` | `/api/v1/subscriptions/{id}/media` | Membro Ativo / Admin | Lista mídias com URLs pré-assinadas (15 min) |
| `GET` | `/api/v1/admin/checkins` | `ROLE_ADMIN` | Lista check-ins semanais para avaliação clínica |
| `PATCH` | `/api/v1/admin/checkins/{checkinId}/feedback` | `ROLE_ADMIN` | Adiciona feedback clínico ao check-in |

---

## 👨‍💻 Autor

**Jorge Gabriel Gomes Amparo**
- GitHub: [@Jorge-Gabriel97](https://github.com/Jorge-Gabriel97)
- LinkedIn: [in/jorge-amparo](https://www.linkedin.com/in/jorge-amparo/)
- Portfólio: [wwwjorgegabrielcombr.vercel.app](https://wwwjorgegabrielcombr.vercel.app)
