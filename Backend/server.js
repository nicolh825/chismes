const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');


const app = express();
app.use(cors());
app.use(express.json());


const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'chismes',
  password: 'tu_password',
  port: 5432,
});


app.get('/chismes', async (req, res) => {
  const r = await pool.query(
    'SELECT c.id, c.contenido, c.reacciones, cat.nombre AS categoria FROM chismes c LEFT JOIN categorias cat ON c.categoria_id = cat.id ORDER BY c.id DESC'
  );
  res.json(r.rows);
});


app.post('/chismes', async (req, res) => {
  const { contenido, categoria_id } = req.body;
  const r = await pool.query(
    'INSERT INTO chismes (contenido, categoria_id) VALUES ($1, $2) RETURNING *',
    [contenido, categoria_id || 1]
  );
  res.status(201).json(r.rows[0]);
});


app.put('/chismes/:id/reaccionar', async (req, res) => {
  const r = await pool.query(
    'UPDATE chismes SET reacciones = reacciones + 1 WHERE id = $1 RETURNING *',
    [req.params.id]
  );
  res.json(r.rows[0]);
});


app.delete('/chismes/:id', async (req, res) => {
  await pool.query('DELETE FROM chismes WHERE id = $1', [req.params.id]);
  res.json({ ok: true });
});


app.listen(3000, () => console.log('API en puerto 3000'));
