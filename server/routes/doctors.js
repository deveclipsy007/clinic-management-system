const express = require('express');
const router = express.Router();

const { all, get, run } = require('../models/database');

// GET /api/doctors - Listar todos os médicos com paginação
router.get('/', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '20', 10)));
    const offset = (page - 1) * limit;

    const where = [];
    const params = [];
    if (q) {
      where.push('(name LIKE ? OR specialty LIKE ? OR crm LIKE ? OR email LIKE ?)');
      const term = `%${q}%`;
      params.push(term, term, term, term);
    }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

    // Contar total de registros
    const countRow = await get(
      `SELECT COUNT(*) as cnt FROM doctors ${whereSql}`,
      params
    );

    // Buscar dados paginados
    const rows = await all(
      `SELECT * FROM doctors ${whereSql} ORDER BY name LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      data: rows,
      pagination: {
        total: countRow?.cnt || 0,
        page,
        limit,
        pages: Math.ceil((countRow?.cnt || 0) / limit)
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/doctors/search - Busca rápida para autocomplete
router.get('/search', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '10', 10)));

    const where = [];
    const params = [];
    if (q) {
      where.push('(name LIKE ? OR specialty LIKE ? OR crm LIKE ?)');
      const term = `%${q}%`;
      params.push(term, term, term);
    }
    const whereSql = where.length ? 'WHERE active = 1 AND ' + where.join(' AND ') : 'WHERE active = 1';

    const rows = await all(
      `SELECT id, name, specialty, crm FROM doctors ${whereSql} ORDER BY name LIMIT ?`,
      [...params, limit]
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/doctors/:id - Buscar médico por ID
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const doctor = await get('SELECT * FROM doctors WHERE id = ?', [id]);
    
    if (!doctor) {
      return res.status(404).json({ error: 'Médico não encontrado' });
    }
    
    res.json(doctor);
  } catch (err) {
    next(err);
  }
});

// POST /api/doctors - Criar novo médico
router.post('/', async (req, res, next) => {
  try {
    const {
      name,
      specialty,
      crm,
      phone,
      email,
      schedule_start,
      schedule_end,
      consultation_duration,
      active = 1
    } = req.body || {};

    if (!name || !specialty || !crm) {
      return res.status(400).json({ error: 'Nome, especialidade e CRM são obrigatórios' });
    }

    // Verificar se já existe médico com mesmo CRM
    const existing = await get('SELECT id FROM doctors WHERE crm = ?', [crm]);
    if (existing) {
      return res.status(400).json({ error: 'Já existe um médico cadastrado com este CRM' });
    }

    const result = await run(
      `INSERT INTO doctors (name, specialty, crm, phone, email, schedule_start, schedule_end, consultation_duration, active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, specialty, crm, phone || null, email || null, schedule_start || '08:00', schedule_end || '18:00', consultation_duration || 30, active]
    );

    const newDoctor = await get('SELECT * FROM doctors WHERE id = ?', [result.id]);
    res.status(201).json(newDoctor);
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT') {
      return res.status(400).json({ error: 'CRM já está em uso ou dados inválidos' });
    }
    next(err);
  }
});

// PUT /api/doctors/:id - Atualizar médico
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const {
      name,
      specialty,
      crm,
      phone,
      email,
      schedule_start,
      schedule_end,
      consultation_duration,
      active
    } = req.body || {};

    if (!name || !specialty || !crm) {
      return res.status(400).json({ error: 'Nome, especialidade e CRM são obrigatórios' });
    }

    // Verificar se médico existe
    const existing = await get('SELECT id FROM doctors WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Médico não encontrado' });
    }

    // Verificar se CRM já existe em outro médico
    const duplicated = await get('SELECT id FROM doctors WHERE crm = ? AND id != ?', [crm, id]);
    if (duplicated) {
      return res.status(400).json({ error: 'Já existe outro médico cadastrado com este CRM' });
    }

    await run(
      `UPDATE doctors 
       SET name = ?, specialty = ?, crm = ?, phone = ?, email = ?, 
           schedule_start = ?, schedule_end = ?, consultation_duration = ?, active = ?
       WHERE id = ?`,
      [name, specialty, crm, phone || null, email || null, schedule_start || '08:00', schedule_end || '18:00', consultation_duration || 30, active !== undefined ? active : 1, id]
    );

    const updatedDoctor = await get('SELECT * FROM doctors WHERE id = ?', [id]);
    res.json(updatedDoctor);
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT') {
      return res.status(400).json({ error: 'CRM já está em uso ou dados inválidos' });
    }
    next(err);
  }
});

// DELETE /api/doctors/:id - Deletar médico
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    
    // Verificar se médico existe
    const doctor = await get('SELECT id FROM doctors WHERE id = ?', [id]);
    if (!doctor) {
      return res.status(404).json({ error: 'Médico não encontrado' });
    }

    // Verificar se médico tem consultas agendadas
    const hasAppointments = await get('SELECT id FROM appointments WHERE doctor_id = ? AND status = "agendado"', [id]);
    if (hasAppointments) {
      return res.status(400).json({ error: 'Não é possível excluir médico com consultas agendadas' });
    }

    await run('DELETE FROM doctors WHERE id = ?', [id]);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// GET /api/doctors/:id/specialties - Listar especialidades disponíveis
router.get('/specialties/list', async (req, res, next) => {
  try {
    const rows = await all('SELECT * FROM specialties WHERE active = 1 ORDER BY name');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
