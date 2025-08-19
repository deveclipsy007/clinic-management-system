const { eq, like, and, or, count } = require('drizzle-orm');
const { db, schema } = require('../drizzle');

const { patients, doctors, appointments } = schema;

function mapAppointmentRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    patientId: row.patientId,
    patientName: row.patient?.name,
    phone: row.patient?.phone,
    email: row.patient?.email,
    appointmentDate: row.appointmentDate,
    appointmentTime: row.appointmentTime,
    doctorId: row.doctorId,
    doctor: row.doctor?.name,
    specialty: row.doctor?.specialty,
    status: row.status,
    notes: row.notes,
  };
}

async function findOrCreatePatient({ name, phone, email }) {
  if (!name || !phone) {
    const err = new Error('Nome e telefone do paciente são obrigatórios');
    err.status = 400;
    throw err;
  }
  
  let patient = await db.select().from(patients)
    .where(and(eq(patients.name, name), eq(patients.phone, phone)))
    .limit(1);
    
  if (patient.length === 0) {
    const result = await db.insert(patients)
      .values({ name, phone, email: email || null })
      .returning();
    patient = result;
  }
  
  return patient[0];
}

async function findDoctor({ doctorId, doctorName, specialty }) {
  let doctor = null;
  
  if (doctorId) {
    const result = await db.select().from(doctors)
      .where(eq(doctors.id, doctorId))
      .limit(1);
    doctor = result[0];
  } else if (doctorName && specialty) {
    const result = await db.select().from(doctors)
      .where(and(eq(doctors.name, doctorName), eq(doctors.specialty, specialty)))
      .limit(1);
    doctor = result[0];
    
    if (!doctor) {
      const fallback = await db.select().from(doctors)
        .where(eq(doctors.name, doctorName))
        .limit(1);
      doctor = fallback[0];
    }
  } else if (doctorName) {
    const result = await db.select().from(doctors)
      .where(eq(doctors.name, doctorName))
      .limit(1);
    doctor = result[0];
  }
  
  if (!doctor) {
    const err = new Error('Médico não encontrado');
    err.status = 400;
    throw err;
  }
  
  return doctor;
}

async function countFiltered({ q, date }) {
  const conditions = [];
  
  if (q) {
    conditions.push(
      or(
        like(patients.name, `%${q}%`),
        like(doctors.name, `%${q}%`),
        like(doctors.specialty, `%${q}%`),
        like(appointments.notes, `%${q}%`)
      )
    );
  }
  
  if (date) {
    conditions.push(eq(appointments.appointmentDate, date));
  }
  
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  
  const result = await db
    .select({ count: count() })
    .from(appointments)
    .leftJoin(patients, eq(appointments.patientId, patients.id))
    .leftJoin(doctors, eq(appointments.doctorId, doctors.id))
    .where(whereClause);
    
  return result[0].count;
}

async function search({ q, date, page = 1, limit = 20 }) {
  const offset = (page - 1) * limit;
  const conditions = [];
  
  if (q) {
    conditions.push(
      or(
        like(patients.name, `%${q}%`),
        like(doctors.name, `%${q}%`),
        like(doctors.specialty, `%${q}%`),
        like(appointments.notes, `%${q}%`)
      )
    );
  }
  
  if (date) {
    conditions.push(eq(appointments.appointmentDate, date));
  }
  
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const total = await countFiltered({ q, date });
  
  const rows = await db
    .select()
    .from(appointments)
    .leftJoin(patients, eq(appointments.patientId, patients.id))
    .leftJoin(doctors, eq(appointments.doctorId, doctors.id))
    .where(whereClause)
    .orderBy(appointments.appointmentDate, appointments.appointmentTime)
    .limit(limit)
    .offset(offset);
  
  return {
    data: rows.map(row => mapAppointmentRow({
      ...row.appointments,
      patient: row.patients,
      doctor: row.doctors
    })),
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
}

async function getById(id) {
  const rows = await db
    .select()
    .from(appointments)
    .leftJoin(patients, eq(appointments.patientId, patients.id))
    .leftJoin(doctors, eq(appointments.doctorId, doctors.id))
    .where(eq(appointments.id, id))
    .limit(1);
    
  if (rows.length === 0) return null;
  
  const row = rows[0];
  return mapAppointmentRow({
    ...row.appointments,
    patient: row.patients,
    doctor: row.doctors
  });
}

async function create({ patient, doctor, appointmentDate, appointmentTime, status = 'agendado', notes = null }) {
  try {
    const result = await db.insert(appointments)
      .values({
        patientId: patient.id,
        doctorId: doctor.id,
        appointmentDate,
        appointmentTime,
        status,
        notes
      })
      .returning();
      
    return await getById(result[0].id);
  } catch (e) {
    if (e && e.code === 'SQLITE_CONSTRAINT') {
      const err = new Error('Horário ocupado para este médico. Escolha outro horário.');
      err.status = 400;
      throw err;
    }
    throw e;
  }
}

async function update(id, { patient, doctor, appointmentDate, appointmentTime, status = 'agendado', notes = null }) {
  try {
    await db.update(appointments)
      .set({
        patientId: patient.id,
        doctorId: doctor.id,
        appointmentDate,
        appointmentTime,
        status,
        notes
      })
      .where(eq(appointments.id, id));
      
    return await getById(id);
  } catch (e) {
    if (e && e.code === 'SQLITE_CONSTRAINT') {
      const err = new Error('Horário ocupado para este médico. Escolha outro horário.');
      err.status = 400;
      throw err;
    }
    throw e;
  }
}

async function remove(id) {
  const existing = await db.select().from(appointments).where(eq(appointments.id, id)).limit(1);
  if (existing.length === 0) return false;
  
  await db.delete(appointments).where(eq(appointments.id, id));
  return true;
}

module.exports = {
  findOrCreatePatient,
  findDoctor,
  search,
  getById,
  create,
  update,
  remove,
};