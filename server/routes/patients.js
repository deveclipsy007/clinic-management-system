const express = require('express');
const router = express.Router();

const { all, get, run } = require('../models/database');

// GET /api/patients - Listar todos os pacientes com paginação
router.get('/', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '20', 10)));
    const offset = (page - 1) * limit;

    const where = [];
    const params = [];
    if (q) {
      const like = `%${q}%`;
      where.push('(name LIKE ? OR phone LIKE ? OR email LIKE ? OR cpf LIKE ?)');
      params.push(like, like, like, like);
    }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

    // Contar total de registros
    const countRow = await get(
      `SELECT COUNT(*) as cnt FROM patients ${whereSql}`,
      params
    );

    // Buscar dados paginados
    const rows = await all(
      `SELECT * FROM patients ${whereSql} ORDER BY name LIMIT ? OFFSET ?`,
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

// GET /api/patients/search - Busca rápida para autocomplete
router.get('/search', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '10', 10)));

    const where = [];
    const params = [];
    if (q) {
      const like = `%${q}%`;
      where.push('(name LIKE ? OR phone LIKE ? OR email LIKE ?)');
      params.push(like, like, like);
    }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const rows = await all(
      `SELECT id, name, phone, email FROM patients ${whereSql} ORDER BY name LIMIT ?`,
      [...params, limit]
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/patients/:id - Buscar paciente por ID
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const patient = await get('SELECT * FROM patients WHERE id = ?', [id]);
    
    if (!patient) {
      return res.status(404).json({ error: 'Paciente não encontrado' });
    }
    
    res.json(patient);
  } catch (err) {
    next(err);
  }
});

// POST /api/patients - Criar novo paciente
router.post('/', async (req, res, next) => {
  try {
    const {
      name,
      phone,
      email,
      birth_date,
      cpf,
      address,
      medical_history,
      emergency_contact,
      emergency_phone
    } = req.body || {};

    if (!name || !phone) {
      return res.status(400).json({ error: 'Nome e telefone são obrigatórios' });
    }

    // Verificar se já existe paciente com mesmo CPF (se fornecido)
    if (cpf) {
      const existing = await get('SELECT id FROM patients WHERE cpf = ?', [cpf]);
      if (existing) {
        return res.status(400).json({ error: 'Já existe um paciente cadastrado com este CPF' });
      }
    }

    const result = await run(
      `INSERT INTO patients (name, phone, email, birth_date, cpf, address, medical_history, emergency_contact, emergency_phone)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, phone, email || null, birth_date || null, cpf || null, address || null, medical_history || null, emergency_contact || null, emergency_phone || null]
    );

    const newPatient = await get('SELECT * FROM patients WHERE id = ?', [result.id]);
    res.status(201).json(newPatient);
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT') {
      return res.status(400).json({ error: 'Dados inválidos ou já existentes' });
    }
    next(err);
  }
});

// PUT /api/patients/:id - Atualizar paciente
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const {
      name,
      phone,
      email,
      birth_date,
      cpf,
      address,
      medical_history,
      emergency_contact,
      emergency_phone
    } = req.body || {};

    if (!name || !phone) {
      return res.status(400).json({ error: 'Nome e telefone são obrigatórios' });
    }

    // Verificar se paciente existe
    const existing = await get('SELECT id FROM patients WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Paciente não encontrado' });
    }

    // Verificar se CPF já existe em outro paciente (se fornecido)
    if (cpf) {
      const duplicated = await get('SELECT id FROM patients WHERE cpf = ? AND id != ?', [cpf, id]);
      if (duplicated) {
        return res.status(400).json({ error: 'Já existe outro paciente cadastrado com este CPF' });
      }
    }

    await run(
      `UPDATE patients 
       SET name = ?, phone = ?, email = ?, birth_date = ?, cpf = ?, address = ?, 
           medical_history = ?, emergency_contact = ?, emergency_phone = ?
       WHERE id = ?`,
      [name, phone, email || null, birth_date || null, cpf || null, address || null, medical_history || null, emergency_contact || null, emergency_phone || null, id]
    );

    const updatedPatient = await get('SELECT * FROM patients WHERE id = ?', [id]);
    res.json(updatedPatient);
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT') {
      return res.status(400).json({ error: 'Dados inválidos ou já existentes' });
    }
    next(err);
  }
});

// DELETE /api/patients/:id - Deletar paciente
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    
    // Verificar se paciente existe
    const patient = await get('SELECT id FROM patients WHERE id = ?', [id]);
    if (!patient) {
      return res.status(404).json({ error: 'Paciente não encontrado' });
    }

    // Verificar se paciente tem consultas agendadas
    const hasAppointments = await get('SELECT id FROM appointments WHERE patient_id = ? AND status = "agendado"', [id]);
    if (hasAppointments) {
      return res.status(400).json({ error: 'Não é possível excluir paciente com consultas agendadas' });
    }

    await run('DELETE FROM patients WHERE id = ?', [id]);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
