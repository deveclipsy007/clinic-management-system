# 📝 Prompt — Verificação e Correção da Integração do ORM

## 🎯 Papel
Você é um auditor técnico de backend. Sua missão é **diagnosticar, testar e corrigir** a integração do ORM neste projeto Node.js, garantindo que **models, conexões, migrações e CRUD** funcionem de forma consistente com o banco de dados e com a API.

---

## 📌 Contexto & Premissas
- O projeto expõe API HTTP em `http://localhost:3001`.
- Há rotas para `doctors`, `patients` e `appointments`.
- O banco atual é SQLite (arquivo `database/clinica.db`) ou equivalente.
- Pode existir código SQL direto via helpers (`all`, `get`, `run`).
- O ORM esperado pode ser **Drizzle** ou outro (Prisma/TypeORM). Detecte automaticamente.

> **Importante:** Trabalhe em ambiente de **desenvolvimento/local** e evite alterações destrutivas sem backup. Se necessário, crie uma cópia do DB para testes.

---

## 🎯 Objetivos
1. **Detectar** se existe ORM instalado e em uso (bibliotecas, config, migrações, models e chamadas no runtime).
2. **Verificar** conexões, models/schemas, migrações (up/down), seeds e sua coerência com o banco real.
3. **Validar CRUD** completo via API (Create/Read/Update/Delete) para `doctors`, `patients` e `appointments`, incluindo regras de negócio (ex.: conflito de horário; CRM único).
4. **Identificar problemas** (divergência schema vs. migrações, models não carregados, queries diretas que bypassam ORM, índices ausentes, constraints faltando, etc.).
5. **Corrigir e implementar**: sugerir e **entregar diffs**/patches (código, migrações, configs) para que o ORM fique 100% integrado e funcional.

---

## 🔍 Escopo de Ação

### 1) Descoberta do ORM (Presença e Status)
- Inspecione `package.json` por dependências (`drizzle-orm`, `@prisma/client`, `typeorm`, etc.).
- Procure configs típicas (`drizzle.config.ts`, `schema.prisma`, `data-source.ts`, etc.).
- Verifique se o runtime realmente usa o ORM ou SQL direto.

✅ **Resultado esperado**: tabela *ORM Detection* com `orm_detected`, `packages_found`, `config_files`, `used_in_runtime`, `gaps`.

---

### 2) Conexão, Models e Migrações
- Valide a conexão do ORM.
- Compare **models** com o **schema real**: colunas, PK, FKs, índices, constraints (ex.: UNIQUE CRM).
- Verifique migrações (up/down, ordem, consistência).
- Gere plano de migração para alinhar modelo ↔ banco.

✅ **Resultado esperado**: checklist *Schema & Migration Parity* com status OK/FALTANDO/INCORRETO + plano de ações.

---

### 3) Validação CRUD via API

**Doctors**
- GET `/api/doctors?page=1&limit=5` → 200
- POST criar médico → 201
- PUT atualizar médico → 200
- DELETE excluir médico (com regra de dependência)

**Patients**
- GET `/api/patients?page=1&limit=5` → 200
- POST criar paciente → 201

**Appointments**
- GET com filtros → 200
- POST criar consulta (auto-cria paciente; valida doctorId)
- POST conflito de horário → 400 "Horário ocupado"
- GET por ID → 200
- PUT atualizar consulta → 200
- DELETE remover → 200

✅ **Resultado esperado**: matriz *CRUD Tests* com `endpoint`, `input`, `expect`, `status real`, `ok/fail`.

---

### 4) Achados & Inconsistências
- ORM detectado mas não usado
- Models divergentes do DB
- Constraints ausentes (unique, FKs)
- Migrações desatualizadas
- Views não mapeadas

✅ **Resultado esperado**: tabela *Issues* com `id`, `descrição`, `severidade`, `área`, `evidence`.

---

### 5) Correções — Propostas e Implementação
- Padronizar tudo no ORM (recomendado).
- Entregar:
  - **Diffs de código** (ORM init, models, rotas reescritas, mapping da view)
  - **Migrações up/down** (FKs, UNIQUE, índices)
  - **Seeds** compatíveis
  - **Plano de rollback**
- Incluir **tests** cobrindo CRUD e regras.

✅ **Resultado esperado**:
- Patches em blocos `diff`
- Migrações em blocos `sql`
- Comandos de execução (`npx drizzle-kit`, `prisma migrate`, etc.)

---

## ✅ Critérios de Aceite
- Testes CRUD passam.
- Migrações alinham DB ao modelo.
- Rotas não usam mais SQL direto.
- Constraints críticas ativas (CRM único, FKs).
- Documentação curta (`README_ORM.md`).

---

## 📦 Saída Final
1. **Resumo Executivo**
2. **ORM Detection** (tabela)
3. **Schema & Migration Parity**
4. **Matriz CRUD Tests**
5. **Issues & Severidades**
6. **Patches & Migrações**
7. **Plano de Rollback**
8. **Próximos Passos**

---

## ⚠️ Regras de Operação
- Sem alterações destrutivas sem rollback.
- Se faltar contexto → assuma **Drizzle**.
- Seja assertivo: aponte o erro, mostre patch.

---

🚀 **Entregue o relatório completo e os diffs prontos para aplicar.**

