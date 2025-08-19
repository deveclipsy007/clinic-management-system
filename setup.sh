#!/bin/bash

# Setup Script para Sistema de Gerenciamento de Consultas Clínicas
# Este script automatiza a configuração inicial do projeto

set -e  # Sair se qualquer comando falhar

echo "🏥 Sistema de Gerenciamento de Consultas Clínicas"
echo "================================================="
echo ""

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado!"
    echo "   Por favor, instale Node.js 18+ de: https://nodejs.org/"
    exit 1
fi

# Verificar versão do Node.js
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js versão 18+ necessária. Versão atual: $(node -v)"
    echo "   Por favor, atualize para Node.js 18+: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js $(node -v) encontrado"

# Verificar se npm está instalado
if ! command -v npm &> /dev/null; then
    echo "❌ NPM não encontrado!"
    exit 1
fi

echo "✅ NPM $(npm -v) encontrado"

# Instalar dependências
echo ""
echo "📦 Instalando dependências..."
npm install

# Verificar se o arquivo .env existe, se não, criar a partir do .env.example
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        echo ""
        echo "⚙️  Criando arquivo .env a partir do .env.example..."
        cp .env.example .env
        echo "   Arquivo .env criado! Edite-o se necessário."
    else
        echo ""
        echo "📝 Criando arquivo .env básico..."
        cat > .env << EOF
# Configuração do Sistema de Consultas
NODE_ENV=development
PORT=3000
DATABASE_URL=./database/clinica.db

# Para PostgreSQL (futuro)
# DATABASE_URL=postgresql://user:password@localhost:5432/clinica_db
EOF
        echo "   Arquivo .env criado! Edite-o se necessário."
    fi
fi

# Verificar se o diretório database existe
if [ ! -d "database" ]; then
    echo ""
    echo "📁 Criando diretório database..."
    mkdir -p database
fi

# Gerar migrações se necessário
if [ -f "drizzle.config.js" ]; then
    echo ""
    echo "🗄️  Configurando banco de dados..."
    
    # Verificar se existem migrações
    if [ ! -d "drizzle" ] || [ -z "$(ls -A drizzle 2>/dev/null)" ]; then
        echo "   Gerando migrações..."
        npm run drizzle:generate
    fi
    
    # Aplicar migrações
    echo "   Aplicando migrações..."
    npm run drizzle:migrate
fi

# Verificar se o servidor pode iniciar
echo ""
echo "🧪 Testando configuração..."
timeout 10s npm start > /dev/null 2>&1 &
SERVER_PID=$!
sleep 3

if kill -0 $SERVER_PID 2>/dev/null; then
    echo "✅ Servidor pode iniciar corretamente"
    kill $SERVER_PID 2>/dev/null || true
    wait $SERVER_PID 2>/dev/null || true
else
    echo "⚠️  Houve um problema ao iniciar o servidor"
    echo "   Verifique os logs executando: npm start"
fi

echo ""
echo "🎉 Setup concluído com sucesso!"
echo ""
echo "📋 Próximos passos:"
echo "   1. Edite o arquivo .env se necessário"
echo "   2. Execute 'npm start' para iniciar o servidor"
echo "   3. Abra http://localhost:3000 no seu navegador"
echo ""
echo "🔧 Comandos úteis:"
echo "   npm start          - Iniciar servidor"
echo "   npm run dev        - Desenvolvimento com auto-reload"
echo "   npm test           - Executar testes (se disponível)"
echo "   npm run lint       - Verificar código (se disponível)"
echo ""
echo "📚 Documentação completa disponível no README.md"
echo ""
echo "✨ Pronto para desenvolver! 🚀"
