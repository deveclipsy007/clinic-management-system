const express = require('express');
const router = express.Router();

const { get } = require('../models/database');

// GET /api/stats - Estatísticas do dashboard
router.get('/', async (req, res, next) => {
  try {
    const row = await get(
      `SELECT 
         COUNT(*) AS total,
         COUNT(CASE WHEN appointment_date = DATE('now','localtime') THEN 1 END) AS today,
         COUNT(CASE WHEN status = 'agendado' THEN 1 END) AS pending,
         COUNT(CASE WHEN status = 'realizado' THEN 1 END) AS completed
       FROM appointments`
    );
    res.json({
      total: row?.total || 0,
      today: row?.today || 0,
      pending: row?.pending || 0,
      completed: row?.completed || 0,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
