# Guia Prático de Modelagem de Banco de Dados

Este documento traz uma visão clara e prática sobre como modelar o banco de dados do seu aplicativo, começando com **SQLite** e evoluindo para **PostgreSQL**, sem comprometer modularidade, desempenho ou simplicidade.

---

## 🎯 Objetivos da Modelagem

1. **Modularidade**: separar bem as responsabilidades para evitar dores futuras.  
2. **Eficiência**: projetar com índices e padrões que favorecem desempenho.  
3. **Simplicidade**: schema fácil de manter e entender.  
4. **Melhores práticas**: seguir fundamentos sólidos de modelagem de dados.  

---

## 🔑 Fundamentos Essenciais

- **Entidades, atributos e relacionamentos (ERD)**: mapeie quem são as entidades principais, seus atributos e como elas se relacionam.  
- **Chaves**:
  - **Primárias**: use **UUID/ULID** desde o início (evita dor ao migrar).  
  - **Estrangeiras**: sempre que possível, garanta integridade com FKs.  
- **Normalização (até 3NF/BCNF)**: elimine redundância, mantenha integridade e evite anomalias de update/insert/delete.  
- **Índices**: crie para FKs e colunas usadas em filtros/join.  
- **Datas e fusos**: sempre em **UTC** no banco. No front, converta para o fuso local.  
- **Multi-tenant**: inclua `tenant_id` em todas as tabelas de negócio.  
- **Auditoria**: sempre tenha logs de eventos (eventos de usuário, jobs, erros).  

---

## 🏗️ Arquitetura Modular

### 1. **Core (Identidade e Acesso)**
- `tenants`  
- `users`  
- `roles`, `permissions`, `user_roles`, `role_permissions`

**Regras**: UUID como PK, unique constraints (email, etc.), timestamps (`created_at`, `updated_at`).

### 2. **Domínio de Negócio (exemplo: Vendas)**
- `products`  
- `orders`  
- `order_items`  
- `status_codes` (para controlar estados com consistência)

### 3. **Eventos & Auditoria**
- `event_log (id, actor_id, entity_type, entity_id, event_type, payload, created_at)`

### 4. **Observabilidade**
- `job_runs`, `webhook_logs`, `error_logs`

---

## ⚡ Heurísticas de Desempenho

- **SQLite**: use **WAL** (`PRAGMA journal_mode=WAL;`) para leitura concorrente.  
- **Índices mínimos**: FKs, colunas de busca e constraints únicas.  
- **Planejamento por query**: valide seu schema contra as **10 queries mais críticas**.  
- **Denormalização consciente**: apenas quando realmente necessário.  

---

## 🛠️ Simplicidade Prática

- **ORM desde o início** (Drizzle ou Prisma).  
- **Tipos mínimos comuns**: TEXT, INTEGER, BOOLEAN, DATE.  
- **Módulo `db/` único** para expor repositórios (abstração limpa).  
- **Seeds idempotentes**: podem rodar várias vezes sem duplicar dados.  
- **Scripts de export/import**: CSV ou NDJSON para migração entre SQLite e PG.  
- **Testes em dois dialetos**: garanta compatibilidade já na fase inicial.  

---

## 📐 Modelo de Referência (Esqueleto)

### Core
- `tenants (id)`  
- `users (id, tenant_id, email, …)`  
- `roles`, `permissions`, `user_roles`, `role_permissions`

### Domínio (Vendas)
- `products (id, tenant_id, …)`  
- `orders (id, tenant_id, customer_id, status_id, …)`  
- `order_items (id, order_id, product_id, qty, price)`  
- `status_codes (id, domain, code, label)`

### Suporte
- `event_log`  
- `webhook_logs`  
- `job_runs`

---

## 📚 Tutoriais e Leituras Recomendadas

- **Designing Data-Intensive Applications** – Kleppmann (fundamentos modernos).  
- **Database Design for Mere Mortals** – Hernandez (fundamentos relacionais).  
- **Documentação oficial PostgreSQL** (o que o PG faz de verdade).  
- **Resumo de normalização** (até 3NF/BCNF).  

---

## 🛠️ Ferramentas Úteis

- **dbdiagram.io** – modelagem ERD em DBML (texto → diagrama).  
- **Prisma ou Drizzle** – ORM com migrações portáveis.  
- **Supabase / Neon / pgAdmin** – PostgreSQL em nuvem para testar cedo.  

---

## 🤖 Perguntas Poderosas para IA

1. Liste entidades, atributos e FKs para o meu domínio X.  
2. Modele em 3NF e sugira onde faz sentido denormalizar.  
3. Sugira índices com base nessas queries reais.  
4. Crie migrações equivalentes em SQLite e PG (Drizzle/Prisma).  
5. Proponha estrutura de auditoria com `event_log`.  
6. Sugira estratégias de criptografia e RLS no PG.  

---

## 🚀 Roadmap Prático

1. Mapeie **10 casos de uso e 10 queries principais**.  
2. Desenhe o ERD (dbdiagram).  
3. Modele em 3NF, documentando exceções.  
4. Implemente com ORM + migrações.  
5. Ative WAL e crie índices.  
6. Teste em PostgreSQL cedo (Neon/Supabase).  
7. Automatize export/import com validações (rowcount, chaves órfãs, tempo médio das queries).  

---

## 📌 Em uma frase
**Modele por módulos, normalize até 3NF, padronize UUID + UTC, e use ORM + migrações desde o início.** Assim, sua migração para PostgreSQL será apenas mudar `DATABASE_URL` + aplicar migrações — sem retrabalho estrutural.

