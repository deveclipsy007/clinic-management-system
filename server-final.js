const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

console.log('🚀 Iniciando servidor...');

const server = http.createServer((req, res) => {
  console.log(`${req.method} ${req.url}`);
  
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  // API Routes
  if (req.url === '/api/stats') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      total: 16,
      today: 4,
      pending: 11,
      completed: 3
    }));
    return;
  }
  
  if (req.url === '/api/doctors') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify([
      { id: 1, name: 'Dr. João Silva', specialty: 'Cardiologia' },
      { id: 2, name: 'Dra. Maria Santos', specialty: 'Pediatria' },
      { id: 3, name: 'Dr. Pedro Lima', specialty: 'Clínica Geral' },
      { id: 4, name: 'Dra. Ana Costa', specialty: 'Dermatologia' }
    ]));
    return;
  }
  
  if (req.url.startsWith('/api/appointments')) {
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        data: [
          {
            id: 1,
            patientName: 'Ana Silva Souza',
            phone: '(11) 98765-4321',
            email: 'ana.silva@email.com',
            appointmentDate: '2025-08-18',
            appointmentTime: '09:00',
            doctorId: 1,
            doctor: 'Dr. João Silva',
            specialty: 'Cardiologia',
            status: 'agendado',
            notes: 'Primeira consulta - dor no peito'
          },
          {
            id: 2,
            patientName: 'Carlos Roberto Santos',
            phone: '(11) 97654-3210',
            email: 'carlos.santos@email.com',
            appointmentDate: '2025-08-18',
            appointmentTime: '10:30',
            doctorId: 2,
            doctor: 'Dra. Maria Santos',
            specialty: 'Pediatria',
            status: 'agendado',
            notes: 'Consulta de rotina'
          }
        ],
        pagination: { total: 2, page: 1, limit: 20, pages: 1 }
      }));
      return;
    }
    
    if (req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const data = JSON.parse(body);
          console.log('📝 Nova consulta:', data);
          
          res.writeHead(201, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            id: Date.now(),
            ...data,
            message: 'Consulta criada com sucesso!'
          }));
        } catch (err) {
          console.error('❌ Erro ao processar dados:', err);
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Dados inválidos' }));
        }
      });
      return;
    }
  }
  
  // Servir arquivos estáticos
  let filePath = path.join(__dirname, 'public', req.url === '/' ? 'index.html' : req.url);
  
  if (fs.existsSync(filePath)) {
    const ext = path.extname(filePath);
    let contentType = 'text/html';
    
    switch (ext) {
      case '.css':
        contentType = 'text/css';
        break;
      case '.js':
        contentType = 'application/javascript';
        break;
      case '.json':
        contentType = 'application/json';
        break;
    }
    
    fs.readFile(filePath, (err, data) => {
      if (err) {
        console.error('❌ Erro ao ler arquivo:', err);
        res.writeHead(500);
        res.end('Erro interno do servidor');
        return;
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
  } else {
    res.writeHead(404);
    res.end('Arquivo não encontrado');
  }
});

server.listen(PORT, () => {
  console.log(`✅ Servidor rodando em http://localhost:${PORT}`);
  console.log('📡 Endpoints disponíveis:');
  console.log('  - GET  /api/stats');
  console.log('  - GET  /api/doctors');
  console.log('  - GET  /api/appointments');
  console.log('  - POST /api/appointments');
  console.log('🌐 Interface: http://localhost:3000');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Porta ${PORT} já está em uso`);
    console.log('💡 Tente finalizar outros processos Node.js ou use outra porta');
  } else {
    console.error('❌ Erro no servidor:', err);
  }
});

process.on('SIGINT', () => {
  console.log('\n🛑 Finalizando servidor...');
  server.close(() => {
    console.log('✅ Servidor finalizado');
    process.exit(0);
  });
});
