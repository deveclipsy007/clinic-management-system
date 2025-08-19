# Setup Script para Sistema de Gerenciamento de Consultas Clínicas (Windows)
# Este script automatiza a configuração inicial do projeto

$ErrorActionPreference = "Stop"

Write-Host "🏥 Sistema de Gerenciamento de Consultas Clínicas" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se Node.js está instalado
try {
    $nodeVersion = node -v
    Write-Host "✅ Node.js $nodeVersion encontrado" -ForegroundColor Green
    
    # Verificar versão do Node.js
    $versionNumber = [int]($nodeVersion -replace 'v', '' -split '\.')[0]
    if ($versionNumber -lt 18) {
        Write-Host "❌ Node.js versão 18+ necessária. Versão atual: $nodeVersion" -ForegroundColor Red
        Write-Host "   Por favor, atualize para Node.js 18+: https://nodejs.org/" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "❌ Node.js não encontrado!" -ForegroundColor Red
    Write-Host "   Por favor, instale Node.js 18+ de: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Verificar se npm está instalado
try {
    $npmVersion = npm -v
    Write-Host "✅ NPM $npmVersion encontrado" -ForegroundColor Green
} catch {
    Write-Host "❌ NPM não encontrado!" -ForegroundColor Red
    exit 1
}

# Instalar dependências
Write-Host ""
Write-Host "📦 Instalando dependências..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Erro ao instalar dependências!" -ForegroundColor Red
    exit 1
}

# Verificar se o arquivo .env existe, se não, criar a partir do .env.example
if (-not (Test-Path ".env")) {
    if (Test-Path ".env.example") {
        Write-Host ""
        Write-Host "⚙️  Criando arquivo .env a partir do .env.example..." -ForegroundColor Yellow
        Copy-Item ".env.example" ".env"
        Write-Host "   Arquivo .env criado! Edite-o se necessário." -ForegroundColor Green
    } else {
        Write-Host ""
        Write-Host "📝 Criando arquivo .env básico..." -ForegroundColor Yellow
        @"
# Configuração do Sistema de Consultas
NODE_ENV=development
PORT=3000
DATABASE_URL=./database/clinica.db

# Para PostgreSQL (futuro)
# DATABASE_URL=postgresql://user:password@localhost:5432/clinica_db
"@ | Out-File -FilePath ".env" -Encoding UTF8
        Write-Host "   Arquivo .env criado! Edite-o se necessário." -ForegroundColor Green
    }
}

# Verificar se o diretório database existe
if (-not (Test-Path "database")) {
    Write-Host ""
    Write-Host "📁 Criando diretório database..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path "database" -Force | Out-Null
}

# Gerar migrações se necessário
if (Test-Path "drizzle.config.js") {
    Write-Host ""
    Write-Host "🗄️  Configurando banco de dados..." -ForegroundColor Yellow
    
    # Verificar se existem migrações
    if (-not (Test-Path "drizzle") -or -not (Get-ChildItem "drizzle" -ErrorAction SilentlyContinue)) {
        Write-Host "   Gerando migrações..." -ForegroundColor Yellow
        npm run drizzle:generate
    }
    
    # Aplicar migrações
    Write-Host "   Aplicando migrações..." -ForegroundColor Yellow
    npm run drizzle:migrate
}

# Teste básico - verificar se o package.json tem script start
if (Test-Path "package.json") {
    $packageJson = Get-Content "package.json" | ConvertFrom-Json
    if ($packageJson.scripts.start) {
        Write-Host ""
        Write-Host "🧪 Configuração verificada com sucesso!" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "🎉 Setup concluído com sucesso!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Próximos passos:" -ForegroundColor Cyan
Write-Host "   1. Edite o arquivo .env se necessário"
Write-Host "   2. Execute 'npm start' para iniciar o servidor"
Write-Host "   3. Abra http://localhost:3000 no seu navegador"
Write-Host ""
Write-Host "🔧 Comandos úteis:" -ForegroundColor Cyan
Write-Host "   npm start          - Iniciar servidor"
Write-Host "   npm run dev        - Desenvolvimento com auto-reload"
Write-Host "   npm test           - Executar testes (se disponível)"
Write-Host "   npm run lint       - Verificar código (se disponível)"
Write-Host ""
Write-Host "📚 Documentação completa disponível no README.md" -ForegroundColor Cyan
Write-Host ""
Write-Host "✨ Pronto para desenvolver! 🚀" -ForegroundColor Green
