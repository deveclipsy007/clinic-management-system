# Guia Prático sobre ORM (Object-Relational Mapping)

## ✨ O que é um ORM?
ORM significa **Object-Relational Mapping** (Mapeamento Objeto-Relacional). É uma técnica (e também ferramentas específicas) que serve para **ligar o mundo da programação (objetos)** ao **mundo dos bancos de dados relacionais (tabelas, colunas e linhas)**.

Em outras palavras: o ORM é como um **tradutor** entre a sua aplicação e o banco de dados. Ele permite que você trabalhe com classes, funções e objetos no código, enquanto ele se encarrega de gerar o SQL necessário para salvar, consultar, atualizar e apagar dados.

---

## 🔑 Por que usar um ORM?
1. **Produtividade**: você não precisa escrever SQL bruto para cada operação simples.  
2. **Portabilidade**: facilita trocar de banco (ex.: SQLite para PostgreSQL) sem reescrever toda a lógica.  
3. **Organização**: mantém os dados estruturados como objetos, o que combina bem com linguagens modernas.  
4. **Segurança**: ajuda a prevenir SQL Injection ao usar queries parametrizadas.  
5. **Migrations**: muitas ferramentas de ORM trazem suporte a **migrações versionadas**, para alterar o schema de forma controlada.

---

## 🛠️ Exemplos de ORMs Populares
- **Prisma** (TypeScript/Node.js)  
- **Drizzle ORM** (TypeScript/Node.js, mais leve e tipado)  
- **SQLAlchemy** (Python)  
- **Entity Framework** (C#/.NET)  
- **Django ORM** (Python, dentro do framework Django)

---

## 🚀 Conceitos Essenciais de ORM

### 1. **Modelos**
Representações de tabelas do banco em forma de classes ou objetos.  
Exemplo:
```ts
// Exemplo com Prisma
model User {
  id    String @id @default(uuid())
  email String @unique
  name  String
}
```
Esse código gera uma tabela `users` com colunas `id`, `email` e `name`.

---

### 2. **Consultas (Queries)**
Você escreve código no estilo da linguagem, e o ORM gera o SQL.  
Exemplo:
```ts
const users = await prisma.user.findMany();
```
O ORM traduz isso para:  
```sql
SELECT * FROM users;
```

---

### 3. **Migrations**
São como um **histórico de alterações no banco**. Em vez de mexer direto no banco, você cria arquivos de migração que adicionam/alteram tabelas e colunas.

Exemplo com Drizzle:
```bash
drizzle-kit generate:sqlite
```
Isso gera scripts que documentam e aplicam mudanças de forma segura.

---

### 4. **Seeds**
Scripts que inserem dados iniciais no banco (ex.: usuário admin padrão).  
Eles são **idempotentes**: podem rodar várias vezes sem duplicar dados.

---

## 📐 Melhores Práticas com ORM
1. Use **UUID** ou **ULID** como IDs primários (migração mais simples entre bancos).  
2. Mantenha **migrations versionadas** no repositório.  
3. Separe **camada de acesso a dados** (repos) do resto do código.  
4. Não abuse do ORM para consultas muito complexas — às vezes SQL puro é mais eficiente.  
5. Teste seu schema em **dois dialetos** se planeja migrar de SQLite para PostgreSQL.

---

## 🎯 Vantagens e Desvantagens

### ✅ Vantagens
- Velocidade no desenvolvimento  
- Menos código SQL manual  
- Padronização entre bancos  
- Ferramentas de migração integradas

### ⚠️ Desvantagens
- Pode gerar queries não otimizadas (precisa monitorar)  
- Menos controle fino que SQL manual  
- Em cenários de **alta performance** ou **queries complexas**, SQL escrito à mão ainda é melhor

---

## 📚 Recursos Recomendados
- [Documentação do Prisma](https://www.prisma.io/docs)  
- [Documentação do Drizzle ORM](https://orm.drizzle.team/)  
- [SQLAlchemy Docs](https://www.sqlalchemy.org/)  
- Livro: *Database Design for Mere Mortals* (Hernandez) — para fundamentos relacionais  
- Livro: *Designing Data-Intensive Applications* (Kleppmann) — para visão moderna

---

## 🌟 Em resumo
Um **ORM** é seu **ajudante inteligente** para trabalhar com bancos de dados. Ele te dá velocidade, organização e segurança, além de preparar o terreno para crescer: começar com SQLite (simples e leve) e depois migrar para PostgreSQL (forte e escalável) sem dores de cabeça.

