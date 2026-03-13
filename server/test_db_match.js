const db = require('./db');

async function test() {
  console.log('Testing multi-line query match...');
  
  // Simulated multiline query from index.js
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
  
  if (result.rows && result.rows.length > 0) {
    console.log('SUCCESS: Found', result.rows.length, 'employees');
    console.log('First employee:', result.rows[0].name);
  } else {
    console.error('FAILED: No employees found');
    process.exit(1);
  }
}

test();
