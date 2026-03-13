const db = require('./db');

const migrationData = [
  { "name": "J Ezhumalai (Mes)", "initial_advance": 160000, "total_wages": 7956, "rate": 120, "employee_id": "EMP-001" },
  { "name": "S Ezhumalai", "initial_advance": 180000, "total_wages": 9012, "rate": 120, "employee_id": "EMP-002" },
  { "name": "R Ramalingam", "initial_advance": 200000, "total_wages": 12144, "rate": 120, "employee_id": "EMP-003" },
  { "name": "N Nagappan", "initial_advance": 120000, "total_wages": 7248, "rate": 120, "employee_id": "EMP-004" },
  { "name": "N Viswanathan", "initial_advance": 170000, "total_wages": 6372, "rate": 120, "employee_id": "EMP-005" },
  { "name": "K Sakthivel", "initial_advance": 160000, "total_wages": 9444, "rate": 120, "employee_id": "EMP-006" },
  { "name": "A Ezhumalai", "initial_advance": 185840, "total_wages": 5388, "rate": 120, "employee_id": "EMP-007" },
  { "name": "S Mani", "initial_advance": 150064, "total_wages": 3328, "rate": 130, "employee_id": "EMP-008" },
  { "name": "C Ravichandran", "initial_advance": 80000, "total_wages": 7332, "rate": 130, "employee_id": "EMP-009" },
  { "name": "A Murugan", "initial_advance": 0, "total_wages": 564, "rate": 120, "employee_id": "EMP-010" },
  { "name": "E Chinnathambi", "initial_advance": 0, "total_wages": 5004, "rate": 120, "employee_id": "EMP-011" },
  { "name": "S Kumar", "initial_advance": 80000, "total_wages": 6331, "rate": 130, "employee_id": "EMP-012" },
  { "name": "K Murugan", "initial_advance": 110000, "total_wages": 8670, "rate": 100, "employee_id": "EMP-013" },
  { "name": "S Kannan", "initial_advance": 110000, "total_wages": 9140, "rate": 100, "employee_id": "EMP-014" },
  { "name": "C Nagamani", "initial_advance": 132000, "total_wages": 10230, "rate": 100, "employee_id": "EMP-015" },
  { "name": "M Kanniyappan", "initial_advance": 160000, "total_wages": 10930, "rate": 100, "employee_id": "EMP-016" },
  { "name": "G Vijayakumar", "initial_advance": 100000, "total_wages": 6860, "rate": 100, "employee_id": "EMP-017" },
  { "name": "S Raja", "initial_advance": 82500, "total_wages": 6890, "rate": 100, "employee_id": "EMP-018" },
  { "name": "T Perumal", "initial_advance": 70000, "total_wages": 4460, "rate": 100, "employee_id": "EMP-019" }
];

async function runMigration() {
  console.log('Starting migration...');
  
  for (const item of migrationData) {
    try {
      // 1. Create Employee
      const empRes = await db.query(
        'INSERT INTO Employees (name, employee_id, join_date, initial_advance, default_rate) VALUES ($1, $2, $3, $4, $5)',
        [item.name, item.employee_id, '2026-03-13', item.initial_advance, item.rate]
      );
      
      const empId = empRes.lastID;
      
      // 2. Add Cumulative Wages as a single transaction
      if (item.total_wages > 0) {
        await db.query(
          'INSERT INTO Transactions (employee_id, transaction_date, transaction_type, bricks_produced, rate, amount, notes) VALUES ($1, $2, $3, $4, $5, $6, $7)',
          [empId, '2026-03-13', 'WAGE', 0, item.rate, item.total_wages, 'Cumulative migration from Excel']
        );
      }
      
      console.log(`Migrated: ${item.name}`);
    } catch (err) {
      console.error(`Failed to migrate ${item.name}:`, err.message);
    }
  }
  
  console.log('Migration finished.');
  process.exit(0);
}

runMigration();
