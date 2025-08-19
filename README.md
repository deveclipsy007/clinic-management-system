# Sistema de Gerenciamento de Consultas Clínicas

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green?style=flat&logo=node.js)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.21%2B-blue?style=flat&logo=express)](https://expressjs.com/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.32%2B-brightgreen?style=flat)](https://orm.drizzle.team/)
[![SQLite](https://img.shields.io/badge/SQLite-3%2B-orange?style=flat&logo=sqlite)](https://sqlite.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat)](https://opensource.org/licenses/MIT)
[![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-blue?style=flat&logo=github-actions)](https://github.com/features/actions)

Aplicação web full-stack moderna para gerenciamento de consultas, pacientes e médicos com **ORM Drizzle** integrado e arquitetura pronta para escalar de MVP para enterprise.

## 🚀 Características Principais

- **Backend**: Express.js com arquitetura em camadas
- **ORM**: Drizzle ORM com suporte dual (SQLite atual + PostgreSQL ready)
- **Database**: SQLite (produção) com migrações automáticas
- **Frontend**: Interface responsiva em HTML5/CSS3/JavaScript
- **API REST**: Endpoints completos com paginação e filtros
- **Migrations**: Sistema automatizado de versionamento do schema
- **Testing**: Validação completa de operações CRUD

## 🛠 Stack Tecnológica

| Componente | Tecnologia | Versão |
|------------|------------|--------|
| **Runtime** | Node.js | 18+ |
| **Framework** | Express | 4.21+ |
| **ORM** | Drizzle ORM | 0.32+ |
| **Database** | SQLite / PostgreSQL | - |
| **Migrations** | Drizzle Kit | 0.24+ |
| **Frontend** | Vanilla JS | ES6+ |

---

## Diagramas Mermaid

### 1) Estrutura das Tabelas (DDL simplificado)

```mermaid
classDiagram
  direction LR
  class patients {
    int id PK
    varchar name
    varchar phone
    varchar email
    date birth_date
    varchar cpf UNIQUE
    text address
    text medical_history
    varchar emergency_contact
    varchar emergency_phone
    datetime created_at
    datetime updated_at
  }

  class doctors {
    int id PK
    varchar name
    varchar specialty
    varchar crm UNIQUE
    varchar phone
    varchar email
    time schedule_start
    time schedule_end
    int consultation_duration
    bool active
    datetime created_at
    datetime updated_at
  }

  class specialties {
    int id PK
    varchar name UNIQUE
    text description
    bool active
  }

  class users {
    int id PK
    varchar username UNIQUE
    varchar email UNIQUE
    varchar password_hash
    varchar full_name
    enum role
    bool active
    datetime last_login
    datetime created_at
    datetime updated_at
  }

  class appointments {
    int id PK
    int patient_id FK
    int doctor_id FK
    date appointment_date
    time appointment_time
    enum status
    text notes
    text symptoms
    text diagnosis
    text prescription
    date follow_up_date
    decimal consultation_fee
    enum payment_status
    datetime created_at
    datetime updated_at
    UNIQUE(doctor_id, appointment_date, appointment_time)
  }

  class appointment_history {
    int id PK
    int appointment_id FK
    varchar old_status
    varchar new_status
    date old_date
    date new_date
    time old_time
    time new_time
    text reason
    varchar changed_by
    datetime changed_at
  }
```

### 2) Relacionamento entre Entidades

```mermaid
erDiagram
  PATIENTS ||--o{ APPOINTMENTS : "tem"
  DOCTORS ||--o{ APPOINTMENTS : "realiza"
  APPOINTMENTS ||--o{ APPOINTMENT_HISTORY : "gera"

  PATIENTS {
    INTEGER id PK
    VARCHAR name
    VARCHAR phone
  }
  DOCTORS {
    INTEGER id PK
    VARCHAR name
    VARCHAR specialty
  }
  APPOINTMENTS {
    INTEGER id PK
    INTEGER patient_id FK
    INTEGER doctor_id FK
    DATE appointment_date
    TIME appointment_time
  }
  APPOINTMENT_HISTORY {
    INTEGER id PK
    INTEGER appointment_id FK
  }
```

Notas:
- Views úteis para leitura agregada: `appointment_details`, `today_appointments`, `pending_appointments`, `monthly_stats` (definidas em `database/schema.sql`).

### 3) Arquitetura do Sistema (com ORM Integrado)

```mermaid
flowchart TB
  A[UI: sistema.html + sistema.js] --> B[API REST /api/*]
  B --> C[Routes Layer]
  C --> D[Repository Pattern]
  D --> E[ORM Layer - Drizzle]
  E --> F[(SQLite Database)]
  G[Migrations - Drizzle Kit] --> F
  H[Schema Definition] --> E

  subgraph "Backend Architecture"
    C[server/routes/*.js]
    D[server/db/repos/*.js]
    E[Drizzle ORM + Schema]
    I[server/models/database.js - Legacy Support]
  end

  subgraph "Database Layer"
    F
    G
    H[server/db/schema.js]
  end
```

### 4) Dual Repository Pattern (Coexistência)

```mermaid
flowchart LR
  A[API Routes] --> B{Repository Choice}
  B --> C[SQL Repository - Legacy]
  B --> D[ORM Repository - Drizzle]
  C --> E[SQLite Direct Queries]
  D --> F[Drizzle ORM]
  E --> G[(Database)]
  F --> G
  
  subgraph "Migration Strategy"
    C --> H[Gradual Migration]
    H --> D
  end
```

**Benefícios da Arquitetura Dual:**
- ✅ Migração gradual sem breaking changes
- ✅ Performance comparativa entre abordagens  
- ✅ Rollback strategy integrada
- ✅ Learning curve suave para a equipe

---

## 📦 Instalação e Configuração

### Pré-requisitos
- **Node.js** 18+ (recomendado: 20+)
- **NPM** 9+
- **Git** (para clonar o repositório)
- **SQLite** (incluído com Node.js)

### � Setup Automatizado

**Opção 1: Script de Setup (Recomendado)**
```bash
# Linux/Mac
chmod +x setup.sh
./setup.sh

# Windows PowerShell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\setup.ps1
```

**Opção 2: Setup Manual**
```bash
# 1. Clonar o repositório
git clone https://github.com/SEU_USERNAME/clinic-management-system.git
cd clinic-management-system

# 2. Instalar dependências
npm install

# 3. Configurar ambiente (opcional)
cp .env.example .env

# 4. Gerar migrações (primeira vez)
npm run drizzle:generate

# 5. Aplicar migrações
npm run drizzle:migrate

# 6. Iniciar servidor
npm start

# 7. Abrir no navegador
# http://localhost:3000
```

### 🔧 Setup Rápido (Clone Existente)

```bash
# Se você já tem o projeto clonado
npm install
npm run drizzle:migrate
npm start
```

### 🗂 Estrutura do Projeto

```
project/
├── 📁 server/                 # Backend
│   ├── app.js                 # Express app + routes
│   ├── 📁 db/                 # Database layer
│   │   ├── schema.js          # Drizzle ORM schema
│   │   ├── drizzle.js         # ORM configuration
│   │   ├── client.js          # Legacy adapter
│   │   └── 📁 repos/          # Repository pattern
│   │       ├── appointmentsRepo.js      # SQL queries
│   │       └── appointmentsOrmRepo.js   # ORM implementation
│   ├── 📁 models/             # Legacy database layer
│   │   └── database.js        # SQLite helpers
│   ├── 📁 routes/             # API endpoints
│   │   ├── appointments.js    # /api/appointments
│   │   ├── doctors.js         # /api/doctors
│   │   ├── patients.js        # /api/patients
│   │   ├── stats.js           # /api/stats
│   │   └── users.js           # /api/users
│   └── 📁 middleware/         # Express middleware
├── 📁 database/               # Database files
│   ├── clinica.db             # SQLite database
│   └── schema.sql             # Legacy SQL schema
├── 📁 drizzle/                # Migrations
│   └── 0000_*.sql             # Generated migrations
├── 📁 public/                 # Frontend
│   ├── sistema.html           # Main interface
│   ├── sistema.js             # Frontend logic
│   └── sistema.css            # Styling
├── drizzle.config.js          # Drizzle configuration
└── package.json               # Dependencies & scripts
```

### ⚙️ Scripts Disponíveis

```bash
npm start                    # Iniciar servidor
npm run dev                  # Desenvolvimento com nodemon
npm run drizzle:generate     # Gerar migrações
npm run drizzle:migrate      # Aplicar migrações
```

### 🔧 Configuração Avançada

**Arquivo `.env` (opcional):**
```env
PORT=3000
NODE_ENV=development
DATABASE_URL=./database/clinica.db
```

**Portas alternativas:**
```bash
# Linux/Mac
PORT=3001 npm start

# Windows PowerShell
$env:PORT=3001; npm start

# Windows CMD
set PORT=3001 && npm start
```

---

## 🔌 API Reference

### Endpoints Disponíveis

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/api/appointments` | Listar consultas (paginado + filtros) |
| `POST` | `/api/appointments` | Criar nova consulta |
| `GET` | `/api/appointments/:id` | Buscar consulta por ID |
| `PUT` | `/api/appointments/:id` | Atualizar consulta |
| `DELETE` | `/api/appointments/:id` | Remover consulta |
| `GET` | `/api/doctors` | Listar médicos |
| `POST` | `/api/doctors` | Criar médico |
| `PUT` | `/api/doctors/:id` | Atualizar médico |
| `DELETE` | `/api/doctors/:id` | Remover médico |
| `GET` | `/api/patients` | Listar pacientes |
| `POST` | `/api/patients` | Criar paciente |
| `GET` | `/api/stats` | Estatísticas do sistema |

### 📝 Exemplos de Uso

> **Dica:** Use Postman, Insomnia ou cURL. Exemplos abaixo em PowerShell (Windows).

### 1) Médicos (Doctors)
- Listar com paginação:
  ```powershell
  Invoke-RestMethod -Uri "http://localhost:3000/api/doctors?page=1&limit=5" -Method GET
  ```
- Criar:
  ```powershell
  $body = @{ name="Dr. Teste"; specialty="Clínico"; crm="CRM999"; phone="(11)1111-1111"; email="dr@teste.com" } | ConvertTo-Json
  Invoke-RestMethod -Uri "http://localhost:3000/api/doctors" -Method POST -ContentType "application/json" -Body $body
  ```
- Atualizar:
  ```powershell
  $body = @{ name="Dr. Teste 2"; specialty="Clínico"; crm="CRM999"; phone="(11)2222-2222" } | ConvertTo-Json
  Invoke-RestMethod -Uri "http://localhost:3000/api/doctors/1" -Method PUT -ContentType "application/json" -Body $body
  ```
- Deletar:
  ```powershell
  Invoke-RestMethod -Uri "http://localhost:3000/api/doctors/1" -Method DELETE
  ```

### 2) Pacientes (Patients)
- Listar com paginação:
  ```powershell
  Invoke-RestMethod -Uri "http://localhost:3000/api/patients?page=1&limit=5" -Method GET
  ```
- Criar:
  ```powershell
  $body = @{ name="Ana Souza"; phone="(11)98765-0000"; email="ana@ex.com" } | ConvertTo-Json
  Invoke-RestMethod -Uri "http://localhost:3000/api/patients" -Method POST -ContentType "application/json" -Body $body
  ```

### 3) Consultas (Appointments)
- Buscar (com paginação e filtro rápido):
  ```powershell
  Invoke-RestMethod -Uri "http://localhost:3000/api/appointments?q=ana&date=2025-08-25&page=1&limit=10" -Method GET
  ```
- Criar (auto‑cria paciente se não existir; busca médico por id/nome+especialidade):
  ```powershell
  $body = @{
    patientName="Ana Souza"; phone="(11)98765-0000"; email="ana@ex.com";
    appointmentDate="2025-08-25"; appointmentTime="10:00";
    doctorId=1; status="agendado"; notes="Primeira consulta"
  } | ConvertTo-Json
  Invoke-RestMethod -Uri "http://localhost:3000/api/appointments" -Method POST -ContentType "application/json" -Body $body
  ```
- Ler por ID:
  ```powershell
  Invoke-RestMethod -Uri "http://localhost:3000/api/appointments/1" -Method GET
  ```
- Atualizar:
  ```powershell
  $body = @{
    patientName="Ana Souza"; phone="(11)98765-0000"; email="ana@ex.com";
    appointmentDate="2025-08-25"; appointmentTime="11:00";
    doctorId=1; status="agendado"; notes="Remarcada"
  } | ConvertTo-Json
  Invoke-RestMethod -Uri "http://localhost:3000/api/appointments/1" -Method PUT -ContentType "application/json" -Body $body
  ```
- Remover:
  ```powershell
  Invoke-RestMethod -Uri "http://localhost:3000/api/appointments/1" -Method DELETE
  ```

---

## 🔧 ORM e Migrações

### Trabalhando com Drizzle

```bash
# Gerar nova migração após alterar schema
npm run drizzle:generate

# Aplicar migrações pendentes  
npm run drizzle:migrate

# Ver status das migrações
npx drizzle-kit status
```

### Schema Evolution
O projeto suporta **dual-mode**: tanto SQL direto quanto Drizzle ORM.

**Arquivos importantes:**
- `server/db/schema.js` - Schema Drizzle (source of truth)
- `database/schema.sql` - Legacy SQL schema  
- `drizzle/` - Arquivos de migração versionados

## 🚀 Próximos Passos

### Roadmap de Evolução

1. **Migração PostgreSQL** 🐘
   - Trocar SQLite por PostgreSQL para produção
   - Connection pooling para alta concorrência
   - Performance otimizada para grandes volumes

2. **TypeScript Migration** 📝
   - Type safety completo com Drizzle
   - Melhor Developer Experience
   - Validação automática de schemas

3. **Advanced Features** ⚡
   - Authentication & Authorization
   - Real-time notifications
   - File uploads & storage
   - Advanced reporting & analytics

### Performance e Escalabilidade

- **Current**: SQLite - ideal para MVPs até 100k registros
- **Next**: PostgreSQL - preparado para milhões de registros  
- **Future**: Microservices + caching + CDN

## 📚 Recursos Adicionais

- [Drizzle ORM Docs](https://orm.drizzle.team/)
- [Express.js Guide](https://expressjs.com/)
- [SQLite Documentation](https://sqlite.org/docs.html)

## 🐛 Solução de Problemas

### Problemas Comuns

**Porta ocupada (EADDRINUSE)**
```bash
# Verificar processos na porta 3000
netstat -ano | findstr :3000

# Matar processo (Windows)
taskkill /PID <PID> /F

# Ou usar porta alternativa
PORT=3001 npm start
```

**Banco não atualiza**
- Verificar `database/clinica.db` existe
- Conferir logs de inicialização
- Recriar banco: deletar arquivo `.db` e reiniciar

**Migrações falhando**
```bash
# Reset do estado das migrações
rm -rf drizzle/
npm run drizzle:generate
```

### Validação de Regras de Negócio

- ✅ **Horário único**: Médico não pode ter 2 consultas no mesmo horário
- ✅ **CRM único**: Cada médico tem CRM exclusivo
- ✅ **Auto-criação**: Pacientes são criados automaticamente se não existirem
- ✅ **Soft validation**: Campos opcionais permitem cadastros rápidos

## 🤝 Contribuindo

Contribuições são muito bem-vindas! Este projeto segue as melhores práticas de desenvolvimento colaborativo.

### Como Contribuir
1. **Fork** o repositório
2. **Clone** seu fork: `git clone https://github.com/SEU_USERNAME/clinic-management-system.git`
3. **Crie** uma branch: `git checkout -b feature/nova-funcionalidade`
4. **Faça** suas mudanças e **teste** localmente
5. **Commit**: `git commit -m "feat: adicionar nova funcionalidade"`
6. **Push**: `git push origin feature/nova-funcionalidade`
7. **Abra** um Pull Request

### Tipos de Contribuição
- 🐛 **Bug reports** - Encontrou um problema? Reporte!
- ✨ **Features** - Ideias para melhorar o sistema
- 📚 **Documentação** - Melhorias na documentação
- 🧪 **Testes** - Adicionar ou melhorar testes
- 🎨 **UI/UX** - Melhorias na interface

Leia o [Guia de Contribuição](CONTRIBUTING.md) para detalhes completos.

## 📄 Licença

MIT License - veja [LICENSE](LICENSE) para detalhes.

---

**🎯 Sistema pronto para produção com arquitetura escalável e ORM integrado!**
