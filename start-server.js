// Script para iniciar o servidor com logs detalhados
const path = require('path');
const express = require('express');
const cors = require('cors');

console.log('🚀 Iniciando servidor...');

// Verificar se as dependências estão disponíveis
try {
  require('sqlite3');
  console.log('✅ SQLite3 disponível');
} catch (err) {
  console.error('❌ SQLite3 não encontrado:', err.message);
  process.exit(1);
}

const app = express();
const PORT = 3000;

// Middleware básico
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Rota de teste simples
app.get('/api/test', (req, res) => {
  res.json({ message: 'API funcionando!', timestamp: new Date().toISOString() });
});

// Rota para estatísticas básicas (mock temporário)
app.get('/api/stats', (req, res) => {
  res.json({
    total: 16,
    today: 4,
    pending: 11,
    completed: 3
  });
});

// Rota para médicos (mock temporário)
app.get('/api/doctors', (req, res) => {
  res.json([
    { id: 1, name: 'Dr. João Silva', specialty: 'Cardiologia' },
    { id: 2, name: 'Dra. Maria Santos', specialty: 'Pediatria' },
    { id: 3, name: 'Dr. Pedro Lima', specialty: 'Clínica Geral' }
  ]);
});

// Rota para consultas (mock temporário)
app.get('/api/appointments', (req, res) => {
  res.json({
    data: [],
    pagination: { total: 0, page: 1, limit: 20, pages: 0 }
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`✅ Servidor rodando em http://localhost:${PORT}`);
  console.log('📡 API endpoints disponíveis:');
  console.log('  - GET /api/test');
  console.log('  - GET /api/stats');
  console.log('  - GET /api/doctors');
  console.log('  - GET /api/appointments');
});

// Tratamento de erros
process.on('uncaughtException', (err) => {
  console.error('❌ Erro não capturado:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promise rejeitada:', reason);
});
