# 🚀 Projeto: Sistema de Consultas Clínicas - Integração com SQLite

## **Contexto do Projeto**

Tenho um sistema de gerenciamento de consultas clínicas com 2 arquivos principais:

1. **Frontend HTML/CSS/JS** - Interface completa e funcional com dados mockados em JavaScript
2. **Banco SQLite** - Schema completo com tabelas, triggers, views e dados de exemplo

## **Objetivo**

Preciso que você integre o banco SQLite real com o frontend, removendo completamente os dados mockados e criando um backend robusto.

## **Arquivos Existentes**

### 📄 `index.html` (Frontend)
- Interface completa de gerenciamento de consultas
- CRUD funcional com dados em memória (JavaScript)
- Dashboard com estatísticas
- Sistema de busca e filtros
- Design responsivo e moderno

### 🗄️ `clinica.sql` (Banco de Dados)
- Schema SQLite completo
- Tabelas: patients, doctors, appointments, specialties, appointment_history
- Views para relatórios
- Triggers para auditoria
- Dados de exemplo já inseridos

## **Tarefas Específicas**

### 🔧 **1. Criar Backend (Node.js + Express)**
- Configurar servidor Express
- Integrar SQLite3 com o banco existente
- Criar API REST para todas as operações CRUD
- Implementar middleware de CORS e tratamento de erros

### 📡 **2. Endpoints da API Necessários**
```
GET /api/appointments - Listar todas as consultas
GET /api/appointments/:id - Buscar consulta por ID
POST /api/appointments - Criar nova consulta
PUT /api/appointments/:id - Atualizar consulta
DELETE /api/appointments/:id - Excluir consulta
GET /api/appointments/search?q=termo - Buscar consultas
GET /api/appointments/date/:date - Filtrar por data
GET /api/stats - Obter estatísticas do dashboard
GET /api/doctors - Listar médicos
GET /api/patients - Listar pacientes (para autocomplete)
```

### 🧹 **3. Limpar Frontend**
- **REMOVER** completamente a classe `AppointmentDB` do JavaScript
- **REMOVER** todos os dados mockados e simulação em memória
- **MANTER** toda a interface visual e UX
- **SUBSTITUIR** as operações locais por chamadas à API
- **IMPLEMENTAR** loading states e tratamento de erros

### 🔄 **4. Adaptações no Frontend**
- Converter todas as operações CRUD para `fetch()` API calls
- Implementar loading spinners durante requisições
- Adicionar tratamento de erros com mensagens amigáveis
- Manter a funcionalidade de busca e filtros
- Preservar todas as animações e responsividade

### 📊 **5. Integração com Banco Real**
- Usar o banco `clinica.db` criado com o schema fornecido
- Aproveitar as views existentes (`appointment_details`, `today_appointments`, etc.)
- Implementar as consultas SQL otimizadas
- Manter a integridade referencial

### 🎯 **6. Melhorias Adicionais**
- Implementar paginação nas listagens
- Adicionar validações no backend
- Criar logs de operações
- Implementar backup automático do banco

## **Estrutura de Projeto Desejada**
```
clinic-management/
├── server/
│   ├── app.js (servidor principal)
│   ├── routes/
│   │   ├── appointments.js
│   │   ├── doctors.js
│   │   └── stats.js
│   ├── models/
│   │   └── database.js
│   └── middleware/
├── public/
│   ├── index.html (frontend atualizado)
│   ├── styles.css
│   └── script.js (sem mocks)
├── database/
│   ├── clinica.db
│   └── schema.sql
├── package.json
└── README.md
```

## **Tecnologias a Usar**
- **Backend**: Node.js + Express.js
- **Banco**: SQLite3
- **Frontend**: Vanilla HTML/CSS/JavaScript (manter como está)
- **Dependências**: sqlite3, express, cors, body-parser

## **Requisitos Importantes**

### ✅ **Manter**
- Todo o design visual atual
- Funcionalidades de busca e filtro
- Dashboard de estatísticas
- Responsividade
- Animações e UX

### ❌ **Remover**
- Classe `AppointmentDB` simulada
- Arrays de dados em memória
- Função `initializeData()`
- Dados de exemplo no JavaScript

### 🔄 **Adaptar**
- Todas as operações para API calls
- Sistema de loading
- Tratamento de erros
- Validações de formulário

## **Exemplo de Mudança Esperada**

**ANTES (mockado):**
```javascript
// No JavaScript atual
const db = new AppointmentDB();
function handleSubmit(e) {
    const newAppointment = db.insert(formData);
    renderAppointments();
}
```

**DEPOIS (com API):**
```javascript
// Novo JavaScript
async function handleSubmit(e) {
    try {
        showLoading();
        const response = await fetch('/api/appointments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        if (response.ok) {
            await loadAppointments();
            showSuccess('Consulta agendada com sucesso!');
        }
    } catch (error) {
        showError('Erro ao agendar consulta');
    } finally {
        hideLoading();
    }
}
```

## **Resultado Final Esperado**
Um sistema completo e profissional com:
- ✅ Backend robusto com API REST
- ✅ Banco de dados SQLite real e otimizado
- ✅ Frontend limpo sem dados mockados
- ✅ Integração perfeita entre frontend e backend
- ✅ Tratamento de erros e loading states
- ✅ Código organizado e documentado

## **Instruções Finais**
1. Mantenha a mesma experiência visual e de usuário
2. Use o banco SQLite exatamente como foi estruturado
3. Implemente tratamento de erros robusto
4. Documente as mudanças no README
5. Teste todas as funcionalidades após a migração

**Crie o projeto completo e funcional, removendo todos os mocks e integrando com o banco real!** 🎯