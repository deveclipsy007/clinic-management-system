const express = require('express');
const router = express.Router();

const repo = require('../db/repos/appointmentsRepo');

router.get('/', async (req, res, next) => {
  try {
    const { q, date } = req.query;
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '20', 10)));

    const result = await repo.search({ q, date, page, limit });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/search', async (req, res, next) => {
  try {
    const { q, date } = req.query;
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '20', 10)));

    const result = await repo.search({ q, date, page, limit });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/date/:date', async (req, res, next) => {
  try {
    const date = req.params.date;
    const result = await repo.search({ date, page: 1, limit: 1000 });
    res.json(result.data);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const row = await repo.getById(id);
    if (!row) return res.status(404).json({ error: 'Consulta não encontrada' });
    res.json(row);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const {
      patientName,
      phone,
      email,
      appointmentDate,
      appointmentTime,
      doctorId,
      doctor: doctorName,
      specialty,
      status = 'agendado',
      notes = null,
    } = req.body || {};

    if (!appointmentDate || !appointmentTime) {
      return res.status(400).json({ error: 'Data e horário da consulta são obrigatórios' });
    }

    const patient = await repo.findOrCreatePatient({ name: patientName, phone, email });
    const doctor = await repo.findDoctor({ doctorId, doctorName, specialty });

    const created = await repo.create({
      patient,
      doctor,
      appointmentDate,
      appointmentTime,
      status,
      notes,
    });
    res.status(201).json(created);
  } catch (err) {
    if (err && err.status === 400) {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const {
      patientName,
      phone,
      email,
      appointmentDate,
      appointmentTime,
      doctorId,
      doctor: doctorName,
      specialty,
      status = 'agendado',
      notes,
    } = req.body || {};

    const patient = await repo.findOrCreatePatient({ name: patientName, phone, email });
    const doctor = await repo.findDoctor({ doctorId, doctorName, specialty });

    const updated = await repo.update(id, {
      patient,
      doctor,
      appointmentDate,
      appointmentTime,
      status,
      notes,
    });
    if (!updated) return res.status(404).json({ error: 'Consulta não encontrada' });
    res.json(updated);
  } catch (err) {
    if (err && err.status === 400) {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const ok = await repo.remove(id);
    if (!ok) return res.status(404).json({ error: 'Consulta não encontrada' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
