// Drizzle ORM schema mapping for SQLite
// Mirrors database/schema.sql to allow incremental adoption of ORM

const { sqliteTable, integer, text, real } = require('drizzle-orm/sqlite-core');
const { sql } = require('drizzle-orm');

// patients
const patients = sqliteTable('patients', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name', { length: 100 }).notNull(),
  phone: text('phone', { length: 20 }).notNull(),
  email: text('email', { length: 100 }),
  birthDate: text('birth_date'), // store as ISO string
  cpf: text('cpf', { length: 14 }),
  address: text('address'),
  medicalHistory: text('medical_history'),
  emergencyContact: text('emergency_contact'),
  emergencyPhone: text('emergency_phone'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});

// doctors
const doctors = sqliteTable('doctors', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name', { length: 100 }).notNull(),
  specialty: text('specialty', { length: 50 }).notNull(),
  crm: text('crm', { length: 20 }).notNull(),
  phone: text('phone', { length: 20 }),
  email: text('email', { length: 100 }),
  scheduleStart: text('schedule_start'), // TIME as string
  scheduleEnd: text('schedule_end'),
  consultationDuration: integer('consultation_duration').default(30),
  active: integer('active').default(1),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});

// specialties
const specialties = sqliteTable('specialties', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name', { length: 50 }).notNull(),
  description: text('description'),
  active: integer('active').default(1),
});

// users
const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username', { length: 50 }).notNull(),
  email: text('email', { length: 100 }).notNull(),
  passwordHash: text('password_hash', { length: 255 }).notNull(),
  fullName: text('full_name', { length: 100 }).notNull(),
  role: text('role', { length: 20 }).default('user'),
  active: integer('active').default(1),
  lastLogin: text('last_login'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});

// appointments
const appointments = sqliteTable('appointments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  patientId: integer('patient_id').notNull(),
  doctorId: integer('doctor_id').notNull(),
  appointmentDate: text('appointment_date').notNull(), // DATE as string
  appointmentTime: text('appointment_time').notNull(), // TIME as string
  status: text('status', { length: 20 }).default('agendado'),
  notes: text('notes'),
  symptoms: text('symptoms'),
  diagnosis: text('diagnosis'),
  prescription: text('prescription'),
  followUpDate: text('follow_up_date'),
  consultationFee: real('consultation_fee'),
  paymentStatus: text('payment_status', { length: 20 }).default('pendente'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});

// appointment_history
const appointmentHistory = sqliteTable('appointment_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  appointmentId: integer('appointment_id').notNull(),
  oldStatus: text('old_status'),
  newStatus: text('new_status'),
  oldDate: text('old_date'),
  newDate: text('new_date'),
  oldTime: text('old_time'),
  newTime: text('new_time'),
  reason: text('reason'),
  changedBy: text('changed_by'),
  changedAt: text('changed_at').default(sql`CURRENT_TIMESTAMP`),
});

module.exports = {
  patients,
  doctors,
  specialties,
  users,
  appointments,
  appointmentHistory,
};
