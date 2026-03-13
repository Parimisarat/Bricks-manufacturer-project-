const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// --- ROUTES ---

// GET /api/employees - Get all active employees with their current balance
app.get('/api/employees', async (req, res) => {
  try {
    const query = `
      SELECT 
        e.*,
        (
          COALESCE((SELECT SUM(amount) FROM Transactions WHERE employee_id = e.id AND transaction_type = 'ADVANCE'), 0) + e.initial_advance -
          COALESCE((SELECT SUM(amount) FROM Transactions WHERE employee_id = e.id AND (transaction_type = 'WAGE' OR transaction_type = 'DEDUCTION')), 0)
        ) as current_balance,
        COALESCE((SELECT SUM(amount) FROM Transactions WHERE employee_id = e.id AND transaction_type = 'WAGE'), 0) as total_earned
      FROM Employees e
      WHERE e.is_active = TRUE
      ORDER BY e.name ASC
    `;
    const result = await db.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/employees/:id - Get specific employee and their ledger
app.get('/api/employees/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const empResult = await db.query('SELECT * FROM Employees WHERE id = $1', [id]);
    if (empResult.rows.length === 0) return res.status(404).json({ error: 'Employee not found' });

    const transactionsResult = await db.query(
      'SELECT * FROM Transactions WHERE employee_id = $1 ORDER BY transaction_date DESC, created_at DESC',
      [id]
    );

    res.json({
      employee: empResult.rows[0],
      transactions: transactionsResult.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/employees - Create new employee
app.post('/api/employees', async (req, res) => {
  try {
    const { name, employee_id, join_date, initial_advance, default_rate } = req.body;
    const result = await db.query(
      'INSERT INTO Employees (name, employee_id, join_date, initial_advance, default_rate) VALUES ($1, $2, $3, $4, $5)',
      [name, employee_id, join_date, initial_advance, default_rate]
    );
    // Fetch the inserted record to return it
    const newEmp = await db.query('SELECT * FROM Employees WHERE id = $1', [result.lastID]);
    res.status(201).json(newEmp.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// POST /api/transactions - Log a new entry
app.post('/api/transactions', async (req, res) => {
  try {
    const { employee_id, transaction_date, transaction_type, bricks_produced, rate, amount, notes } = req.body;
    
    let finalAmount = amount;
    if (transaction_type === 'WAGE') {
      finalAmount = (bricks_produced / 1000) * rate;
    }

    const result = await db.query(
      `INSERT INTO Transactions (employee_id, transaction_date, transaction_type, bricks_produced, rate, amount, notes) 
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [employee_id, transaction_date, transaction_type, bricks_produced, rate, finalAmount, notes]
    );
    
    const newTx = await db.query('SELECT * FROM Transactions WHERE id = $1', [result.lastID]);
    res.status(201).json(newTx.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
