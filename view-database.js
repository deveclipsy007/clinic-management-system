const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'database', 'clinica.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco:', err);
    return;
  }
  console.log('✅ Conectado ao banco SQLite');
});

// Listar todas as tabelas
console.log('\n📋 TABELAS NO BANCO:');
db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, tables) => {
  if (err) {
    console.error('Erro ao listar tabelas:', err);
    return;
  }
  
  tables.forEach(table => {
    console.log(`- ${table.name}`);
  });
  
  // Mostrar estrutura das tabelas principais
  console.log('\n🏗️ ESTRUTURA DAS TABELAS:');
  
  // Pacientes
  console.log('\n📋 TABELA: patients');
  db.all("PRAGMA table_info(patients)", (err, columns) => {
    if (err) console.error(err);
    else {
      columns.forEach(col => {
        console.log(`  - ${col.name}: ${col.type} ${col.notnull ? 'NOT NULL' : ''} ${col.pk ? 'PRIMARY KEY' : ''}`);
      });
    }
  });
  
  // Médicos
  console.log('\n👨‍⚕️ TABELA: doctors');
  db.all("PRAGMA table_info(doctors)", (err, columns) => {
    if (err) console.error(err);
    else {
      columns.forEach(col => {
        console.log(`  - ${col.name}: ${col.type} ${col.notnull ? 'NOT NULL' : ''} ${col.pk ? 'PRIMARY KEY' : ''}`);
      });
    }
  });
  
  // Consultas
  console.log('\n📅 TABELA: appointments');
  db.all("PRAGMA table_info(appointments)", (err, columns) => {
    if (err) console.error(err);
    else {
      columns.forEach(col => {
        console.log(`  - ${col.name}: ${col.type} ${col.notnull ? 'NOT NULL' : ''} ${col.pk ? 'PRIMARY KEY' : ''}`);
      });
    }
  });
  
  // Mostrar alguns dados de exemplo
  console.log('\n📊 DADOS DE EXEMPLO:');
  
  // Contar registros
  db.get("SELECT COUNT(*) as count FROM patients", (err, result) => {
    if (err) console.error(err);
    else console.log(`👥 Pacientes: ${result.count}`);
  });
  
  db.get("SELECT COUNT(*) as count FROM doctors", (err, result) => {
    if (err) console.error(err);
    else console.log(`👨‍⚕️ Médicos: ${result.count}`);
  });
  
  db.get("SELECT COUNT(*) as count FROM appointments", (err, result) => {
    if (err) console.error(err);
    else console.log(`📅 Consultas: ${result.count}`);
  });
  
  // Mostrar alguns médicos
  console.log('\n👨‍⚕️ MÉDICOS CADASTRADOS:');
  db.all("SELECT name, specialty, crm FROM doctors LIMIT 5", (err, doctors) => {
    if (err) console.error(err);
    else {
      doctors.forEach(doctor => {
        console.log(`  - ${doctor.name} (${doctor.specialty}) - CRM: ${doctor.crm}`);
      });
    }
  });
  
  // Mostrar algumas consultas
  console.log('\n📅 CONSULTAS RECENTES:');
  db.all(`
    SELECT 
      p.name as patient_name,
      d.name as doctor_name,
      a.appointment_date,
      a.appointment_time,
      a.status
    FROM appointments a
    JOIN patients p ON a.patient_id = p.id
    JOIN doctors d ON a.doctor_id = d.id
    ORDER BY a.appointment_date DESC, a.appointment_time DESC
    LIMIT 5
  `, (err, appointments) => {
    if (err) console.error(err);
    else {
      appointments.forEach(apt => {
        console.log(`  - ${apt.patient_name} → ${apt.doctor_name} em ${apt.appointment_date} às ${apt.appointment_time} (${apt.status})`);
      });
    }
    
    // Fechar conexão
    db.close((err) => {
      if (err) console.error('Erro ao fechar banco:', err);
      else console.log('\n✅ Conexão fechada');
    });
  });
});
