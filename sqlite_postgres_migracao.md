# Guia de Correlação entre SQLite e PostgreSQL (com Supabase e Neon)

Este documento explica de forma clara como iniciar um projeto em **SQLite** e depois migrar para **PostgreSQL**, utilizando plataformas modernas como **Supabase** ou **Neon**.

---

## 🏗️ Por que começar com SQLite?
- **Simplicidade**: não precisa de servidor dedicado, é apenas um arquivo `.db`.  
- **Velocidade**: ótimo para prototipar e testar ideias.  
- **Desenvolvimento local**: roda direto no seu ambiente sem complicação.  
- **Custo zero**: ideal para validar o projeto antes de investir em infraestrutura.

Limitações do SQLite:
- Não é feito para muitos usuários simultâneos.  
- Um único escritor por vez (apesar do **WAL** melhorar).  
- Sem recursos avançados de governança e escalabilidade.  

---

## 🏢 Por que migrar para PostgreSQL?
- **Escalabilidade**: suporta milhares de conexões e alto volume de dados.  
- **Recursos avançados**: JSONB, RLS (Row Level Security), triggers, funções.  
- **Confiabilidade**: replicação, backup e alta disponibilidade.  
- **Ecossistema**: Supabase, Neon, RDS, entre outros serviços.  

---

## 🔄 Correlação entre SQLite e PostgreSQL

### 1. **Tipos de dados**
- `INTEGER` → `INTEGER` (igual)  
- `TEXT` → `TEXT` (igual)  
- `REAL` → `DOUBLE PRECISION` ou `NUMERIC`  
- `BOOLEAN` → `BOOLEAN` (em SQLite é 0/1, no PG é tipo real)  
- `DATETIME` → `TIMESTAMP WITH TIME ZONE (timestamptz)`

### 2. **Chaves primárias**
- SQLite aceita `INTEGER PRIMARY KEY AUTOINCREMENT`.  
- No PG, prefira `UUID DEFAULT gen_random_uuid()`.  
- **Dica**: use **UUID/ULID** desde o início, mesmo no SQLite.

### 3. **Constraints e FKs**
- SQLite só aplica se `PRAGMA foreign_keys = ON`.  
- PG aplica sempre, com suporte mais completo.  

### 4. **JSON**
- SQLite tem suporte limitado via `TEXT`.  
- PG possui `JSON` e `JSONB` com índices GIN para performance.  

### 5. **Escopo multi-tenant**
- Em ambos: adicione `tenant_id` nas tabelas.  
- No PG: ative **RLS** para segurança nativa por tenant.

---

## ☁️ Usando Supabase ou Neon

### **Supabase**
- É um **backend as a service** completo: banco (Postgres), autenticação, storage, edge functions.  
- Ideal se você quer **um Firebase open-source**.  
- Bom para apps SaaS multi-tenant.

### **Neon**
- É **Postgres serverless**.  
- Tem **branching de banco** (como Git), ótimo para testes e feature flags.  
- Escala automaticamente, você só paga pelo uso.  

---

## 🚀 Passo a Passo de Migração

1. **No desenvolvimento (SQLite)**:
   - Use **Drizzle ou Prisma** com `provider = sqlite`.  
   - Ative WAL (`PRAGMA journal_mode=WAL;`).  
   - Modele com tipos comuns (TEXT, INTEGER, BOOLEAN, TIMESTAMP).  

2. **Prepara para migração**:
   - IDs como **UUID/ULID**.  
   - Datas sempre em **UTC**.  
   - Escreva **migrações versionadas** (drizzle-kit ou prisma migrate).  

3. **Exportar dados do SQLite**:
   - `sqlite3 mydb.db .dump > dump.sql`  
   - Ou exporte para **CSV/NDJSON** por tabela.  

4. **Importar no PostgreSQL** (Supabase/Neon):
   - Crie instância no painel.  
   - Rode migrações no PG.  
   - Importe os dados com `psql`, CSV (`COPY`) ou ferramentas do Supabase/Neon.  

5. **Trocar a conexão no app**:
   - Alterar `DATABASE_URL` de SQLite para PostgreSQL.  
   - Rodar testes automáticos.  

6. **Validação**:
   - Conferir `rowcount` por tabela.  
   - Validar integridade de FKs.  
   - Testar queries principais de negócio.  

---

## ✅ Melhores Práticas
- Sempre versionar migrations no Git.  
- Testar em **dois dialetos** (SQLite e PG) no CI.  
- Manter **scripts de export/import** documentados.  
- No PG, usar **RLS** para multi-tenant.  
- Monitorar índices e queries lentas no PG.  

---

## 🌟 Em resumo
- **SQLite** é a caixa de brinquedos pequena para começar rápido.  
- **PostgreSQL** (via Supabase ou Neon) é o armário grande e robusto para quando o jogo ficar sério.  
- Com ORM (Drizzle/Prisma), migrações e boas práticas (UUID, UTC, migrations versionadas), a troca é apenas mudar a `DATABASE_URL` e importar os dados.

