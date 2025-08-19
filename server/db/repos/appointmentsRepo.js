const { all, get, run } = require('../../models/database');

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
    notes: row.notes,
  };
}

async function findOrCreatePatient({ name, phone, email }) {
  if (!name || !phone) {
    const err = new Error('Nome e telefone do paciente são obrigatórios');
    err.status = 400;
    throw err;
  }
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
  if (!doctor) {
    const err = new Error('Médico não encontrado');
    err.status = 400;
    throw err;
  }
  return doctor;
}

async function countFiltered({ q, date }) {
  const where = [];
  const params = [];
  if (q) {
    where.push('(patient_name LIKE ? OR doctor_name LIKE ? OR doctor_specialty LIKE ? OR notes LIKE ?)');
    const term = `%${q}%`;
    params.push(term, term, term, term);
  }
  if (date) {
    where.push('appointment_date = ?');
    params.push(date);
  }
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const row = await get(`SELECT COUNT(*) as cnt FROM appointment_details ${whereSql}`, params);
  return Number(row?.cnt || 0);
}

async function search({ q, date, page = 1, limit = 20 }) {
  const offset = (page - 1) * limit;
  const where = [];
  const params = [];
  if (q) {
    where.push('(patient_name LIKE ? OR doctor_name LIKE ? OR doctor_specialty LIKE ? OR notes LIKE ?)');
    const term = `%${q}%`;
    params.push(term, term, term, term);
  }
  if (date) {
    where.push('appointment_date = ?');
    params.push(date);
  }
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const total = await countFiltered({ q, date });
  const rows = await all(
    `SELECT * FROM appointment_details ${whereSql}
     ORDER BY appointment_date, appointment_time
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  return {
    data: rows.map(mapAppointmentRow),
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
}

async function getById(id) {
  const row = await get(`SELECT * FROM appointment_details WHERE id = ?`, [id]);
  return row ? mapAppointmentRow(row) : null;
}

async function create({ patient, doctor, appointmentDate, appointmentTime, status = 'agendado', notes = null }) {
  try {
    const result = await run(
      `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [patient.id, doctor.id, appointmentDate, appointmentTime, status, notes]
    );
    return await getById(result.id);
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
    await run(
      `UPDATE appointments
       SET patient_id = ?, doctor_id = ?, appointment_date = ?, appointment_time = ?, status = ?, notes = ?
       WHERE id = ?`,
      [patient.id, doctor.id, appointmentDate, appointmentTime, status, notes, id]
    );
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
  const row = await get(`SELECT id FROM appointments WHERE id = ?`, [id]);
  if (!row) return false;
  await run(`DELETE FROM appointments WHERE id = ?`, [id]);
  return true;
}

module.exports = {
  // helpers for routes
  findOrCreatePatient,
  findDoctor,
  search,
  getById,
  create,
  update,
  remove,
};
