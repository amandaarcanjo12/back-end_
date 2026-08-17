const path = require('path');
const express = require('express');
const cors = require('cors');
const { get, all, run, initDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));


function formatProductRow(row) {
  return {
    id: row.id,
    title: row.nome,
    name: row.nome,
    category: row.categoria,
    price: Number(row.preco),
    preparationTime: Number(row.tempo_preparo),
    emoji: row.emoji,
    likesCount: Number(row.total_curtidas || 0),
    commentsCount: Number(row.total_comentarios || 0),
    likedByCurrentUser: Number(row.curtida_usuario_logado || 0) > 0,
    averageRating: row.media_nota ? Number(row.media_nota) : null,
  };
}


async function getGlobalStats() {
  const stats = await get(`
    SELECT
      COUNT(ped.id) AS total_pedidos,
      COALESCE(SUM(ped.quantidade * prod.preco), 0) AS valor_total
    FROM pedidos ped
    JOIN produtos prod ON ped.produto_id = prod.id
  `);
  return {
    totalOrders: Number(stats.total_pedidos || 0),
    totalSpent: Number(stats.valor_total || 0),
  };
}


async function getUserStats(userId) {
  const stats = await get(
    `SELECT
      COUNT(ped.id) AS total_pedidos,
      COALESCE(SUM(ped.quantidade * prod.preco), 0) AS valor_total
    FROM pedidos ped
    JOIN produtos prod ON ped.produto_id = prod.id
    WHERE ped.usuario_id = ?`,
    [userId]
  );
  return {
    totalOrders: Number(stats.total_pedidos || 0),
    totalSpent: Number(stats.valor_total || 0),
  };
}

app.get('/api/company', async (req, res) => {
  try {
    const company = await get('SELECT id, nome, url_logo FROM empresa WHERE id = 1');
    const userId = Number(req.query.userId || 0);
    const stats = userId ? await getUserStats(userId) : await getGlobalStats();

    res.json({
      company: {
        id: company ? company.id : 1,
        name: company ? company.nome : 'CoffeeHouse',
        logoUrl: company ? company.url_logo : 'CoffeeHouse.png',
      },
      stats,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao carregar dados da empresa.' });
  }
});


app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    
    if (!email || !password) {
      return res.status(400).json({ message: 'email ou senha obrigatório' });
    }

    const user = await get(
      'SELECT id, nome, senha FROM usuarios WHERE (nome = ? OR email = ?) AND senha = ?',
      [email, email, password]
    );

    if (!user) {
      return res.status(401).json({ message: 'email ou senha incorreta' });
    }

    const stats = await getUserStats(user.id);

    res.json({
      user: {
        id: user.id,
        name: user.nome,
      },
      stats,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro no login.' });
  }
});


app.get('/api/products', async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page || 1), 1);
    const limit = 4;
    const offset = (page - 1) * limit;
    const category = req.query.type || req.query.category || '';
    const currentUserId = Number(req.query.currentUserId || req.query.userId || 0);

    const where = [];
    const params = [];

    if (category) {
      where.push('p.categoria = ?');
      params.push(category);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const totalRow = await get(`SELECT COUNT(*) AS total FROM produtos p ${whereSql}`, params);

    const rows = await all(
      `SELECT
        p.id,
        p.nome,
        p.categoria,
        p.preco,
        p.tempo_preparo,
        p.emoji,
        (SELECT COUNT(*) FROM curtidas c WHERE c.produto_id = p.id) AS total_curtidas,
        (SELECT COUNT(*) FROM avaliacoes a WHERE a.produto_id = p.id) AS total_comentarios,
        (SELECT COUNT(*) FROM curtidas c2 WHERE c2.produto_id = p.id AND c2.usuario_id = ?) AS curtida_usuario_logado,
        (SELECT AVG(a.nota) FROM avaliacoes a WHERE a.produto_id = p.id) AS media_nota
       FROM produtos p
       ${whereSql}
       ORDER BY p.id ASC
       LIMIT ? OFFSET ?`,
      [currentUserId, ...params, limit, offset]
    );

    const total = Number(totalRow.total || 0);

    res.json({
      data: rows.map(formatProductRow),
      page,
      totalPages: Math.max(Math.ceil(total / limit), 1),
      total,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao carregar produtos.' });
  }
});


app.post('/api/products/:id/like', async (req, res) => {
  try {
    const productId = Number(req.params.id);
    const { userId } = req.body;

    if (!userId) {
      return res.status(401).json({ message: 'Usuário não autenticado.' });
    }

    const existing = await get(
      'SELECT usuario_id FROM curtidas WHERE usuario_id = ? AND produto_id = ?',
      [userId, productId]
    );

    let liked = false;
    if (existing) {
      await run('DELETE FROM curtidas WHERE usuario_id = ? AND produto_id = ?', [userId, productId]);
    } else {
      await run('INSERT INTO curtidas (usuario_id, produto_id) VALUES (?, ?)', [userId, productId]);
      liked = true;
    }

    const countRow = await get('SELECT COUNT(*) AS total FROM curtidas WHERE produto_id = ?', [productId]);

    res.json({
      liked,
      likesCount: Number(countRow.total || 0),
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao processar curtida.' });
  }
});


app.post('/api/products/:id/comments', async (req, res) => {
  try {
    const productId = Number(req.params.id);
    const { userId, content, rating } = req.body;

    if (!content || content.trim().length <= 2) {
      return res.status(400).json({ message: 'não é possível enviar um comentário vazio' });
    }

    const nota = Number(rating || 5);

    await run(
      'INSERT INTO avaliacoes (produto_id, nota, comentario, data_avaliacao) VALUES (?, ?, ?, NOW())',
      [productId, nota, content.trim()]
    );

    const countRow = await get('SELECT COUNT(*) AS total FROM avaliacoes WHERE produto_id = ?', [productId]);

    res.status(201).json({
      commentsCount: Number(countRow.total || 0),
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao salvar comentário.' });
  }
});


app.post('/api/orders', async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    if (!userId || !productId || !quantity || Number(quantity) <= 0) {
      return res.status(400).json({ message: 'Campo obrigatório' });
    }

    const product = await get('SELECT preco FROM produtos WHERE id = ?', [productId]);
    if (!product) {
      return res.status(404).json({ message: 'Produto não encontrado.' });
    }

    await run(
      'INSERT INTO pedidos (produto_id, usuario_id, quantidade, data_pedido) VALUES (?, ?, ?, NOW())',
      [productId, userId, Number(quantity)]
    );

    const stats = await getUserStats(userId);

    res.status(201).json({
      message: 'Pedido realizado com sucesso!',
      stats,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao efetuar pedido.' });
  }
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor CoffeeHouse rodando na porta ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Falha ao inicializar o banco de dados:', err);
  });