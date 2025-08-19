# 🐘 Guia Completo: Migração PostgreSQL + ORM

## 📋 Visão Geral

Este guia detalha como migrar o sistema atual (SQLite + Drizzle ORM) para PostgreSQL, mantendo toda a funcionalidade e preparando para escalabilidade.

---

## 1. 🔄 Migração para PostgreSQL

### 1.1 Configuração da Conexão

**Arquivo: `server/db/postgres.js` (NOVO)**
```javascript
const { drizzle } = require('drizzle-orm/postgres-js');
const postgres = require('postgres');
const path = require('path');
const schema = require('./schema');

const connectionString = process.env.DATABASE_URL || 
  'postgresql://user:password@localhost:5432/clinica_db';

const sql = postgres(connectionString, {
  ssl: process.env.NODE_ENV === 'production' ? 'require' : false,
  max: 20, // connection pool
  idle_timeout: 20,
  connect_timeout: 10,
});

const db = drizzle(sql, { schema });

module.exports = { db, sql, schema };
```

**Atualizar `drizzle.config.js`:**
```javascript
export default defineConfig({
  schema: "./server/db/schema.js",
  out: "./drizzle",
  dialect: "postgresql", // ← Mudança principal
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
  verbose: true,
  strict: true,
});
```

### 1.2 Adaptação do Schema

**Arquivo: `server/db/schema-postgres.js` (NOVO)**
```javascript
const { pgTable, serial, varchar, text, timestamp, integer, decimal, boolean } = require('drizzle-orm/pg-core');
const { sql } = require('drizzle-orm');

// Patients - PostgreSQL version
const patients = pgTable('patients', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  phone: varchar('phone', { length: 20 }).notNull(),
  email: varchar('email', { length: 100 }),
  birthDate: timestamp('birth_date'),
  cpf: varchar('cpf', { length: 14 }).unique(),
  address: text('address'),
  medicalHistory: text('medical_history'),
  emergencyContact: varchar('emergency_contact', { length: 100 }),
  emergencyPhone: varchar('emergency_phone', { length: 20 }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Doctors - PostgreSQL version  
const doctors = pgTable('doctors', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  specialty: varchar('specialty', { length: 50 }).notNull(),
  crm: varchar('crm', { length: 20 }).notNull().unique(),
  phone: varchar('phone', { length: 20 }),
  email: varchar('email', { length: 100 }),
  scheduleStart: varchar('schedule_start', { length: 5 }).default('08:00'),
  scheduleEnd: varchar('schedule_end', { length: 5 }).default('18:00'),
  consultationDuration: integer('consultation_duration').default(30),
  active: boolean('active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Appointments - PostgreSQL version
const appointments = pgTable('appointments', {
  id: serial('id').primaryKey(),
  patientId: integer('patient_id').notNull().references(() => patients.id),
  doctorId: integer('doctor_id').notNull().references(() => doctors.id),
  appointmentDate: timestamp('appointment_date').notNull(),
  appointmentTime: varchar('appointment_time', { length: 5 }).notNull(),
  status: varchar('status', { length: 20 }).default('agendado'),
  notes: text('notes'),
  symptoms: text('symptoms'),
  diagnosis: text('diagnosis'),
  prescription: text('prescription'),
  followUpDate: timestamp('follow_up_date'),
  consultationFee: decimal('consultation_fee', { precision: 10, scale: 2 }),
  paymentStatus: varchar('payment_status', { length: 20 }).default('pendente'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

module.exports = { patients, doctors, appointments };
```

### 1.3 Script de Migração

**Arquivo: `scripts/migrate-to-postgres.js` (NOVO)**
```javascript
const sqlite3 = require('sqlite3');
const postgres = require('postgres');
const path = require('path');

const sqliteDb = path.join(__dirname, '../database/clinica.db');
const pgConnectionString = process.env.DATABASE_URL;

async function migrateData() {
  console.log('🔄 Iniciando migração SQLite → PostgreSQL...');
  
  // Conectar aos bancos
  const sqlite = new sqlite3.Database(sqliteDb);
  const sql = postgres(pgConnectionString);
  
  try {
    // 1. Migrar Pacientes
    console.log('📋 Migrando pacientes...');
    const patients = await queryAsync(sqlite, 'SELECT * FROM patients');
    for (const patient of patients) {
      await sql`INSERT INTO patients ${sql(patient)}`;
    }
    console.log(`✅ ${patients.length} pacientes migrados`);
    
    // 2. Migrar Médicos
    console.log('👨‍⚕️ Migrando médicos...');
    const doctors = await queryAsync(sqlite, 'SELECT * FROM doctors');
    for (const doctor of doctors) {
      await sql`INSERT INTO doctors ${sql(doctor)}`;
    }
    console.log(`✅ ${doctors.length} médicos migrados`);
    
    // 3. Migrar Consultas
    console.log('📅 Migrando consultas...');
    const appointments = await queryAsync(sqlite, 'SELECT * FROM appointments');
    for (const appointment of appointments) {
      await sql`INSERT INTO appointments ${sql(appointment)}`;
    }
    console.log(`✅ ${appointments.length} consultas migradas`);
    
    console.log('🎉 Migração concluída com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro na migração:', error);
  } finally {
    sqlite.close();
    await sql.end();
  }
}

function queryAsync(db, query) {
  return new Promise((resolve, reject) => {
    db.all(query, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Executar se chamado diretamente
if (require.main === module) {
  migrateData();
}

module.exports = { migrateData };
```

---

## 2. 📋 Checklist Fundamental PostgreSQL

### 2.1 Configuração Inicial ✅

```bash
# Instalar dependências
npm install postgres drizzle-orm@latest

# Configurar variáveis de ambiente
echo "DATABASE_URL=postgresql://user:password@localhost:5432/clinica_db" >> .env
echo "NODE_ENV=development" >> .env

# Gerar migrações PostgreSQL
npx drizzle-kit generate --config=drizzle.config.js

# Aplicar migrações
npx drizzle-kit migrate --config=drizzle.config.js
```

### 2.2 Schema e Índices

```sql
-- Script: database/postgres-indexes.sql
-- Índices para performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_patients_name_gin 
  ON patients USING gin(to_tsvector('portuguese', name));

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_appointments_date_doctor 
  ON appointments(appointment_date, doctor_id);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_appointments_status 
  ON appointments(status) WHERE status IN ('agendado', 'realizado');

-- Constraints adicionais
ALTER TABLE appointments ADD CONSTRAINT unique_doctor_datetime 
  UNIQUE(doctor_id, appointment_date, appointment_time);

-- Triggers para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_patients_updated_at BEFORE UPDATE
  ON patients FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_doctors_updated_at BEFORE UPDATE
  ON doctors FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE
  ON appointments FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
```

### 2.3 Backup e Segurança

**Arquivo: `scripts/backup-postgres.sh` (NOVO)**
```bash
#!/bin/bash
# Script de backup automático PostgreSQL

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/clinica"
DB_NAME="clinica_db"

# Criar diretório se não existir
mkdir -p $BACKUP_DIR

# Backup completo
pg_dump -h localhost -U user -d $DB_NAME \
  --no-password \
  --verbose \
  --format=custom \
  --file="$BACKUP_DIR/clinica_backup_$DATE.dump"

# Manter apenas backups dos últimos 7 dias
find $BACKUP_DIR -name "clinica_backup_*.dump" -mtime +7 -delete

echo "✅ Backup concluído: clinica_backup_$DATE.dump"
```

### 2.4 Connection Pooling

**Arquivo: `server/db/pool.js` (NOVO)**
```javascript
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,                    // máximo de conexões
  idleTimeoutMillis: 30000,   // timeout para conexões idle
  connectionTimeoutMillis: 2000, // timeout para conectar
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Health check
pool.on('connect', (client) => {
  console.log('🔗 Nova conexão PostgreSQL estabelecida');
});

pool.on('error', (err) => {
  console.error('❌ Erro na conexão PostgreSQL:', err);
});

module.exports = pool;
```

---

## 3. 🔒 Segurança e Otimização

### 3.1 Configurações de Segurança

**Arquivo: `server/middleware/security.js` (NOVO)**
```javascript
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por IP
  message: 'Muitas tentativas. Tente novamente em 15 minutos.',
});

// Validação de input
function validateInput(req, res, next) {
  // Sanitizar inputs para prevenir SQL injection
  for (const key in req.body) {
    if (typeof req.body[key] === 'string') {
      req.body[key] = req.body[key].trim();
      // Remover caracteres perigosos
      req.body[key] = req.body[key].replace(/[<>'"]/g, '');
    }
  }
  next();
}

module.exports = { limiter, validateInput, helmet };
```

### 3.2 Logging e Auditoria

**Arquivo: `server/middleware/audit.js` (NOVO)**
```javascript
const winston = require('winston');

// Configurar logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

// Middleware de auditoria
function auditMiddleware(req, res, next) {
  const startTime = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logger.info({
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration,
      userAgent: req.get('User-Agent'),
      ip: req.ip
    });
  });
  
  next();
}

module.exports = { logger, auditMiddleware };
```

---

## 4. 🚀 MVP e Escalabilidade

### 4.1 Configuração para MVP

**Arquivo: `server/config/environments.js` (NOVO)**
```javascript
const environments = {
  development: {
    database: {
      url: process.env.DATABASE_URL || 'postgresql://localhost:5432/clinica_dev',
      pool: { min: 2, max: 10 }
    },
    logging: true,
    cache: false
  },
  
  production: {
    database: {
      url: process.env.DATABASE_URL,
      pool: { min: 5, max: 30 }
    },
    logging: false,
    cache: true,
    ssl: { rejectUnauthorized: false }
  },
  
  test: {
    database: {
      url: process.env.TEST_DATABASE_URL || 'postgresql://localhost:5432/clinica_test',
      pool: { min: 1, max: 5 }
    },
    logging: false
  }
};

module.exports = environments[process.env.NODE_ENV || 'development'];
```

### 4.2 Performance Monitoring

**Arquivo: `server/middleware/monitoring.js` (NOVO)**
```javascript
const prometheus = require('prom-client');

// Métricas customizadas
const httpDuration = new prometheus.Histogram({
  name: 'http_request_duration_ms',
  help: 'Duration of HTTP requests in ms',
  labelNames: ['method', 'route', 'status_code']
});

const dbQueryDuration = new prometheus.Histogram({
  name: 'db_query_duration_ms',
  help: 'Database query duration in ms',
  labelNames: ['query_type']
});

// Middleware de monitoring
function monitoringMiddleware(req, res, next) {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    httpDuration
      .labels(req.method, req.route?.path || req.path, res.statusCode)
      .observe(duration);
  });
  
  next();
}

module.exports = { 
  monitoringMiddleware, 
  httpDuration, 
  dbQueryDuration,
  register: prometheus.register 
};
```

---

## 5. 📊 Plano de Implementação

### Fase 1: Preparação (Semana 1)
- [ ] Configurar PostgreSQL local
- [ ] Adaptar schema para PostgreSQL
- [ ] Implementar connection pooling
- [ ] Criar scripts de migração

### Fase 2: Migração (Semana 2)
- [ ] Testar migração em ambiente de desenvolvimento
- [ ] Validar integridade dos dados
- [ ] Implementar rollback strategy
- [ ] Testes de performance comparativa

### Fase 3: Produção (Semana 3)
- [ ] Deploy em ambiente de staging
- [ ] Configurar backups automáticos
- [ ] Implementar monitoring
- [ ] Go-live com rollback preparado

### Fase 4: Otimização (Semana 4+)
- [ ] Análise de performance
- [ ] Otimização de queries
- [ ] Implementar caching
- [ ] Documentação final

---

## 6. 🎯 Comandos Úteis

```bash
# Gerar nova migração PostgreSQL
npx drizzle-kit generate --config=drizzle.config.js

# Aplicar migrações
npx drizzle-kit migrate --config=drizzle.config.js

# Verificar status das migrações  
npx drizzle-kit status --config=drizzle.config.js

# Migrar dados do SQLite
node scripts/migrate-to-postgres.js

# Backup manual
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Restaurar backup
psql $DATABASE_URL < backup_20241220.sql

# Verificar conexões ativas
psql $DATABASE_URL -c "SELECT count(*) FROM pg_stat_activity;"
```

---

## ✅ Benefícios Alcançados

### Para MVP:
- ✅ **Desenvolvimento rápido** com ORM abstraindo SQL
- ✅ **Prototipagem ágil** com modelos flexíveis  
- ✅ **Deployment simplificado** entre ambientes
- ✅ **Validação automática** de dados

### Para Escalabilidade:
- ✅ **Performance PostgreSQL** para grandes volumes
- ✅ **Índices otimizados** para queries frequentes
- ✅ **Connection pooling** para alta concorrência
- ✅ **Monitoramento integrado** para observabilidade
- ✅ **Backup automático** para continuidade do negócio

**🎉 Sistema preparado para crescer de MVP a aplicação enterprise!**