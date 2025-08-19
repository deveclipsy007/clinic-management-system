const path = require('path');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const { init } = require('./models/database');

const appointmentsRouter = require('./routes/appointments');
const doctorsRouter = require('./routes/doctors');
const patientsRouter = require('./routes/patients');
const statsRouter = require('./routes/stats');
const usersRouter = require('./routes/users');

const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Serve sistema.html as the main entry page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/sistema.html'));
});

// Static frontend (assets, other pages)
app.use(express.static(path.join(__dirname, '../public')));

// API routes
app.use('/api/appointments', appointmentsRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/patients', patientsRouter);
app.use('/api/stats', statsRouter);
app.use('/api/users', usersRouter);

// 404 handler for API
app.use('/api', notFound);

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

console.log('Iniciando servidor...');

init()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Erro ao inicializar banco de dados:', err);
    process.exit(1);
  });
