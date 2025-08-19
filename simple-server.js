const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {
  console.log(`Request: ${req.method} ${req.url}`);
  
  let filePath = path.join(__dirname, 'public', req.url === '/' ? 'index.html' : req.url);
  
  // Verificar se o arquivo existe
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end('Arquivo não encontrado');
    return;
  }
  
  // Determinar content type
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
  
  // Ler e servir arquivo
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500);
      res.end('Erro interno do servidor');
      return;
    }
    
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Servidor HTTP simples rodando em http://localhost:${PORT}`);
  console.log('Verifique se os arquivos estão na pasta public/');
});
