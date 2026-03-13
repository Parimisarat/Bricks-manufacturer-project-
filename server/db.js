const fs = require('fs');
const path = require('path');

// Use absolute path for Windows compatibility
const dbPath = path.join('D:', 'Brick', 'server', 'database.json');
console.log('[DB] Database path:', dbPath);

// Initial structure if file doesn't exist
if (!fs.existsSync(dbPath)) {
  console.log('[DB] Creating new database file...');
  fs.writeFileSync(dbPath, JSON.stringify({
    Employees: [],
    Transactions: []
  }, null, 2));
}

function getData() {
  try {
    return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  } catch (err) {
    console.error('[DB] Error reading database:', err.message);
    return { Employees: [], Transactions: [] };
  }
}

function saveData(data) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
    console.log('[DB] Data saved successfully. File size:', fs.statSync(dbPath).size);
  } catch (err) {
    console.error('[DB] Error saving database:', err.message);
  }
}

module.exports = {
  query: async (text, params) => {
    // Normalize whitespace for easier matching
    const normalizedText = text.replace(/\s+/g, ' ').trim().toLowerCase();
    console.log('[DB] Query:', normalizedText.substring(0, 50) + '...', 'Params:', params);
    const data = getData();
    const queryLower = normalizedText;

    // --- EMPLOYEE QUERIES ---
    if (queryLower.includes('insert into employees')) {
      const [name, emp_id, join_date, advance, rate] = params;
      const newEmp = {
        id: data.Employees.length + 1,
        name,
        employee_id: emp_id,
        join_date,
        initial_advance: parseFloat(advance),
        default_rate: parseFloat(rate),
        is_active: true,
        created_at: new Date().toISOString()
      };
      data.Employees.push(newEmp);
      saveData(data);
      console.log('[DB] Inserted Employee:', name, 'ID:', newEmp.id);
      return { rows: [newEmp], lastID: newEmp.id };
    }

    if (queryLower.includes('select * from employees where id =')) {
      const id = params[0];
      const emp = data.Employees.find(e => e.id === parseInt(id));
      return { rows: emp ? [emp] : [] };
    }

    if (queryLower.includes('select e.*')) {
      const result = data.Employees.filter(e => e.is_active).map(e => {
        const txs = data.Transactions.filter(t => t.employee_id === e.id);
        const advances = txs.filter(t => t.transaction_type === 'ADVANCE').reduce((sum, t) => sum + t.amount, 0);
        const deductions = txs.filter(t => t.transaction_type === 'WAGE' || t.transaction_type === 'DEDUCTION').reduce((sum, t) => sum + t.amount, 0);
        const wages = txs.filter(t => t.transaction_type === 'WAGE').reduce((sum, t) => sum + t.amount, 0);
        
        return {
          ...e,
          current_balance: (advances + e.initial_advance) - deductions,
          total_earned: wages
        };
      });
      console.log('[DB] Dashboard SELECT: returned', result.length, 'employees');
      return { rows: result };
    }

    // --- TRANSACTION QUERIES ---
    if (queryLower.includes('insert into transactions')) {
      const [emp_id, date, type, bricks, rate, amount, notes] = params;
      const newTx = {
        id: data.Transactions.length + 1,
        employee_id: parseInt(emp_id),
        transaction_date: date,
        transaction_type: type,
        bricks_produced: bricks,
        rate: rate,
        amount: parseFloat(amount),
        notes,
        created_at: new Date().toISOString()
      };
      data.Transactions.push(newTx);
      saveData(data);
      console.log('[DB] Inserted Transaction:', type, 'for Employee:', emp_id);
      return { rows: [newTx], lastID: newTx.id };
    }

    if (queryLower.includes('select * from transactions where employee_id =')) {
      const id = params[0];
      const txs = data.Transactions.filter(t => t.employee_id === parseInt(id))
        .sort((a,b) => new Date(b.transaction_date) - new Date(a.transaction_date));
      return { rows: txs };
    }

    return { rows: [] };
  }
};
