# Guia de Contribuição

Obrigado por considerar contribuir para o Sistema de Gerenciamento de Consultas Clínicas! 🎉

## 📋 Como Contribuir

### 1. Fork e Clone
```bash
# Fork no GitHub, depois clone seu fork
git clone https://github.com/SEU_USERNAME/clinic-management-system.git
cd clinic-management-system

# Adicione o repositório original como upstream
git remote add upstream https://github.com/ORIGINAL_USERNAME/clinic-management-system.git
```

### 2. Configuração do Ambiente
```bash
# Instale as dependências
npm install

# Configure arquivo de ambiente (opcional)
cp .env.example .env

# Execute os testes para garantir que tudo está funcionando
npm test

# Inicie o servidor em modo desenvolvimento
npm run dev
```

### 3. Criando uma Branch
```bash
# Crie uma branch para sua feature/fix
git checkout -b feature/nova-funcionalidade
# ou
git checkout -b fix/correcao-bug
```

### 4. Fazendo Mudanças

#### Padrões de Código
- Use **2 espaços** para indentação
- Siga as convenções do **JavaScript ES6+**
- Comente código complexo
- Mantenha funções pequenas e focadas

#### Estrutura de Commits
```
tipo(escopo): descrição

Exemplos:
feat(api): adicionar endpoint para estatísticas
fix(db): corrigir query de consultas duplicadas
docs(readme): atualizar instruções de instalação
refactor(orm): migrar para padrão repository
test(appointments): adicionar testes de integração
```

#### Tipos de Commit
- `feat`: Nova funcionalidade
- `fix`: Correção de bug
- `docs`: Documentação
- `style`: Formatação, sem mudança de lógica
- `refactor`: Refatoração de código
- `test`: Adição ou correção de testes
- `chore`: Tarefas de manutenção

### 5. Testando
```bash
# Execute todos os testes
npm test

# Teste específico
npm test -- --grep "appointments"

# Testes de integração
npm run test:integration

# Verificar cobertura
npm run test:coverage
```

### 6. Documentação
- Atualize o `README.md` se necessário
- Documente novas APIs no arquivo correspondente
- Adicione comentários JSDoc para funções públicas

### 7. Pull Request

#### Antes de Submeter
```bash
# Sincronize com o repositório original
git fetch upstream
git rebase upstream/main

# Execute linting
npm run lint

# Execute todos os testes
npm test
```

#### Template do PR
```markdown
## Descrição
Breve descrição das mudanças realizadas.

## Tipo de Mudança
- [ ] Bug fix
- [ ] Nova funcionalidade
- [ ] Breaking change
- [ ] Documentação

## Como Testar
1. Passo 1
2. Passo 2
3. Resultado esperado

## Checklist
- [ ] Código segue os padrões do projeto
- [ ] Realizei auto-review do código
- [ ] Comentei partes complexas
- [ ] Testes passam localmente
- [ ] Documentação atualizada
```

## 🐛 Reportando Bugs

### Template de Issue
```markdown
**Descrição do Bug**
Descrição clara e concisa do problema.

**Para Reproduzir**
1. Vá para '...'
2. Clique em '...'
3. Veja o erro

**Comportamento Esperado**
O que deveria acontecer.

**Screenshots**
Se aplicável, adicione screenshots.

**Ambiente:**
- OS: [e.g. Windows 10, Ubuntu 20.04]
- Node.js: [e.g. v18.17.0]
- NPM: [e.g. v9.6.7]
- Browser: [e.g. Chrome 114, Firefox 115]

**Contexto Adicional**
Qualquer outra informação relevante.
```

## 💡 Solicitando Funcionalidades

### Template de Feature Request
```markdown
**Funcionalidade Solicitada**
Descrição clara da funcionalidade desejada.

**Problema que Resolve**
Qual problema atual esta funcionalidade resolveria?

**Solução Proposta**
Descrição de como você imagina que funcione.

**Alternativas Consideradas**
Outras soluções que você considerou.

**Contexto Adicional**
Screenshots, mockups, referencias, etc.
```

## 🏗️ Arquitetura do Projeto

### Backend (Express.js)
```
server/
├── app.js              # Ponto de entrada
├── db/                 # Camada de dados
│   ├── schema.js       # Schema Drizzle ORM
│   ├── drizzle.js      # Configuração ORM
│   └── repos/          # Repository pattern
├── routes/             # Rotas da API
├── middleware/         # Middlewares Express
└── models/             # Modelos legados
```

### Frontend (Vanilla JS)
```
public/
├── sistema.html        # Interface principal
├── sistema.js          # Lógica frontend
├── sistema.css         # Estilos
└── styles.css          # Estilos base
```

### Database
- **Atual**: SQLite (desenvolvimento/MVP)
- **Futuro**: PostgreSQL (produção)
- **ORM**: Drizzle (type-safe, performático)

## 🧪 Testes

### Estrutura de Testes
```
tests/
├── unit/               # Testes unitários
├── integration/        # Testes de integração
├── e2e/               # Testes end-to-end
└── fixtures/          # Dados de teste
```

### Tipos de Teste
1. **Unit**: Testam funções isoladas
2. **Integration**: Testam APIs e database
3. **E2E**: Testam fluxos completos via browser

## 📈 Roadmap

### Sprint Atual
- [ ] Migração completa para Drizzle ORM
- [ ] Testes automatizados
- [ ] CI/CD pipeline

### Próximas Funcionalidades
- [ ] Autenticação/Autorização
- [ ] Notificações em tempo real
- [ ] Upload de arquivos
- [ ] Relatórios avançados
- [ ] API GraphQL
- [ ] Aplicativo mobile

### Long Term
- [ ] Migração para TypeScript
- [ ] Microservices architecture
- [ ] Docker deployment
- [ ] Cloud hosting (AWS/Azure)

## 🤝 Código de Conduta

### Nossos Valores
- **Respeito**: Tratamos todos com dignidade
- **Inclusão**: Valorizamos diversidade de perspectivas
- **Colaboração**: Trabalhamos juntos para soluções melhores
- **Qualidade**: Mantemos altos padrões de código
- **Aprendizado**: Compartilhamos conhecimento

### Comportamentos Esperados
- Use linguagem acolhedora e inclusiva
- Seja respeitoso com opiniões diferentes
- Aceite críticas construtivas
- Foque no que é melhor para a comunidade
- Demonstre empatia com outros membros

### Comportamentos Inaceitáveis
- Linguagem ou imagens sexualizadas
- Comentários depreciativos ou ataques pessoais
- Assédio público ou privado
- Publicar informações privadas sem permissão
- Outras condutas não profissionais

## 📞 Contato

- **Issues**: Use GitHub Issues para bugs e features
- **Discussões**: Use GitHub Discussions para questões gerais
- **Email**: [seu-email@exemplo.com] para questões sensíveis

## 🙏 Reconhecimentos

Obrigado a todos os contribuidores que tornaram este projeto possível!

### Contributors
<!-- Este espaço será preenchido automaticamente -->

---

**Juntos construímos um sistema melhor! 🚀**
