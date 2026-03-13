-- Employees Table
CREATE TABLE IF NOT EXISTS Employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    employee_id VARCHAR(50),
    join_date DATE NOT NULL,
    initial_advance DECIMAL(15, 2) NOT NULL,
    default_rate DECIMAL(15, 2) NOT NULL, -- Rate per 1000 bricks
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions Table
CREATE TABLE IF NOT EXISTS Transactions (
    id SERIAL PRIMARY KEY,
    employee_id INT REFERENCES Employees(id) ON DELETE CASCADE,
    transaction_date DATE NOT NULL,
    transaction_type VARCHAR(50) NOT NULL, -- 'WAGE', 'ADVANCE', 'DEDUCTION'
    bricks_produced INT, -- Only for 'WAGE'
    rate DECIMAL(15, 2), -- Only for 'WAGE'
    amount DECIMAL(15, 2) NOT NULL, -- Calculated wage or advance/deduction amount
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
