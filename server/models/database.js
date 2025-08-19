const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_DIR = path.join(__dirname, '../../database');
const DB_PATH = path.join(DB_DIR, 'clinica.db');
const SCHEMA_PATH = path.join(DB_DIR, 'schema.sql');

let db;

function ensureDirs() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

function openDb() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) return reject(err);
      resolve(db);
    });
  });
}

function exec(sql) {
  return new Promise((resolve, reject) => {
    db.exec(sql, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

async function seedSchemaIfNeeded() {
  // Always ensure schema and seed are applied (CREATE IF NOT EXISTS / INSERT OR IGNORE)
  if (!fs.existsSync(SCHEMA_PATH)) {
    console.warn('Schema file not found at', SCHEMA_PATH);
    return;
  }
  const sql = fs.readFileSync(SCHEMA_PATH, 'utf-8');
  await exec('PRAGMA foreign_keys = ON;');
  await exec(sql);
}

async function init() {
  ensureDirs();
  await openDb();
  await seedSchemaIfNeeded();
}

function mapAppointmentRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    phone: row.patient_phone,
    email: row.patient_email,
    appointmentDate: row.appointment_date,
    appointmentTime: row.appointment_time,
    doctorId: row.doctor_id,
    doctor: row.doctor_name,
    specialty: row.doctor_specialty,
    status: row.status,
    notes: row.notes
  };
}

async function findOrCreatePatient({ name, phone, email }) {
  if (!name || !phone) throw Object.assign(new Error('Nome e telefone do paciente são obrigatórios'), { status: 400 });
  let patient = await get('SELECT * FROM patients WHERE name = ? AND phone = ?', [name, phone]);
  if (!patient) {
    const res = await run('INSERT INTO patients (name, phone, email) VALUES (?, ?, ?)', [name, phone, email || null]);
    patient = await get('SELECT * FROM patients WHERE id = ?', [res.id]);
  }
  return patient;
}

async function findDoctor({ doctorId, doctorName, specialty }) {
  let doctor = null;
  if (doctorId) {
    doctor = await get('SELECT * FROM doctors WHERE id = ?', [doctorId]);
  } else if (doctorName && specialty) {
    doctor = await get('SELECT * FROM doctors WHERE name = ? AND specialty = ?', [doctorName, specialty]);
    if (!doctor) doctor = await get('SELECT * FROM doctors WHERE name = ?', [doctorName]);
  } else if (doctorName) {
    doctor = await get('SELECT * FROM doctors WHERE name = ?', [doctorName]);
  }
  if (!doctor) throw Object.assign(new Error('Médico não encontrado'), { status: 400 });
  return doctor;
}

module.exports = {
  init,
  db: () => db,
  run,
  get,
  all,
  mapAppointmentRow,
  findOrCreatePatient,
  findDoctor,
};
