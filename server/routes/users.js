const express = require('express');
const router = express.Router();
const crypto = require('crypto');

const { all, get, run } = require('../models/database');

// Função simples para hash de senha (em produção, usar bcrypt)
function hashPassword(password) {
  return crypto.createHash('sha256').update(password + 'salt_clinica').digest('hex');
}

function verifyPassword(password, hash) {
  return hashPassword(password) === hash;
}

// GET /api/users - Listar todos os usuários com paginação
router.get('/', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '20', 10)));
    const offset = (page - 1) * limit;

    const where = [];
    const params = [];
    if (q) {
      const like = `%${q}%`;
      where.push('(username LIKE ? OR email LIKE ? OR full_name LIKE ?)');
      params.push(like, like, like);
    }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

    // Contar total de registros
    const countRow = await get(
      `SELECT COUNT(*) as cnt FROM users ${whereSql}`,
      params
    );

    // Buscar dados paginados (sem senha)
    const rows = await all(
      `SELECT id, username, email, full_name, role, active, last_login, created_at, updated_at 
       FROM users ${whereSql} ORDER BY full_name LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      data: rows,
      pagination: {
        total: countRow?.cnt || 0,
        page,
        limit,
        pages: Math.ceil((countRow?.cnt || 0) / limit)
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:id - Buscar usuário por ID
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const user = await get(
      'SELECT id, username, email, full_name, role, active, last_login, created_at, updated_at FROM users WHERE id = ?', 
      [id]
    );
    
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// POST /api/users - Criar novo usuário
router.post('/', async (req, res, next) => {
  try {
    const {
      username,
      email,
      password,
      full_name,
      role = 'user',
      active = 1
    } = req.body || {};

    if (!username || !email || !password || !full_name) {
      return res.status(400).json({ error: 'Username, email, senha e nome completo são obrigatórios' });
    }

    if (!['admin', 'manager', 'user'].includes(role)) {
      return res.status(400).json({ error: 'Tipo de usuário inválido' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Senha deve ter pelo menos 6 caracteres' });
    }

    // Verificar se username já existe
    const existingUsername = await get('SELECT id FROM users WHERE username = ?', [username]);
    if (existingUsername) {
      return res.status(400).json({ error: 'Nome de usuário já está em uso' });
    }

    // Verificar se email já existe
    const existingEmail = await get('SELECT id FROM users WHERE email = ?', [email]);
    if (existingEmail) {
      return res.status(400).json({ error: 'Email já está em uso' });
    }

    const passwordHash = hashPassword(password);

    const result = await run(
      `INSERT INTO users (username, email, password_hash, full_name, role, active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [username, email, passwordHash, full_name, role, active]
    );

    const newUser = await get(
      'SELECT id, username, email, full_name, role, active, created_at FROM users WHERE id = ?', 
      [result.id]
    );
    res.status(201).json(newUser);
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT') {
      return res.status(400).json({ error: 'Username ou email já existem' });
    }
    next(err);
  }
});

// PUT /api/users/:id - Atualizar usuário
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const {
      username,
      email,
      password,
      full_name,
      role,
      active
    } = req.body || {};

    if (!username || !email || !full_name) {
      return res.status(400).json({ error: 'Username, email e nome completo são obrigatórios' });
    }

    if (role && !['admin', 'manager', 'user'].includes(role)) {
      return res.status(400).json({ error: 'Tipo de usuário inválido' });
    }

    // Verificar se usuário existe
    const existing = await get('SELECT id FROM users WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    // Verificar se username já existe em outro usuário
    const duplicatedUsername = await get('SELECT id FROM users WHERE username = ? AND id != ?', [username, id]);
    if (duplicatedUsername) {
      return res.status(400).json({ error: 'Nome de usuário já está em uso' });
    }

    // Verificar se email já existe em outro usuário
    const duplicatedEmail = await get('SELECT id FROM users WHERE email = ? AND id != ?', [email, id]);
    if (duplicatedEmail) {
      return res.status(400).json({ error: 'Email já está em uso' });
    }

    let updateQuery = `UPDATE users SET username = ?, email = ?, full_name = ?, role = ?, active = ?`;
    let params = [username, email, full_name, role || 'user', active !== undefined ? active : 1];

    // Se senha foi fornecida, incluir no update
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ error: 'Senha deve ter pelo menos 6 caracteres' });
      }
      updateQuery += `, password_hash = ?`;
      params.push(hashPassword(password));
    }

    updateQuery += ` WHERE id = ?`;
    params.push(id);

    await run(updateQuery, params);

    const updatedUser = await get(
      'SELECT id, username, email, full_name, role, active, last_login, created_at, updated_at FROM users WHERE id = ?', 
      [id]
    );
    res.json(updatedUser);
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT') {
      return res.status(400).json({ error: 'Username ou email já existem' });
    }
    next(err);
  }
});

// DELETE /api/users/:id - Deletar usuário
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    
    // Verificar se usuário existe
    const user = await get('SELECT id, role FROM users WHERE id = ?', [id]);
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    // Não permitir deletar o último admin
    if (user.role === 'admin') {
      const adminCount = await get('SELECT COUNT(*) as cnt FROM users WHERE role = "admin" AND active = 1');
      if (adminCount.cnt <= 1) {
        return res.status(400).json({ error: 'Não é possível excluir o último administrador do sistema' });
      }
    }

    await run('DELETE FROM users WHERE id = ?', [id]);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// POST /api/users/login - Login básico (simplificado)
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({ error: 'Username e senha são obrigatórios' });
    }

    const user = await get(
      'SELECT id, username, email, full_name, role, active, password_hash FROM users WHERE username = ? OR email = ?', 
      [username, username]
    );

    if (!user || !user.active) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    if (!verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Atualizar último login
    await run('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);

    // Retornar dados do usuário (sem senha)
    const { password_hash, ...userWithoutPassword } = user;
    res.json({
      user: userWithoutPassword,
      message: 'Login realizado com sucesso'
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;