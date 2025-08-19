const http = require('http');
const path = require('path');
const fs = require('fs');

console.log('🔧 Iniciando servidor de debug...');

const PORT = 3000;

// Servidor HTTP básico para testar
const server = http.createServer((req, res) => {
  console.log(`📡 ${req.method} ${req.url}`);
  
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
  if (req.url === '/api/test') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'API funcionando!', timestamp: new Date() }));
    return;
  }
  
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
      { id: 3, name: 'Dr. Pedro Lima', specialty: 'Clínica Geral' }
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
            patientName: 'Ana Silva',
            phone: '(11) 98765-4321',
            email: 'ana@email.com',
            appointmentDate: '2025-08-18',
            appointmentTime: '09:00',
            doctorId: 1,
            doctor: 'Dr. João Silva',
            specialty: 'Cardiologia',
            status: 'agendado',
            notes: 'Primeira consulta'
          }
        ],
        pagination: { total: 1, page: 1, limit: 20, pages: 1 }
      }));
      return;
    }
    
    if (req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        console.log('📝 Dados recebidos:', body);
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          id: Date.now(),
          message: 'Consulta criada com sucesso!',
          data: JSON.parse(body)
        }));
      });
      return;
    }
  }
  
  // Servir arquivos estáticos
  let filePath = path.join(__dirname, 'public', req.url === '/' ? 'index.html' : req.url);
  
  if (fs.existsSync(filePath)) {
    const ext = path.extname(filePath);
    let contentType = 'text/html';
    
    if (ext === '.css') contentType = 'text/css';
    if (ext === '.js') contentType = 'application/javascript';
    
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end('Erro interno');
        return;
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
  } else {
    res.writeHead(404);
    res.end('Não encontrado');
  }
});

server.listen(PORT, () => {
  console.log(`✅ Servidor rodando em http://localhost:${PORT}`);
  console.log('📡 Endpoints disponíveis:');
  console.log('  - GET  /api/test');
  console.log('  - GET  /api/stats');
  console.log('  - GET  /api/doctors');
  console.log('  - GET  /api/appointments');
  console.log('  - POST /api/appointments');
});

server.on('error', (err) => {
  console.error('❌ Erro no servidor:', err);
});
