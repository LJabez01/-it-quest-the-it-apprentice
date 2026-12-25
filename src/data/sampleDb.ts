// ============================================================
// Bayanihan Corp. — sample company database (fictional data)
// It runs on a REAL SQLite engine (sql.js / WebAssembly) in your browser.
// ============================================================

export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE departments (
  dept_code   TEXT PRIMARY KEY,
  dept_name   TEXT NOT NULL,
  location    TEXT,
  budget      INTEGER
);

CREATE TABLE employees (
  emp_id      INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  department  TEXT REFERENCES departments(dept_code),
  position    TEXT,
  salary      INTEGER,
  hire_date   TEXT,
  email       TEXT UNIQUE
);

CREATE TABLE projects (
  project_id    INTEGER PRIMARY KEY,
  project_name  TEXT NOT NULL,
  dept_code     TEXT REFERENCES departments(dept_code),
  budget        INTEGER,
  status        TEXT,
  start_date    TEXT,
  end_date      TEXT
);

CREATE TABLE assignments (
  assignment_id   INTEGER PRIMARY KEY,
  emp_id          INTEGER REFERENCES employees(emp_id),
  project_id      INTEGER REFERENCES projects(project_id),
  role            TEXT,
  hours_per_week  INTEGER
);

CREATE TABLE assets (
  asset_id       INTEGER PRIMARY KEY,
  asset_tag      TEXT UNIQUE NOT NULL,
  type           TEXT,
  brand          TEXT,
  assigned_to    INTEGER REFERENCES employees(emp_id),
  purchase_date  TEXT,
  status         TEXT
);

CREATE TABLE tickets (
  ticket_id    INTEGER PRIMARY KEY,
  emp_id       INTEGER REFERENCES employees(emp_id),
  category     TEXT,
  description  TEXT,
  priority     TEXT,
  status       TEXT,
  created_at   TEXT
);
`;

const emp = (id: number, name: string, dept: string, pos: string, sal: number, hired: string) => {
  const parts = name.toLowerCase().split(' ');
  const email = `${parts[0]}.${parts.slice(1).join('').replace(/\s/g, '')}@bayanihancorp.ph`;
  return `(${id}, '${name}', '${dept}', '${pos}', ${sal}, '${hired}', '${email}')`;
};

export const SEED_SQL = `
INSERT INTO departments VALUES
 ('IT', 'Information Technology', '3rd Floor', 2500000),
 ('HR', 'Human Resources', '2nd Floor', 900000),
 ('Finance', 'Finance', '2nd Floor', 1200000),
 ('Sales', 'Sales', '1st Floor', 1800000),
 ('Operations', 'Operations', 'Warehouse', 1500000),
 ('Marketing', 'Marketing', '1st Floor', 1100000);

INSERT INTO employees VALUES
 ${[
   emp(1, 'Juan Dela Cruz', 'IT', 'IT Manager', 85000, '2016-03-14'),
   emp(2, 'Maria Santos', 'IT', 'System Administrator', 62000, '2019-07-01'),
   emp(3, 'Paolo Reyes', 'IT', 'Network Technician', 38000, '2022-02-15'),
   emp(4, 'Kristine Lim', 'IT', 'Help Desk Technician', 28000, '2023-06-05'),
   emp(5, 'Mark Villanueva', 'IT', 'Database Administrator', 70000, '2018-09-10'),
   emp(6, 'Liza Mercado', 'HR', 'HR Manager', 75000, '2015-05-20'),
   emp(7, 'Joy Aquino', 'HR', 'HR Assistant', 24000, '2023-01-09'),
   emp(8, 'Mark Tan', 'HR', 'Recruiter', 32000, '2021-11-03'),
   emp(9, 'Grace Bautista', 'Finance', 'Finance Supervisor', 68000, '2017-08-21'),
   emp(10, 'Ben Castillo', 'Finance', 'Accountant', 45000, '2020-04-13'),
   emp(11, 'Carla Santos', 'Finance', 'Accounting Clerk', 26000, '2024-02-01'),
   emp(12, 'Gino Ramirez', 'Finance', 'Financial Analyst', 52000, '2022-10-17'),
   emp(13, 'Ramon Garcia', 'Sales', 'Sales Manager', 80000, '2016-11-28'),
   emp(14, 'Andrea Flores', 'Sales', 'Sales Representative', 30000, '2023-03-20'),
   emp(15, 'Kevin Mendoza', 'Sales', 'Sales Representative', 29000, '2024-05-06'),
   emp(16, 'Patricia Gomez', 'Sales', 'Account Executive', 41000, '2021-07-19'),
   emp(17, 'Nestor Villanueva', 'Operations', 'Operations Manager', 72000, '2014-02-03'),
   emp(18, 'Rico Torres', 'Operations', 'Warehouse Supervisor', 35000, '2020-09-14'),
   emp(19, 'Lea Pascual', 'Operations', 'Logistics Coordinator', 27000, '2023-08-28'),
   emp(20, 'Bea Navarro', 'Marketing', 'Marketing Specialist', 34000, '2022-04-11'),
   emp(21, 'Sofia Cruz', 'Marketing', 'Marketing Manager', 78000, '2017-01-16'),
   emp(22, 'Daniel Santos', 'Marketing', 'Graphic Designer', 31000, '2021-03-08'),
   emp(23, 'Rhea Bautista', 'HR', 'Admin Officer', 27000, '2022-06-27'),
   emp(24, 'Jerome Lim', 'IT', 'Junior Developer', 33000, '2024-01-15'),
   emp(25, 'Angela Reyes', 'Finance', 'Payroll Officer', 38000, '2019-12-02'),
 ].join(',\n ')};

INSERT INTO projects VALUES
 (1, 'Network Upgrade 2026', 'IT', 1200000, 'Ongoing', '2026-02-01', '2026-12-31'),
 (2, 'HRIS Migration', 'HR', 650000, 'Ongoing', '2026-04-15', '2027-03-31'),
 (3, 'Payroll Automation', 'Finance', 480000, 'Completed', '2025-06-01', '2026-01-31'),
 (4, 'Customer Portal', 'Sales', 900000, 'Ongoing', '2026-05-01', '2027-06-30'),
 (5, 'Warehouse Scanner Rollout', 'Operations', 350000, 'Planned', '2027-01-15', '2027-05-31'),
 (6, 'Brand Refresh Campaign', 'Marketing', 300000, 'Completed', '2025-09-01', '2026-02-28'),
 (7, 'Cybersecurity Awareness', 'IT', 150000, 'Ongoing', '2026-08-01', '2026-12-15'),
 (8, 'Sales Dashboard', 'Sales', 220000, 'Planned', '2027-02-01', '2027-04-30');

INSERT INTO assignments VALUES
 (1, 1, 1, 'Project Lead', 10),
 (2, 3, 1, 'Network Technician', 30),
 (3, 2, 1, 'System Admin', 15),
 (4, 5, 2, 'Database Migration', 20),
 (5, 7, 2, 'Data Encoder', 15),
 (6, 10, 3, 'Accountant', 10),
 (7, 24, 3, 'Developer', 25),
 (8, 14, 4, 'Sales Liaison', 8),
 (9, 24, 4, 'Developer', 15),
 (10, 4, 7, 'Trainer', 10),
 (11, 21, 6, 'Campaign Lead', 20),
 (12, 22, 6, 'Designer', 30),
 (13, 13, 4, 'Sponsor', 4),
 (14, 18, 5, 'Site Coordinator', 10),
 (15, 5, 8, 'Data Engineer', 10);

INSERT INTO assets VALUES
 (1, 'LT-0101', 'Laptop', 'Lenovo', 3, '2023-02-10', 'In Use'),
 (2, 'LT-0102', 'Laptop', 'Dell', 2, '2021-08-15', 'In Use'),
 (3, 'LT-0118', 'Laptop', 'HP', 4, '2023-06-01', 'For Repair'),
 (4, 'LT-0125', 'Laptop', 'Lenovo', 24, '2024-01-15', 'In Use'),
 (5, 'LT-0142', 'Laptop', 'Dell', 15, '2022-11-20', 'Missing'),
 (6, 'LT-0150', 'Laptop', 'Acer', NULL, '2020-03-02', 'Retired'),
 (7, 'LT-0151', 'Laptop', 'HP', 1, '2024-03-11', 'In Use'),
 (8, 'DT-0201', 'Desktop', 'HP', 10, '2020-04-13', 'In Use'),
 (9, 'DT-0202', 'Desktop', 'Dell', 9, '2019-02-01', 'In Use'),
 (10, 'DT-0207', 'Desktop', 'Lenovo', 17, '2018-05-22', 'For Repair'),
 (11, 'DT-0210', 'Desktop', 'HP', NULL, '2022-07-07', 'Available'),
 (12, 'MN-0301', 'Monitor', 'Samsung', 10, '2021-01-05', 'In Use'),
 (13, 'MN-0302', 'Monitor', 'LG', NULL, '2023-09-09', 'Available'),
 (14, 'PR-0401', 'Printer', 'HP', NULL, '2019-10-10', 'In Use'),
 (15, 'PR-0402', 'Printer', 'Epson', NULL, '2022-03-15', 'For Repair'),
 (16, 'LT-0160', 'Laptop', 'Lenovo', 14, '2023-03-20', 'For Repair'),
 (17, 'PH-0501', 'Phone', 'Samsung', 13, '2024-02-02', 'In Use'),
 (18, 'LT-0163', 'Laptop', 'Dell', 5, '2022-09-12', 'In Use'),
 (19, 'LT-0170', 'Laptop', 'HP', 12, '2022-10-17', 'In Use'),
 (20, 'DT-0215', 'Desktop', 'Dell', 6, '2017-06-01', 'In Use');

INSERT INTO tickets VALUES
 (1, 7, 'Account', 'Cannot log in to HRIS', 'High', 'Resolved', '2026-11-02'),
 (2, 10, 'Hardware', 'Slow PC', 'Medium', 'Resolved', '2026-11-05'),
 (3, 14, 'Network', 'No internet on laptop', 'High', 'Open', '2026-12-10'),
 (4, 20, 'Network', 'Cannot open websites', 'High', 'Resolved', '2026-12-01'),
 (5, 6, 'Printer', 'Printer offline in HR', 'High', 'Resolved', '2026-11-20'),
 (6, 15, 'Hardware', 'Broken laptop keyboard', 'Low', 'Open', '2026-12-12'),
 (7, 12, 'Network', 'No internet on new PC', 'Medium', 'In Progress', '2026-12-11'),
 (8, 17, 'Hardware', 'PC is beeping', 'High', 'Resolved', '2026-12-08'),
 (9, 3, 'Software', 'Needs Wireshark installed', 'Low', 'Open', '2026-12-13'),
 (10, 19, 'Account', 'Account locked out', 'High', 'Open', '2026-12-14'),
 (11, 9, 'Software', 'Excel crashes on large file', 'Medium', 'Open', '2026-12-14'),
 (12, 23, 'Printer', 'Will not print after update', 'Medium', 'Resolved', '2026-12-09'),
 (13, 4, 'Hardware', 'Overheating laptop', 'Medium', 'Open', '2026-12-15'),
 (14, 22, 'Software', 'Adobe license expired', 'Medium', 'In Progress', '2026-12-13'),
 (15, 16, 'Network', 'Slow VPN', 'Low', 'In Progress', '2026-12-15'),
 (16, 13, 'Account', 'Email password reset', 'High', 'Open', '2026-12-16');
`;

export const TABLE_INFO: { name: string; description: string; columns: { name: string; type: string; note?: string }[] }[] = [
  { name: 'departments', description: 'The company departments', columns: [{ name: 'dept_code', type: 'TEXT', note: 'PRIMARY KEY' }, { name: 'dept_name', type: 'TEXT' }, { name: 'location', type: 'TEXT' }, { name: 'budget', type: 'INTEGER' }] },
  { name: 'employees', description: 'List of employees', columns: [{ name: 'emp_id', type: 'INTEGER', note: 'PRIMARY KEY' }, { name: 'name', type: 'TEXT' }, { name: 'department', type: 'TEXT', note: 'FK → departments.dept_code' }, { name: 'position', type: 'TEXT' }, { name: 'salary', type: 'INTEGER' }, { name: 'hire_date', type: 'TEXT (YYYY-MM-DD)' }, { name: 'email', type: 'TEXT' }] },
  { name: 'projects', description: 'Projects of each department', columns: [{ name: 'project_id', type: 'INTEGER', note: 'PRIMARY KEY' }, { name: 'project_name', type: 'TEXT' }, { name: 'dept_code', type: 'TEXT', note: 'FK → departments.dept_code' }, { name: 'budget', type: 'INTEGER' }, { name: 'status', type: 'TEXT' }, { name: 'start_date', type: 'TEXT' }, { name: 'end_date', type: 'TEXT' }] },
  { name: 'assignments', description: 'Who is assigned to which project', columns: [{ name: 'assignment_id', type: 'INTEGER', note: 'PRIMARY KEY' }, { name: 'emp_id', type: 'INTEGER', note: 'FK → employees.emp_id' }, { name: 'project_id', type: 'INTEGER', note: 'FK → projects.project_id' }, { name: 'role', type: 'TEXT' }, { name: 'hours_per_week', type: 'INTEGER' }] },
  { name: 'assets', description: 'The company IT equipment', columns: [{ name: 'asset_id', type: 'INTEGER', note: 'PRIMARY KEY' }, { name: 'asset_tag', type: 'TEXT', note: 'UNIQUE' }, { name: 'type', type: 'TEXT' }, { name: 'brand', type: 'TEXT' }, { name: 'assigned_to', type: 'INTEGER', note: 'FK → employees.emp_id (can be NULL)' }, { name: 'purchase_date', type: 'TEXT' }, { name: 'status', type: 'TEXT' }] },
  { name: 'tickets', description: 'IT support tickets', columns: [{ name: 'ticket_id', type: 'INTEGER', note: 'PRIMARY KEY' }, { name: 'emp_id', type: 'INTEGER', note: 'FK → employees.emp_id' }, { name: 'category', type: 'TEXT' }, { name: 'description', type: 'TEXT' }, { name: 'priority', type: 'TEXT' }, { name: 'status', type: 'TEXT' }, { name: 'created_at', type: 'TEXT' }] },
];
