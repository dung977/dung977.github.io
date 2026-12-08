export interface PracticeProblem {
  id: string;
  frontendId: string;
  slug: string;
  title: string;
  category: 'SQL' | 'Python';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  deRelevance: string;
  statement: string;
  hints?: string[];
  starterCode: string;
  setupSql?: string; // Executable SQLite schema & seed data for in-browser SQL Sandbox
  sampleTables?: string[]; // Table names to preview in SQL Sandbox
  orderSensitive?: boolean;
  referenceSolution: string;
  source: 'local' | 'api';
}

export const FALLBACK_PROBLEMS: PracticeProblem[] = [
  // =========================================================================
  // PART 1: 22 EXECUTABLE SQL & DATA ENGINEERING ANALYTICS PROBLEMS
  // =========================================================================
  {
    id: 'lc-175',
    frontendId: '175',
    slug: 'combine-two-tables',
    title: 'Combine Two Tables',
    category: 'SQL',
    difficulty: 'Easy',
    tags: ['JOIN', 'LEFT JOIN'],
    deRelevance: 'Kiểm tra nền tảng LEFT JOIN không làm mất bản ghi bảng Dimension/User chính.',
    statement: `Cho 2 bảng \`Person(personId, lastName, firstName)\` và \`Address(addressId, personId, city, state)\`.

Viết truy vấn SQL trả về \`firstName\`, \`lastName\`, \`city\`, và \`state\` của từng người trong bảng \`Person\`. Nếu \`personId\` chưa có địa chỉ trong \`Address\`, hiển thị \`NULL\`.`,
    hints: [
      'Dùng LEFT JOIN từ bảng Person sang bảng Address theo cột personId.',
      'Không đặt điều kiện lọc của bảng Address trong WHERE vì sẽ làm mất các dòng NULL.',
    ],
    starterCode: `-- Viết câu lệnh SQL của bạn tại đây rồi nhấn "Chạy & Chấm SQL"
SELECT
  p.firstName,
  p.lastName,
  -- TODO: bổ sung city, state và phép JOIN phù hợp
FROM Person p;`,
    setupSql: `
CREATE TABLE Person (personId INT PRIMARY KEY, lastName TEXT, firstName TEXT);
CREATE TABLE Address (addressId INT PRIMARY KEY, personId INT, city TEXT, state TEXT);
INSERT INTO Person VALUES (1, 'Nguyen', 'An'), (2, 'Tran', 'Binh'), (3, 'Le', 'Chau');
INSERT INTO Address VALUES (1, 2, 'Ho Chi Minh', 'VN-SG'), (2, 3, 'Ha Noi', 'VN-HN');
`,
    sampleTables: ['Person', 'Address'],
    referenceSolution: `SELECT p.firstName, p.lastName, a.city, a.state
FROM Person p
LEFT JOIN Address a ON p.personId = a.personId;`,
    source: 'local',
  },
  {
    id: 'lc-176',
    frontendId: '176',
    slug: 'second-highest-salary',
    title: 'Second Highest Salary',
    category: 'SQL',
    difficulty: 'Medium',
    tags: ['Window Function', 'Subquery', 'DENSE_RANK'],
    deRelevance: 'Câu phỏng vấn SQL kinh điển nhất cho Intern/Fresher DE tại Việt Nam (bẫy NULL & đồng hạng!).',
    statement: `Cho bảng \`Employee(id, salary)\`.

Viết truy vấn tìm **mức lương cao thứ hai khác biệt (distinct)** trong bảng \`Employee\`. Nếu không có mức lương cao thứ hai, trả về \`NULL\` với tên cột là \`SecondHighestSalary\`.`,
    hints: [
      'Nếu dùng DENSE_RANK() OVER (ORDER BY salary DESC) rồi WHERE rnk = 2, hãy bọc MAX(salary) để khi không có dòng nào vẫn trả về 1 dòng NULL.',
      'Hoặc dùng scalar subquery: SELECT (SELECT DISTINCT salary ... LIMIT 1 OFFSET 1) AS SecondHighestSalary.',
    ],
    starterCode: `-- Tìm mức lương cao thứ 2 khác biệt (trả về NULL nếu không tồn tại)
WITH ranked AS (
  SELECT
    salary,
    DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
  FROM Employee
)
SELECT -- TODO
FROM ranked;`,
    setupSql: `
CREATE TABLE Employee (id INT PRIMARY KEY, salary INT);
INSERT INTO Employee VALUES (1, 1500), (2, 2200), (3, 2200), (4, 1800), (5, 1200);
`,
    sampleTables: ['Employee'],
    referenceSolution: `WITH ranked AS (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
  FROM Employee
)
SELECT MAX(salary) AS SecondHighestSalary
FROM ranked
WHERE rnk = 2;`,
    source: 'local',
  },
  {
    id: 'lc-181',
    frontendId: '181',
    slug: 'employees-earning-more-than-their-managers',
    title: 'Employees Earning More Than Their Managers',
    category: 'SQL',
    difficulty: 'Easy',
    tags: ['Self Join', 'JOIN'],
    deRelevance: 'Kiểm tra kỹ năng Self-Join trên bảng phân cấp nhân sự/tổ chức.',
    statement: `Cho bảng \`Employee(id, name, salary, managerId)\`.

Tìm tên những nhân viên có mức lương **cao hơn** quản lý trực tiếp của họ. Đặt tên cột kết quả là \`Employee\`.`,
    hints: ['JOIN bảng Employee với chính nó: e.managerId = m.id rồi so sánh e.salary > m.salary.'],
    starterCode: `-- Self-join Employee với chính nó
SELECT e.name AS Employee
FROM Employee e
-- TODO: JOIN và điều kiện WHERE`,
    setupSql: `
CREATE TABLE Employee (id INT PRIMARY KEY, name TEXT, salary INT, managerId INT);
INSERT INTO Employee VALUES
  (1, 'Minh', 70000, 3),
  (2, 'Hoa', 80000, 4),
  (3, 'Khanh', 60000, NULL),
  (4, 'Tuan', 90000, NULL);
`,
    sampleTables: ['Employee'],
    referenceSolution: `SELECT e.name AS Employee
FROM Employee e
INNER JOIN Employee m ON e.managerId = m.id
WHERE e.salary > m.salary;`,
    source: 'local',
  },
  {
    id: 'lc-182',
    frontendId: '182',
    slug: 'duplicate-emails',
    title: 'Duplicate Emails',
    category: 'SQL',
    difficulty: 'Easy',
    tags: ['GROUP BY', 'HAVING', 'Data Quality'],
    deRelevance: 'Kiểm tra Data Quality hằng ngày của DE: phát hiện bản ghi trùng khóa nghiệp vụ.',
    statement: `Cho bảng \`Person(id, email)\`.

Tìm tất cả các địa chỉ \`email\` bị trùng lặp (xuất hiện từ 2 lần trở lên). Đặt tên cột kết quả là \`Email\`.`,
    hints: ['Dùng GROUP BY email kết hợp HAVING COUNT(*) > 1.'],
    starterCode: `SELECT email AS Email
FROM Person
-- TODO`,
    setupSql: `
CREATE TABLE Person (id INT PRIMARY KEY, email TEXT);
INSERT INTO Person VALUES
  (1, 'an@fintech.vn'),
  (2, 'binh@fintech.vn'),
  (3, 'an@fintech.vn'),
  (4, 'cuong@fintech.vn'),
  (5, 'binh@fintech.vn');
`,
    sampleTables: ['Person'],
    referenceSolution: `SELECT email AS Email
FROM Person
GROUP BY email
HAVING COUNT(id) > 1;`,
    source: 'local',
  },
  {
    id: 'lc-184',
    frontendId: '184',
    slug: 'department-highest-salary',
    title: 'Department Highest Salary',
    category: 'SQL',
    difficulty: 'Medium',
    tags: ['Window Function', 'DENSE_RANK', 'JOIN'],
    deRelevance: 'Bài toán Top-N per Group xuất hiện trong hầu hết đề test DE.',
    statement: `Cho bảng \`Employee(id, name, salary, departmentId)\` và \`Department(id, name)\`.

Tìm những nhân viên có mức lương **cao nhất trong từng phòng ban** (nếu nhiều người cùng cao nhất thì liệt kê tất cả). Trả về các cột: \`Department\`, \`Employee\`, \`Salary\`.`,
    hints: [
      'Dùng DENSE_RANK() hoặc RANK() OVER (PARTITION BY e.departmentId ORDER BY e.salary DESC).',
      'Không dùng ROW_NUMBER() vì sẽ bỏ sót trường hợp 2 nhân viên đồng mức lương cao nhất!',
    ],
    starterCode: `WITH ranked AS (
  SELECT
    d.name AS Department,
    e.name AS Employee,
    e.salary AS Salary
    -- TODO: thêm Window Function xếp hạng theo từng phòng ban
  FROM Employee e
  JOIN Department d ON e.departmentId = d.id
)
SELECT Department, Employee, Salary
FROM ranked;`,
    setupSql: `
CREATE TABLE Department (id INT PRIMARY KEY, name TEXT);
CREATE TABLE Employee (id INT PRIMARY KEY, name TEXT, salary INT, departmentId INT);
INSERT INTO Department VALUES (1, 'Data Engineering'), (2, 'Analytics');
INSERT INTO Employee VALUES
  (1, 'Nam', 2500, 1),
  (2, 'Linh', 3200, 1),
  (3, 'Duc', 3200, 1),
  (4, 'Mai', 2800, 2),
  (5, 'Huy', 2100, 2);
`,
    sampleTables: ['Department', 'Employee'],
    referenceSolution: `WITH ranked AS (
  SELECT d.name AS Department, e.name AS Employee, e.salary AS Salary,
         DENSE_RANK() OVER (PARTITION BY e.departmentId ORDER BY e.salary DESC) AS rnk
  FROM Employee e
  JOIN Department d ON e.departmentId = d.id
)
SELECT Department, Employee, Salary FROM ranked WHERE rnk = 1;`,
    source: 'local',
  },
  {
    id: 'lc-185',
    frontendId: '185',
    slug: 'department-top-three-salaries',
    title: 'Department Top Three Salaries',
    category: 'SQL',
    difficulty: 'Hard',
    tags: ['Window Function', 'DENSE_RANK', 'CTE'],
    deRelevance: 'Kiểm tra chắc tay sự khác biệt sống còn giữa DENSE_RANK() và RANK() khi lọc Top-3.',
    statement: `Một nhân viên được gọi là "high earner" nếu mức lương của họ nằm trong **Top 3 mức lương khác nhau (unique salaries)** cao nhất của phòng ban đó.

Viết truy vấn tìm tất cả "high earners" ở mỗi phòng ban, trả về \`Department\`, \`Employee\`, \`Salary\`.`,
    hints: [
      'Phải dùng DENSE_RANK() (1, 2, 2, 3), KHÔNG dùng RANK() (1, 2, 2, 4 sẽ bỏ sót mức lương lớn thứ 3!).',
    ],
    starterCode: `WITH dept_ranks AS (
  SELECT
    d.name AS Department,
    e.name AS Employee,
    e.salary AS Salary
    -- TODO: DENSE_RANK() OVER (...)
  FROM Employee e
  JOIN Department d ON e.departmentId = d.id
)
SELECT Department, Employee, Salary
FROM dept_ranks;`,
    setupSql: `
CREATE TABLE Department (id INT PRIMARY KEY, name TEXT);
CREATE TABLE Employee (id INT PRIMARY KEY, name TEXT, salary INT, departmentId INT);
INSERT INTO Department VALUES (1, 'IT'), (2, 'Sales');
INSERT INTO Employee VALUES
  (1, 'Joe', 85000, 1),
  (2, 'Henry', 80000, 2),
  (3, 'Sam', 60000, 2),
  (4, 'Max', 90000, 1),
  (5, 'Janet', 69000, 1),
  (6, 'Randy', 85000, 1),
  (7, 'Will', 70000, 1);
`,
    sampleTables: ['Department', 'Employee'],
    referenceSolution: `WITH dept_ranks AS (
  SELECT d.name AS Department, e.name AS Employee, e.salary AS Salary,
         DENSE_RANK() OVER (PARTITION BY e.departmentId ORDER BY e.salary DESC) AS rnk
  FROM Employee e
  JOIN Department d ON e.departmentId = d.id
)
SELECT Department, Employee, Salary FROM dept_ranks WHERE rnk <= 3;`,
    source: 'local',
  },
  {
    id: 'lc-197',
    frontendId: '197',
    slug: 'rising-temperature',
    title: 'Rising Temperature',
    category: 'SQL',
    difficulty: 'Easy',
    tags: ['Date Handling', 'LAG', 'Self Join'],
    deRelevance: 'Cẩn thận bẫy thiếu ngày (missing dates)! Không thể chỉ dùng LAG(temperature) mà quên kiểm tra ngày liền kề.',
    statement: `Cho bảng \`Weather(id, recordDate, temperature)\`.

Tìm tất cả \`id\` của những ngày có nhiệt độ **cao hơn ngày hôm trước đó đúng 1 ngày** (chú ý: dữ liệu có thể bị khuyết ngày, ví dụ nhảy từ mùng 3 sang mùng 5!).`,
    hints: [
      'Trong SQLite dùng julianday(w1.recordDate) - julianday(w2.recordDate) = 1 (trong Postgres dùng w1.recordDate - w2.recordDate = 1).',
      'Hoặc dùng LAG(recordDate) và LAG(temperature) nhưng vẫn PHẢI kiểm tra chênh lệch ngày bằng 1!',
    ],
    starterCode: `-- Dùng julianday() trong SQLite để tính chênh lệch đúng 1 ngày
SELECT w1.id
FROM Weather w1
-- TODO: Self-join hoặc LAG()`,
    setupSql: `
CREATE TABLE Weather (id INT PRIMARY KEY, recordDate TEXT, temperature INT);
INSERT INTO Weather VALUES
  (1, '2026-05-01', 28),
  (2, '2026-05-02', 31),
  (3, '2026-05-03', 30),
  (4, '2026-05-05', 35),
  (5, '2026-05-06', 36);
`,
    sampleTables: ['Weather'],
    referenceSolution: `SELECT w1.id
FROM Weather w1
JOIN Weather w2
  ON julianday(w1.recordDate) - julianday(w2.recordDate) = 1
WHERE w1.temperature > w2.temperature;`,
    source: 'local',
  },
  {
    id: 'lc-180',
    frontendId: '180',
    slug: 'consecutive-numbers',
    title: 'Consecutive Numbers',
    category: 'SQL',
    difficulty: 'Medium',
    tags: ['Window Function', 'LAG', 'Gaps & Islands'],
    deRelevance: 'Kỹ thuật phát hiện chuỗi sự kiện liên tiếp (fraud detection, lỗi hệ thống liên tiếp 3 lần).',
    statement: `Cho bảng \`Logs(id, num)\` với \`id\` tăng dần liên tục.

Tìm tất cả các số \`num\` xuất hiện **ít nhất 3 lần liên tiếp**. Trả về cột duy nhất (không trùng lặp) tên là \`ConsecutiveNums\`.`,
    hints: [
      'Dùng LAG(num, 1) và LEAD(num, 1) OVER (ORDER BY id) rồi kiểm tra num = prev_num AND num = next_num.',
      'Nhớ dùng SELECT DISTINCT để tránh lặp kết quả nếu một số xuất hiện 4 lần liên tiếp.',
    ],
    starterCode: `-- Dùng LAG / LEAD theo thứ tự id
WITH neighbors AS (
  SELECT
    num,
    LAG(num, 1) OVER (ORDER BY id) AS prev_num,
    LEAD(num, 1) OVER (ORDER BY id) AS next_num
  FROM Logs
)
SELECT -- TODO
FROM neighbors;`,
    setupSql: `
CREATE TABLE Logs (id INT PRIMARY KEY, num INT);
INSERT INTO Logs VALUES
  (1, 1), (2, 1), (3, 1), (4, 2),
  (5, 1), (6, 2), (7, 2), (8, 5), (9, 5), (10, 5), (11, 5);
`,
    sampleTables: ['Logs'],
    referenceSolution: `WITH neighbors AS (
  SELECT
    num,
    LAG(num, 1) OVER (ORDER BY id) AS prev_num,
    LEAD(num, 1) OVER (ORDER BY id) AS next_num
  FROM Logs
)
SELECT DISTINCT num AS ConsecutiveNums
FROM neighbors
WHERE num = prev_num AND num = next_num;`,
    source: 'local',
  },
  {
    id: 'lc-550',
    frontendId: '550',
    slug: 'game-play-analysis-iv',
    title: 'Game Play Analysis IV (Day-1 Retention)',
    category: 'SQL',
    difficulty: 'Medium',
    tags: ['Retention', 'CTE', 'Aggregation'],
    deRelevance: 'Tính tỷ lệ giữ chân Day-1 Retention — KPI cốt lõi tại VNG, MoMo, Zalo, Shopee.',
    statement: `Cho bảng \`Activity(player_id, device_id, event_date, games_played)\`.

Tính tỷ lệ (\`fraction\`, làm tròn 2 chữ số thập phân) người chơi đăng nhập lại **ngay ngày hôm sau** kể từ ngày đầu tiên họ đăng nhập.`,
    hints: [
      'Bước 1: CTE tìm ngày đăng nhập đầu tiên MIN(event_date) của từng player_id.',
      'Bước 2: LEFT JOIN lại bảng Activity với điều kiện event_date = first_date + 1 ngày.',
      'Bước 3: Trong SQLite nhân 1.0 trước khi chia để tránh chia nguyên (integer division)!',
    ],
    starterCode: `WITH first_login AS (
  SELECT player_id, MIN(event_date) AS first_date
  FROM Activity
  GROUP BY player_id
)
SELECT
  -- TODO: tính fraction làm tròn 2 chữ số thập phân
FROM first_login f;`,
    setupSql: `
CREATE TABLE Activity (player_id INT, device_id INT, event_date TEXT, games_played INT);
INSERT INTO Activity VALUES
  (1, 2, '2026-03-01', 5),
  (1, 2, '2026-03-02', 6),
  (2, 3, '2026-06-25', 1),
  (3, 1, '2026-03-02', 0),
  (3, 4, '2026-07-03', 5);
`,
    sampleTables: ['Activity'],
    referenceSolution: `WITH first_login AS (
  SELECT player_id, MIN(event_date) AS first_date
  FROM Activity
  GROUP BY player_id
)
SELECT ROUND(1.0 * COUNT(a.player_id) / COUNT(f.player_id), 2) AS fraction
FROM first_login f
LEFT JOIN Activity a
  ON f.player_id = a.player_id
  AND julianday(a.event_date) - julianday(f.first_date) = 1;`,
    source: 'local',
  },
  {
    id: 'lc-1174',
    frontendId: '1174',
    slug: 'immediate-food-delivery-ii',
    title: 'Immediate Food Delivery II',
    category: 'SQL',
    difficulty: 'Medium',
    tags: ['Window Function', 'CTE', 'CASE WHEN'],
    deRelevance: 'Phân tích đơn hàng đầu tiên (First-Order KPI) phổ biến ở Shopee, Grab, Tiki.',
    statement: `Cho bảng \`Delivery(delivery_id, customer_id, order_date, customer_pref_delivery_date)\`.

Đơn hàng gọi là **immediate** nếu \`order_date = customer_pref_delivery_date\`. Tính phần trăm (%) các **đơn hàng đầu tiên** của khách hàng là immediate, làm tròn 2 chữ số thập phân (\`immediate_percentage\`).`,
    hints: [
      'Dùng ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date ASC) = 1 để lấy đúng đơn hàng đầu tiên của mỗi khách.',
      'Dùng AVG(CASE WHEN ... THEN 1.0 ELSE 0.0 END) * 100.0 để tính tỷ lệ %.',
    ],
    starterCode: `WITH first_orders AS (
  SELECT
    customer_id,
    order_date,
    customer_pref_delivery_date,
    ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date ASC) AS rn
  FROM Delivery
)
SELECT
  -- TODO: ROUND(..., 2) AS immediate_percentage
FROM first_orders
WHERE rn = 1;`,
    setupSql: `
CREATE TABLE Delivery (
  delivery_id INT PRIMARY KEY,
  customer_id INT,
  order_date TEXT,
  customer_pref_delivery_date TEXT
);
INSERT INTO Delivery VALUES
  (1, 1, '2026-08-01', '2026-08-02'),
  (2, 2, '2026-08-02', '2026-08-02'),
  (3, 1, '2026-08-11', '2026-08-12'),
  (4, 3, '2026-08-24', '2026-08-24'),
  (5, 3, '2026-08-21', '2026-08-22'),
  (6, 2, '2026-08-11', '2026-08-13'),
  (7, 4, '2026-08-09', '2026-08-09');
`,
    sampleTables: ['Delivery'],
    referenceSolution: `WITH first_orders AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date) AS rn
  FROM Delivery
)
SELECT ROUND(100.0 * AVG(CASE WHEN order_date = customer_pref_delivery_date THEN 1.0 ELSE 0.0 END), 2) AS immediate_percentage
FROM first_orders WHERE rn = 1;`,
    source: 'local',
  },
  {
    id: 'lc-1193',
    frontendId: '1193',
    slug: 'monthly-transactions-i',
    title: 'Monthly Transactions I',
    category: 'SQL',
    difficulty: 'Medium',
    tags: ['Conditional Aggregation', 'CASE WHEN', 'Fintech'],
    deRelevance: 'Bài toán báo cáo giao dịch chuẩn Fintech/Ngân hàng (MoMo, ZaloPay, Techcombank).',
    statement: `Cho bảng \`Transactions(id, country, state, amount, trans_date)\`.

Với mỗi tháng (\`YYYY-MM\`) và \`country\`, hãy tính:
- \`month\`, \`country\`
- \`trans_count\`: tổng số giao dịch
- \`approved_count\`: số giao dịch có \`state = 'approved'\`
- \`trans_total_amount\`: tổng tiền tất cả giao dịch
- \`approved_total_amount\`: tổng tiền các giao dịch được duyệt (nếu không có trả về 0, không phải NULL).`,
    hints: [
      'Trong SQLite tách tháng bằng substr(trans_date, 1, 7).',
      'Dùng SUM(CASE WHEN state = \'approved\' THEN amount ELSE 0 END) để tránh NULL.',
    ],
    starterCode: `SELECT
  substr(trans_date, 1, 7) AS month,
  country
  -- TODO: thêm 4 cột tổng hợp
FROM Transactions
GROUP BY substr(trans_date, 1, 7), country;`,
    setupSql: `
CREATE TABLE Transactions (id INT PRIMARY KEY, country TEXT, state TEXT, amount INT, trans_date TEXT);
INSERT INTO Transactions VALUES
  (121, 'VN', 'approved', 1000, '2026-01-18'),
  (122, 'VN', 'declined', 2000, '2026-01-19'),
  (123, 'VN', 'approved', 2000, '2026-02-01'),
  (124, 'SG', 'declined', 1500, '2026-02-07'),
  (125, 'SG', 'approved', 3500, '2026-02-15');
`,
    sampleTables: ['Transactions'],
    referenceSolution: `SELECT
  substr(trans_date, 1, 7) AS month,
  country,
  COUNT(*) AS trans_count,
  SUM(CASE WHEN state = 'approved' THEN 1 ELSE 0 END) AS approved_count,
  SUM(amount) AS trans_total_amount,
  SUM(CASE WHEN state = 'approved' THEN amount ELSE 0 END) AS approved_total_amount
FROM Transactions
GROUP BY substr(trans_date, 1, 7), country;`,
    source: 'local',
  },
  {
    id: 'lc-1204',
    frontendId: '1204',
    slug: 'last-person-to-fit-in-the-bus',
    title: 'Last Person to Fit in the Bus',
    category: 'SQL',
    difficulty: 'Medium',
    tags: ['Window Function', 'Running Total', 'CTE'],
    deRelevance: 'Kỹ thuật Running Total (tổng tích lũy) để tìm điểm cắt ngưỡng (budget cap, quota, capacity).',
    statement: `Cho bảng \`Queue(person_id, person_name, weight, turn)\` liệt kê thứ tự người lên xe buýt (trọng tải tối đa **1000 kg**).

Tìm \`person_name\` của **người cuối cùng** có thể lên xe mà tổng cân nặng tích lũy không vượt quá 1000 kg.`,
    hints: [
      'Dùng SUM(weight) OVER (ORDER BY turn) để tính tổng cân nặng tích lũy theo thứ tự lượt lên xe.',
      'Lọc running_weight <= 1000, sau đó ORDER BY turn DESC LIMIT 1.',
    ],
    starterCode: `WITH cumulative AS (
  SELECT
    person_name,
    turn,
    SUM(weight) OVER (ORDER BY turn) AS total_weight
  FROM Queue
)
SELECT -- TODO
FROM cumulative;`,
    setupSql: `
CREATE TABLE Queue (person_id INT PRIMARY KEY, person_name TEXT, weight INT, turn INT);
INSERT INTO Queue VALUES
  (5, 'Alice', 250, 1),
  (4, 'Bob', 175, 5),
  (3, 'Alex', 350, 2),
  (6, 'John Cena', 400, 3),
  (1, 'Winston', 500, 6),
  (2, 'Marie', 200, 4);
`,
    sampleTables: ['Queue'],
    referenceSolution: `WITH cumulative AS (
  SELECT person_name, turn, SUM(weight) OVER (ORDER BY turn) AS total_weight
  FROM Queue
)
SELECT person_name
FROM cumulative
WHERE total_weight <= 1000
ORDER BY turn DESC
LIMIT 1;`,
    source: 'local',
  },
  {
    id: 'lc-1164',
    frontendId: '1164',
    slug: 'product-price-at-a-given-date',
    title: 'Product Price at a Given Date (SCD Point-in-Time)',
    category: 'SQL',
    difficulty: 'Medium',
    tags: ['SCD Type 2', 'Point-in-Time', 'Window Function'],
    deRelevance: 'Cực kỳ sát thực tế Data Warehouse: truy vấn giá/trạng thái có hiệu lực tại một ngày cụ thể (Point-in-Time lookup)!',
    statement: `Cho bảng lịch sử đổi giá \`Products(product_id, new_price, change_date)\`. Giả sử **giá mặc định ban đầu của mọi sản phẩm trước lần đổi giá đầu tiên là 10**.

Viết truy vấn tìm giá của **tất cả** sản phẩm tại ngày \`2026-08-16\`. Trả về \`product_id\`, \`price\`.`,
    hints: [
      'Lấy danh sách tất cả product_id duy nhất (DISTINCT product_id).',
      'Với các bản ghi có change_date <= \'2026-08-16\', dùng ROW_NUMBER() OVER (PARTITION BY product_id ORDER BY change_date DESC) = 1 để lấy giá mới nhất trước/tại ngày đó.',
      'LEFT JOIN danh sách sản phẩm với giá vừa tìm và dùng COALESCE(new_price, 10).',
    ],
    starterCode: `WITH all_products AS (
  SELECT DISTINCT product_id FROM Products
),
latest_before_date AS (
  SELECT
    product_id,
    new_price,
    ROW_NUMBER() OVER (PARTITION BY product_id ORDER BY change_date DESC) AS rn
  FROM Products
  WHERE change_date <= '2026-08-16'
)
SELECT
  a.product_id
  -- TODO: COALESCE(..., 10) AS price
FROM all_products a;`,
    setupSql: `
CREATE TABLE Products (product_id INT, new_price INT, change_date TEXT);
INSERT INTO Products VALUES
  (1, 20, '2026-08-14'),
  (2, 50, '2026-08-14'),
  (1, 30, '2026-08-15'),
  (1, 35, '2026-08-16'),
  (2, 65, '2026-08-17'),
  (3, 20, '2026-08-18');
`,
    sampleTables: ['Products'],
    referenceSolution: `WITH all_products AS (
  SELECT DISTINCT product_id FROM Products
),
latest_before_date AS (
  SELECT product_id, new_price,
         ROW_NUMBER() OVER (PARTITION BY product_id ORDER BY change_date DESC) AS rn
  FROM Products
  WHERE change_date <= '2026-08-16'
)
SELECT a.product_id, COALESCE(l.new_price, 10) AS price
FROM all_products a
LEFT JOIN latest_before_date l
  ON a.product_id = l.product_id AND l.rn = 1;`,
    source: 'local',
  },
  {
    id: 'lc-626',
    frontendId: '626',
    slug: 'exchange-seats',
    title: 'Exchange Seats',
    category: 'SQL',
    difficulty: 'Medium',
    tags: ['CASE WHEN', 'Window Function'],
    deRelevance: 'Kiểm tra tư duy điều kiện biên (số lẻ ở cuối bảng) với CASE WHEN hoặc LEAD/LAG.',
    statement: `Cho bảng \`Seat(id, student)\` với \`id\` liên tục từ 1.

Viết truy vấn hoán đổi chỗ ngồi của từng cặp học sinh liên tiếp (1↔2, 3↔4...). Nếu tổng số học sinh là số lẻ, giữ nguyên vị trí người cuối cùng. Sắp xếp kết quả theo \`id ASC\`.`,
    hints: [
      'Cách cực gọn bằng Window Function: nếu id lẻ thì lấy LEAD(student, 1, student), nếu id chẵn thì lấy LAG(student, 1).',
    ],
    starterCode: `SELECT
  id,
  CASE
    WHEN id % 2 = 1 THEN -- TODO: dùng LEAD()
    ELSE -- TODO: dùng LAG()
  END AS student
FROM Seat
ORDER BY id ASC;`,
    setupSql: `
CREATE TABLE Seat (id INT PRIMARY KEY, student TEXT);
INSERT INTO Seat VALUES
  (1, 'An'), (2, 'Binh'), (3, 'Chau'), (4, 'Dung'), (5, 'Em');
`,
    sampleTables: ['Seat'],
    orderSensitive: true,
    referenceSolution: `SELECT
  id,
  CASE
    WHEN id % 2 = 1 THEN COALESCE(LEAD(student) OVER (ORDER BY id), student)
    ELSE LAG(student) OVER (ORDER BY id)
  END AS student
FROM Seat
ORDER BY id ASC;`,
    source: 'local',
  },
  {
    id: 'lc-1321',
    frontendId: '1321',
    slug: 'restaurant-growth',
    title: 'Restaurant Growth (7-Day Moving Average)',
    category: 'SQL',
    difficulty: 'Medium',
    tags: ['Window Frame', 'Moving Average', 'CTE'],
    deRelevance: 'Kỹ thuật Window Frame (ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) rất phổ biến ở tầng Gold Mart.',
    statement: `Cho bảng \`Customer(customer_id, name, visited_on, amount)\`.

Tính **tổng doanh thu 7 ngày trượt** (\`amount\`) và **trung bình 7 ngày** (\`average_amount\`, làm tròn 2 chữ số) tính từ ngày thứ 7 trở đi, sắp xếp tăng dần theo \`visited_on\`.`,
    hints: [
      'PHẢI gom nhóm theo ngày (GROUP BY visited_on) TRƯỚC khi chạy Window Function, vì một ngày có thể có nhiều khách!',
      'Dùng ROWS BETWEEN 6 PRECEDING AND CURRENT ROW để cộng đúng 7 ngày liên tiếp.',
    ],
    starterCode: `WITH daily AS (
  SELECT visited_on, SUM(amount) AS daily_amount
  FROM Customer
  GROUP BY visited_on
)
-- TODO: tính 7-day rolling sum & average từ ngày thứ 7 trở đi
SELECT visited_on, daily_amount FROM daily;`,
    setupSql: `
CREATE TABLE Customer (customer_id INT, name TEXT, visited_on TEXT, amount INT);
INSERT INTO Customer VALUES
  (1, 'An', '2026-01-01', 100),
  (2, 'Binh', '2026-01-02', 110),
  (3, 'Chau', '2026-01-03', 120),
  (4, 'Dung', '2026-01-04', 130),
  (5, 'Em', '2026-01-05', 110),
  (6, 'Giang', '2026-01-06', 140),
  (7, 'Ha', '2026-01-07', 150),
  (8, 'Khanh', '2026-01-08', 80),
  (9, 'Linh', '2026-01-09', 110),
  (1, 'An', '2026-01-10', 130),
  (3, 'Chau', '2026-01-10', 150);
`,
    sampleTables: ['Customer'],
    orderSensitive: true,
    referenceSolution: `WITH daily AS (
  SELECT visited_on, SUM(amount) AS daily_amount FROM Customer GROUP BY visited_on
),
rolling AS (
  SELECT visited_on,
         SUM(daily_amount) OVER (ORDER BY visited_on ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS amount,
         ROUND(AVG(daily_amount) OVER (ORDER BY visited_on ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS average_amount,
         ROW_NUMBER() OVER (ORDER BY visited_on) AS rn
  FROM daily
)
SELECT visited_on, amount, average_amount
FROM rolling
WHERE rn >= 7
ORDER BY visited_on;`,
    source: 'local',
  },
  {
    id: 'lc-1341',
    frontendId: '1341',
    slug: 'movie-rating',
    title: 'Movie Rating (Multi-CTE & Tie-Breaking)',
    category: 'SQL',
    difficulty: 'Medium',
    tags: ['UNION ALL', 'CTE', 'ORDER BY'],
    deRelevance: 'Kết hợp nhiều truy vấn tổng hợp có quy tắc tie-breaking (ưu tiên chữ cái) bằng UNION ALL.',
    statement: `Cho 3 bảng \`Movies(movie_id, title)\`, \`Users(user_id, name)\`, \`MovieRating(movie_id, user_id, rating, created_at)\`.

Trả về 1 cột \`results\` gồm đúng 2 dòng (dùng \`UNION ALL\`):
1. Tên người dùng đánh giá **nhiều phim nhất** (nếu hòa, chọn tên đứng trước theo thứ tự bảng chữ cái).
2. Tên bộ phim có **điểm đánh giá trung bình cao nhất trong tháng 02/2026** (nếu hòa, chọn tên phim đứng trước theo bảng chữ cái).`,
    hints: [
      'Bọc mỗi truy vấn top-1 trong một CTE riêng rồi dùng UNION ALL (tránh lỗi cú pháp LIMIT trước UNION trong SQLite/Postgres).',
    ],
    starterCode: `WITH top_user AS (
  SELECT u.name AS results
  FROM MovieRating mr
  JOIN Users u ON mr.user_id = u.user_id
  -- TODO: GROUP BY, ORDER BY, LIMIT 1
),
top_movie AS (
  SELECT m.title AS results
  FROM MovieRating mr
  JOIN Movies m ON mr.movie_id = m.movie_id
  -- TODO: lọc tháng 2026-02, GROUP BY, ORDER BY, LIMIT 1
)
SELECT results FROM top_user
UNION ALL
SELECT results FROM top_movie;`,
    setupSql: `
CREATE TABLE Movies (movie_id INT PRIMARY KEY, title TEXT);
CREATE TABLE Users (user_id INT PRIMARY KEY, name TEXT);
CREATE TABLE MovieRating (movie_id INT, user_id INT, rating INT, created_at TEXT);
INSERT INTO Movies VALUES (1, 'Avengers'), (2, 'Frozen 2'), (3, 'Joker');
INSERT INTO Users VALUES (1, 'Daniel'), (2, 'Monica'), (3, 'Maria');
INSERT INTO MovieRating VALUES
  (1, 1, 3, '2026-01-12'),
  (1, 2, 4, '2026-02-11'),
  (1, 3, 2, '2026-02-12'),
  (2, 1, 5, '2026-02-17'),
  (2, 2, 2, '2026-02-01'),
  (2, 3, 2, '2026-03-01'),
  (3, 1, 3, '2026-02-22'),
  (3, 2, 4, '2026-02-25');
`,
    sampleTables: ['Movies', 'Users', 'MovieRating'],
    orderSensitive: true,
    referenceSolution: `WITH top_user AS (
  SELECT u.name AS results
  FROM MovieRating mr
  JOIN Users u ON mr.user_id = u.user_id
  GROUP BY u.user_id, u.name
  ORDER BY COUNT(*) DESC, u.name ASC
  LIMIT 1
),
top_movie AS (
  SELECT m.title AS results
  FROM MovieRating mr
  JOIN Movies m ON mr.movie_id = m.movie_id
  WHERE mr.created_at >= '2026-02-01' AND mr.created_at < '2026-03-01'
  GROUP BY m.movie_id, m.title
  ORDER BY AVG(mr.rating) DESC, m.title ASC
  LIMIT 1
)
SELECT results FROM top_user
UNION ALL
SELECT results FROM top_movie;`,
    source: 'local',
  },
  {
    id: 'lc-601',
    frontendId: '601',
    slug: 'human-traffic-of-stadium',
    title: 'Human Traffic of Stadium (Gaps & Islands)',
    category: 'SQL',
    difficulty: 'Hard',
    tags: ['Gaps & Islands', 'Window Function', 'CTE'],
    deRelevance: 'Kỹ thuật kinh điển `id - ROW_NUMBER()` (Gaps & Islands) — câu hỏi phân loại ứng viên giỏi ở vòng cuối!',
    statement: `Cho bảng \`Stadium(id, visit_date, people)\` với \`id\` tăng dần liên tiếp.

Tìm tất cả các dòng có \`people >= 100\` thuộc về một **chuỗi ít nhất 3 ngày liên tiếp** (id liên tiếp) đều có \`people >= 100\`. Sắp xếp theo \`visit_date ASC\`.`,
    hints: [
      'Bước 1: Lọc các dòng WHERE people >= 100.',
      'Bước 2: Tính nhóm đảo (island key): grp = id - ROW_NUMBER() OVER (ORDER BY id). Những id liên tiếp sẽ có cùng giá trị grp!',
      'Bước 3: Dùng COUNT(*) OVER (PARTITION BY grp) >= 3 để giữ các đảo dài từ 3 ngày trở lên.',
    ],
    starterCode: `WITH filtered AS (
  SELECT
    id,
    visit_date,
    people,
    id - ROW_NUMBER() OVER (ORDER BY id) AS grp
  FROM Stadium
  WHERE people >= 100
)
-- TODO: giữ các nhóm grp có ít nhất 3 dòng
SELECT id, visit_date, people FROM filtered;`,
    setupSql: `
CREATE TABLE Stadium (id INT PRIMARY KEY, visit_date TEXT, people INT);
INSERT INTO Stadium VALUES
  (1, '2026-01-01', 10),
  (2, '2026-01-02', 109),
  (3, '2026-01-03', 150),
  (4, '2026-01-04', 99),
  (5, '2026-01-05', 145),
  (6, '2026-01-06', 1455),
  (7, '2026-01-07', 199),
  (8, '2026-01-09', 188);
`,
    sampleTables: ['Stadium'],
    orderSensitive: true,
    referenceSolution: `WITH filtered AS (
  SELECT id, visit_date, people,
         id - ROW_NUMBER() OVER (ORDER BY id) AS grp
  FROM Stadium
  WHERE people >= 100
),
counted AS (
  SELECT id, visit_date, people,
         COUNT(*) OVER (PARTITION BY grp) AS cnt
  FROM filtered
)
SELECT id, visit_date, people
FROM counted
WHERE cnt >= 3
ORDER BY visit_date ASC;`,
    source: 'local',
  },
  {
    id: 'lc-262',
    frontendId: '262',
    slug: 'trips-and-users',
    title: 'Trips and Users (Cancellation Rate)',
    category: 'SQL',
    difficulty: 'Hard',
    tags: ['Multi-Join', 'Conditional Aggregation', 'Ride-Hailing'],
    deRelevance: 'Bài toán chuẩn Grab / Be: JOIN cùng một bảng Users 2 lần (client & driver) để lọc user không bị khóa.',
    statement: `Cho bảng \`Trips(id, client_id, driver_id, status, request_at)\` và \`Users(users_id, banned, role)\`.

Tính tỷ lệ hủy chuyến (**\`Cancellation Rate\`**, làm tròn 2 chữ số thập phân) mỗi ngày từ \`2026-10-01\` đến \`2026-10-03\` cho các chuyến có **cả khách hàng lẫn tài xế đều KHÔNG bị ban** (\`banned = 'No'\`).
Trả về 2 cột: \`Day\`, \`Cancellation Rate\`. Sắp xếp theo \`Day ASC\`.`,
    hints: [
      'JOIN bảng Users 2 lần: c ON t.client_id = c.users_id AND c.banned = \'No\' và d ON t.driver_id = d.users_id AND d.banned = \'No\'.',
      'Chuyến bị hủy là các chuyến có status != \'completed\' (hoặc status LIKE \'cancelled%\').',
    ],
    starterCode: `SELECT
  t.request_at AS Day
  -- TODO: tính ROUND(..., 2) AS "Cancellation Rate"
FROM Trips t
JOIN Users c ON t.client_id = c.users_id AND c.banned = 'No'
JOIN Users d ON t.driver_id = d.users_id AND d.banned = 'No'
WHERE t.request_at BETWEEN '2026-10-01' AND '2026-10-03'
GROUP BY t.request_at
ORDER BY t.request_at ASC;`,
    setupSql: `
CREATE TABLE Users (users_id INT PRIMARY KEY, banned TEXT, role TEXT);
CREATE TABLE Trips (id INT PRIMARY KEY, client_id INT, driver_id INT, status TEXT, request_at TEXT);
INSERT INTO Users VALUES
  (1, 'No', 'client'), (2, 'Yes', 'client'), (3, 'No', 'client'), (4, 'No', 'client'),
  (10, 'No', 'driver'), (11, 'No', 'driver'), (12, 'No', 'driver'), (13, 'No', 'driver');
INSERT INTO Trips VALUES
  (1, 1, 10, 'completed', '2026-10-01'),
  (2, 2, 11, 'cancelled_by_driver', '2026-10-01'),
  (3, 3, 12, 'completed', '2026-10-01'),
  (4, 4, 13, 'cancelled_by_client', '2026-10-01'),
  (5, 1, 10, 'completed', '2026-10-02'),
  (6, 2, 11, 'completed', '2026-10-02'),
  (7, 3, 12, 'completed', '2026-10-02'),
  (8, 2, 12, 'completed', '2026-10-03'),
  (9, 3, 10, 'completed', '2026-10-03'),
  (10, 4, 13, 'cancelled_by_driver', '2026-10-03');
`,
    sampleTables: ['Users', 'Trips'],
    orderSensitive: true,
    referenceSolution: `SELECT
  t.request_at AS Day,
  ROUND(
    1.0 * SUM(CASE WHEN t.status != 'completed' THEN 1 ELSE 0 END) / COUNT(*),
    2
  ) AS "Cancellation Rate"
FROM Trips t
JOIN Users c ON t.client_id = c.users_id AND c.banned = 'No'
JOIN Users d ON t.driver_id = d.users_id AND d.banned = 'No'
WHERE t.request_at BETWEEN '2026-10-01' AND '2026-10-03'
GROUP BY t.request_at
ORDER BY t.request_at ASC;`,
    source: 'local',
  },

  // --- 4 REAL-WORLD VIETNAM DE SQL CHALLENGES ---
  {
    id: 'de-sql-01',
    frontendId: 'DE-01',
    slug: 'cdc-kafka-event-deduplication',
    title: 'CDC / Kafka Event Deduplication (Bronze -> Silver)',
    category: 'SQL',
    difficulty: 'Medium',
    tags: ['DE Real-World', 'Deduplication', 'ROW_NUMBER', 'CDC'],
    deRelevance: 'Tác vụ SỐ 1 khi chuyển dữ liệu từ tầng Bronze sang Silver trong mọi pipeline thực tế tại Việt Nam!',
    statement: `Bảng raw \`cdc_orders(event_id, order_id, user_id, status, amount, updated_at, is_deleted)\` nhận sự kiện CDC từ Kafka nên có nhiều bản ghi trùng \`order_id\` (do update nhiều lần hoặc Kafka at-least-once delivery).

Hãy viết truy vấn dựng bảng **Silver** chỉ giữ **bản ghi mới nhất** theo \`updated_at DESC, event_id DESC\` cho mỗi \`order_id\`, đồng thời **loại bỏ** các đơn hàng mà trạng thái mới nhất có \`is_deleted = 1\`.
Trả về \`order_id, user_id, status, amount\`, sắp xếp theo \`order_id ASC\`.`,
    hints: [
      'Dùng ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC, event_id DESC) = 1.',
      'Chú ý: PHẢI lọc is_deleted = 0 SAU khi đã chọn bản ghi mới nhất (rn = 1), KHÔNG được lọc is_deleted = 0 trước ROW_NUMBER() kẻo làm hồi sinh bản ghi cũ đã bị xóa!',
    ],
    starterCode: `-- Chú ý bẫy phỏng vấn: lọc is_deleted = 0 TRƯỚC hay SAU ROW_NUMBER()?
WITH ranked AS (
  SELECT
    order_id,
    user_id,
    status,
    amount,
    is_deleted
    -- TODO: ROW_NUMBER() OVER (...)
  FROM cdc_orders
)
SELECT order_id, user_id, status, amount
FROM ranked
ORDER BY order_id ASC;`,
    setupSql: `
CREATE TABLE cdc_orders (
  event_id INT PRIMARY KEY,
  order_id TEXT,
  user_id INT,
  status TEXT,
  amount INT,
  updated_at TEXT,
  is_deleted INT
);
INSERT INTO cdc_orders VALUES
  (1, 'ORD-001', 101, 'PENDING', 500000, '2026-05-01 09:00:00', 0),
  (2, 'ORD-001', 101, 'PAID', 500000, '2026-05-01 09:05:00', 0),
  (3, 'ORD-001', 101, 'PAID', 500000, '2026-05-01 09:05:00', 0),
  (4, 'ORD-002', 102, 'PENDING', 250000, '2026-05-01 10:00:00', 0),
  (5, 'ORD-002', 102, 'CANCELLED', 250000, '2026-05-01 10:15:00', 1),
  (6, 'ORD-003', 103, 'COMPLETED', 1200000, '2026-05-01 11:00:00', 0);
`,
    sampleTables: ['cdc_orders'],
    orderSensitive: true,
    referenceSolution: `WITH ranked AS (
  SELECT
    order_id,
    user_id,
    status,
    amount,
    is_deleted,
    ROW_NUMBER() OVER (
      PARTITION BY order_id
      ORDER BY updated_at DESC, event_id DESC
    ) AS rn
  FROM cdc_orders
)
SELECT order_id, user_id, status, amount
FROM ranked
WHERE rn = 1 AND is_deleted = 0
ORDER BY order_id ASC;`,
    source: 'local',
  },
  {
    id: 'de-sql-02',
    frontendId: 'DE-02',
    slug: 'mom-revenue-growth-and-ytd',
    title: 'MoM Revenue Growth % & Running YTD Total',
    category: 'SQL',
    difficulty: 'Medium',
    tags: ['DE Real-World', 'LAG', 'Running Total', 'Fintech'],
    deRelevance: 'Truy vấn tầng Gold Mart cực hay gặp khi phỏng vấn DE/Analytics Engineer ở công ty Product & Ngân hàng.',
    statement: `Cho bảng \`orders(order_id, order_date, status, amount)\`.

Chỉ tính các đơn có \`status = 'COMPLETED'\`, hãy tổng hợp theo từng tháng (\`month\` dạng \`YYYY-MM\`) các chỉ số:
- \`month\`
- \`revenue\`: tổng doanh thu trong tháng
- \`ytd_revenue\`: doanh thu lũy kế từ đầu năm đến tháng hiện tại
- \`mom_growth_pct\`: % tăng trưởng so với tháng trước, công thức \`ROUND(100.0 * (revenue - prev_rev) / prev_rev, 2)\` (tháng đầu tiên trả về \`NULL\`).
Sắp xếp theo \`month ASC\`.`,
    hints: [
      'Bước 1: CTE gom nhóm doanh thu theo tháng (WHERE status = \'COMPLETED\').',
      'Bước 2: Dùng SUM(revenue) OVER (PARTITION BY substr(month, 1, 4) ORDER BY month) cho YTD và LAG(revenue) OVER (ORDER BY month) cho tháng trước.',
    ],
    starterCode: `WITH monthly AS (
  SELECT
    substr(order_date, 1, 7) AS month,
    SUM(amount) AS revenue
  FROM orders
  WHERE status = 'COMPLETED'
  GROUP BY substr(order_date, 1, 7)
)
SELECT
  month,
  revenue
  -- TODO: thêm ytd_revenue và mom_growth_pct
FROM monthly
ORDER BY month ASC;`,
    setupSql: `
CREATE TABLE orders (order_id INT PRIMARY KEY, order_date TEXT, status TEXT, amount INT);
INSERT INTO orders VALUES
  (1, '2026-01-05', 'COMPLETED', 1000),
  (2, '2026-01-20', 'COMPLETED', 1500),
  (3, '2026-01-25', 'CANCELLED', 900),
  (4, '2026-02-03', 'COMPLETED', 3000),
  (5, '2026-03-11', 'COMPLETED', 2400),
  (6, '2026-03-28', 'COMPLETED', 1200),
  (7, '2026-04-10', 'COMPLETED', 4500);
`,
    sampleTables: ['orders'],
    orderSensitive: true,
    referenceSolution: `WITH monthly AS (
  SELECT
    substr(order_date, 1, 7) AS month,
    SUM(amount) AS revenue
  FROM orders
  WHERE status = 'COMPLETED'
  GROUP BY substr(order_date, 1, 7)
),
with_lag AS (
  SELECT
    month,
    revenue,
    SUM(revenue) OVER (
      PARTITION BY substr(month, 1, 4)
      ORDER BY month
    ) AS ytd_revenue,
    LAG(revenue) OVER (ORDER BY month) AS prev_rev
  FROM monthly
)
SELECT
  month,
  revenue,
  ytd_revenue,
  CASE
    WHEN prev_rev IS NULL THEN NULL
    ELSE ROUND(100.0 * (revenue - prev_rev) / prev_rev, 2)
  END AS mom_growth_pct
FROM with_lag
ORDER BY month ASC;`,
    source: 'local',
  },
  {
    id: 'de-sql-03',
    frontendId: 'DE-03',
    slug: 'user-clickstream-sessionization',
    title: 'User Clickstream Sessionization (30-Min Gap)',
    category: 'SQL',
    difficulty: 'Hard',
    tags: ['DE Real-World', 'Sessionization', 'LAG', 'Running Total'],
    deRelevance: 'Câu hỏi "tủ" cấp Senior/Fresher DE cực mạnh: biến chuỗi clickstream thô thành từng Session!',
    statement: `Cho bảng \`clickstream(user_id, event_time, page)\` với \`event_time\` là thời gian dạng \`YYYY-MM-DD HH:MM:SS\`.

Quy ước: Nếu khoảng thời gian giữa 2 lần click liên tiếp của cùng một user **lớn hơn 30 phút**, đó là bắt đầu một **phiên (session) mới**.
Hãy viết truy vấn gán \`session_num\` (1, 2, 3...) cho mỗi user và tổng hợp từng phiên:
Trả về \`user_id, session_num, session_start, session_end, event_count\`, sắp xếp theo \`user_id ASC, session_num ASC\`.`,
    hints: [
      'Bước 1: Dùng LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) để lấy mốc thời gian trước đó.',
      'Bước 2: Đánh cờ is_new_session = 1 nếu prev_time IS NULL hoặc (julianday(event_time) - julianday(prev_time)) * 1440 > 30.',
      'Bước 3: Chạy SUM(is_new_session) OVER (PARTITION BY user_id ORDER BY event_time) để sinh session_num, rồi GROUP BY!',
    ],
    starterCode: `WITH lagged AS (
  SELECT
    user_id,
    event_time,
    LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) AS prev_time
  FROM clickstream
),
flagged AS (
  SELECT
    user_id,
    event_time,
    CASE
      WHEN prev_time IS NULL OR (julianday(event_time) - julianday(prev_time)) * 1440 > 30
      THEN 1 ELSE 0
    END AS is_new_session
  FROM lagged
)
-- TODO: tính session_num bằng SUM(is_new_session) OVER (...) rồi GROUP BY
SELECT * FROM flagged;`,
    setupSql: `
CREATE TABLE clickstream (user_id INT, event_time TEXT, page TEXT);
INSERT INTO clickstream VALUES
  (1, '2026-05-01 08:00:00', '/home'),
  (1, '2026-05-01 08:10:00', '/product/1'),
  (1, '2026-05-01 08:25:00', '/cart'),
  (1, '2026-05-01 09:15:00', '/home'),
  (1, '2026-05-01 09:20:00', '/checkout'),
  (2, '2026-05-01 10:00:00', '/home'),
  (2, '2026-05-01 11:00:00', '/search');
`,
    sampleTables: ['clickstream'],
    orderSensitive: true,
    referenceSolution: `WITH lagged AS (
  SELECT
    user_id,
    event_time,
    LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) AS prev_time
  FROM clickstream
),
flagged AS (
  SELECT
    user_id,
    event_time,
    CASE
      WHEN prev_time IS NULL OR (julianday(event_time) - julianday(prev_time)) * 1440 > 30
      THEN 1 ELSE 0
    END AS is_new_session
  FROM lagged
),
sessionized AS (
  SELECT
    user_id,
    event_time,
    SUM(is_new_session) OVER (PARTITION BY user_id ORDER BY event_time) AS session_num
  FROM flagged
)
SELECT
  user_id,
  session_num,
  MIN(event_time) AS session_start,
  MAX(event_time) AS session_end,
  COUNT(*) AS event_count
FROM sessionized
GROUP BY user_id, session_num
ORDER BY user_id ASC, session_num ASC;`,
    source: 'local',
  },
  {
    id: 'de-sql-04',
    frontendId: 'DE-04',
    slug: 'monthly-cohort-retention-matrix',
    title: 'Monthly Cohort Retention (M+0, M+1, M+2)',
    category: 'SQL',
    difficulty: 'Hard',
    tags: ['DE Real-World', 'Cohort Analysis', 'Retention', 'CTE'],
    deRelevance: 'Bài toán Cohort Retention chuẩn thương mại điện tử — rất hay dùng để test tư duy phân tích dữ liệu sâu.',
    statement: `Cho bảng \`user_orders(user_id, order_date)\`.

Gọi **\`cohort_month\`** là tháng mua hàng đầu tiên của mỗi user (\`YYYY-MM\`).
Với mỗi \`cohort_month\`, tính:
- \`cohort_size\`: số user mua lần đầu trong tháng đó (M+0)
- \`m1_retained\`: số user trong cohort đó có quay lại mua ở tháng liền sau (M+1)
- \`m1_retention_pct\`: tỷ lệ giữ chân M+1 (%) làm tròn 1 chữ số thập phân.
Sắp xếp theo \`cohort_month ASC\`.`,
    hints: [
      'Tính month_index = CAST(substr(order_date, 1, 4) AS INT) * 12 + CAST(substr(order_date, 6, 2) AS INT) để trừ số tháng cực chuẩn kể cả khi qua năm mới!',
      'Dùng COUNT(DISTINCT CASE WHEN month_diff = 1 THEN user_id END) để đếm user quay lại ở M+1.',
    ],
    starterCode: `WITH user_months AS (
  SELECT DISTINCT
    user_id,
    substr(order_date, 1, 7) AS ym,
    CAST(substr(order_date, 1, 4) AS INT) * 12 + CAST(substr(order_date, 6, 2) AS INT) AS m_idx
  FROM user_orders
),
cohorts AS (
  SELECT user_id, MIN(ym) AS cohort_month, MIN(m_idx) AS cohort_idx
  FROM user_months
  GROUP BY user_id
)
-- TODO: JOIN user_months với cohorts và tính cohort_size, m1_retained, m1_retention_pct
SELECT cohort_month, COUNT(*) AS cohort_size FROM cohorts GROUP BY cohort_month;`,
    setupSql: `
CREATE TABLE user_orders (user_id INT, order_date TEXT);
INSERT INTO user_orders VALUES
  (1, '2026-01-10'), (1, '2026-02-05'), (1, '2026-03-12'),
  (2, '2026-01-15'), (2, '2026-03-20'),
  (3, '2026-01-22'), (3, '2026-02-18'),
  (4, '2026-01-29'),
  (5, '2026-02-02'), (5, '2026-03-04'),
  (6, '2026-02-14');
`,
    sampleTables: ['user_orders'],
    orderSensitive: true,
    referenceSolution: `WITH user_months AS (
  SELECT DISTINCT
    user_id,
    substr(order_date, 1, 7) AS ym,
    CAST(substr(order_date, 1, 4) AS INT) * 12 + CAST(substr(order_date, 6, 2) AS INT) AS m_idx
  FROM user_orders
),
cohorts AS (
  SELECT user_id, MIN(ym) AS cohort_month, MIN(m_idx) AS cohort_idx
  FROM user_months
  GROUP BY user_id
)
SELECT
  c.cohort_month,
  COUNT(DISTINCT c.user_id) AS cohort_size,
  COUNT(DISTINCT CASE WHEN u.m_idx - c.cohort_idx = 1 THEN u.user_id END) AS m1_retained,
  ROUND(
    100.0 * COUNT(DISTINCT CASE WHEN u.m_idx - c.cohort_idx = 1 THEN u.user_id END)
      / COUNT(DISTINCT c.user_id),
    1
  ) AS m1_retention_pct
FROM cohorts c
LEFT JOIN user_months u ON c.user_id = u.user_id
GROUP BY c.cohort_month
ORDER BY c.cohort_month ASC;`,
    source: 'local',
  },

  // =========================================================================
  // PART 2: 16 PYTHON DSA & REAL-WORLD DATA ENGINEERING CODING PROBLEMS
  // =========================================================================
  {
    id: 'lc-1',
    frontendId: '1',
    slug: 'two-sum',
    title: 'Two Sum',
    category: 'Python',
    difficulty: 'Easy',
    tags: ['Array', 'Hash Map'],
    deRelevance: 'Tư duy tối ưu tra cứu O(n²) -> O(n) bằng Hash Map (tương tự cơ chế Hash Join trong Database!).',
    statement: `Cho mảng số nguyên \`nums\` và số nguyên \`target\`. Trả về chỉ số của 2 phần tử sao cho tổng của chúng bằng \`target\`.

**Yêu cầu:** Độ phức tạp thời gian O(n) dùng \`dict\` trong Python.`,
    hints: ['Lưu ánh xạ {giá_trị: chỉ_số} vào dict khi duyệt qua mảng; ở mỗi phần tử x, kiểm tra (target - x) đã có trong dict chưa.'],
    starterCode: `from typing import List

def two_sum(nums: List[int], target: int) -> List[int]:
    # TODO: O(n) bằng Hash Map
    pass`,
    referenceSolution: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []`,
    source: 'local',
  },
  {
    id: 'lc-20',
    frontendId: '20',
    slug: 'valid-parentheses',
    title: 'Valid Parentheses',
    category: 'Python',
    difficulty: 'Easy',
    tags: ['Stack', 'String', 'Parsing'],
    deRelevance: 'Cấu trúc Stack dùng để kiểm tra tính hợp lệ của biểu thức SQL/JSON/schema lồng nhau.',
    statement: `Cho chuỗi \`s\` chỉ gồm các ký tự \`(\`, \`)\`, \`{\`, \`}\`, \`[\`, \`]\`. Xác định xem chuỗi ngoặc có đóng mở hợp lệ theo đúng thứ tự hay không.`,
    hints: ['Dùng stack: gặp ngoặc mở thì push, gặp ngoặc đóng thì kiểm tra đỉnh stack có khớp cặp không.'],
    starterCode: `def is_valid(s: str) -> bool:
    # TODO: dùng stack + dict ánh xạ ngoặc đóng -> ngoặc mở
    pass`,
    referenceSolution: `def is_valid(s: str) -> bool:
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack`,
    source: 'local',
  },
  {
    id: 'lc-217',
    frontendId: '217',
    slug: 'contains-duplicate',
    title: 'Contains Duplicate',
    category: 'Python',
    difficulty: 'Easy',
    tags: ['Array', 'Hash Set', 'Deduplication'],
    deRelevance: 'Nền tảng phát hiện khóa trùng lặp (duplicate primary keys) trong luồng kiểm thử ETL Python.',
    statement: `Cho mảng số nguyên \`nums\`. Trả về \`True\` nếu có bất kỳ giá trị nào xuất hiện ít nhất 2 lần, ngược lại trả về \`False\`.`,
    hints: ['Dùng set() để kiểm tra sự tồn tại trong O(1) trung bình.'],
    starterCode: `from typing import List

def contains_duplicate(nums: List[int]) -> bool:
    # TODO
    pass`,
    referenceSolution: `def contains_duplicate(nums: list[int]) -> bool:
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False`,
    source: 'local',
  },
  {
    id: 'lc-242',
    frontendId: '242',
    slug: 'valid-anagram',
    title: 'Valid Anagram',
    category: 'Python',
    difficulty: 'Easy',
    tags: ['String', 'Hash Map', 'Counting'],
    deRelevance: 'Đếm tần suất bằng collections.Counter / dict trong chuẩn hóa và kiểm tra dữ liệu text.',
    statement: `Cho hai chuỗi \`s\` và \`t\`. Trả về \`True\` nếu \`t\` là đảo chữ (anagram) của \`s\` (cùng tần suất từng ký tự), ngược lại trả về \`False\`.`,
    starterCode: `from collections import Counter

def is_anagram(s: str, t: str) -> bool:
    # TODO
    pass`,
    referenceSolution: `from collections import Counter

def is_anagram(s: str, t: str) -> bool:
    return len(s) == len(t) and Counter(s) == Counter(t)`,
    source: 'local',
  },
  {
    id: 'lc-49',
    frontendId: '49',
    slug: 'group-anagrams',
    title: 'Group Anagrams',
    category: 'Python',
    difficulty: 'Medium',
    tags: ['Hash Map', 'Grouping', 'String'],
    deRelevance: 'Kỹ thuật gom nhóm theo composite key (`defaultdict(list)`) tương tự phép `groupBy` trong ETL.',
    statement: `Cho một mảng các chuỗi \`strs\`. Hãy gom nhóm tất cả các chuỗi là đảo chữ của nhau vào chung một danh sách.`,
    hints: ['Khóa gom nhóm có thể là tuple(sorted(word)) (O(k log k)) hoặc tuple đếm 26 chữ cái (O(k)).'],
    starterCode: `from collections import defaultdict
from typing import List

def group_anagrams(strs: List[str]) -> List[List[str]]:
    # TODO
    pass`,
    referenceSolution: `from collections import defaultdict

def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for s in strs:
        count = [0] * 26
        for ch in s:
            count[ord(ch) - ord('a')] += 1
        groups[tuple(count)].append(s)
    return list(groups.values())`,
    source: 'local',
  },
  {
    id: 'lc-121',
    frontendId: '121',
    slug: 'best-time-to-buy-and-sell-stock',
    title: 'Best Time to Buy and Sell Stock',
    category: 'Python',
    difficulty: 'Easy',
    tags: ['Array', 'Sliding Window', 'Streaming'],
    deRelevance: 'Xử lý chuỗi thời gian (time-series) trong 1 lần duyệt O(n) với bộ nhớ O(1).',
    statement: `Cho mảng \`prices\` với \`prices[i]\` là giá cổ phiếu ngày thứ \`i\`. Chọn 1 ngày mua và 1 ngày sau đó để bán nhằm đạt lợi nhuận lớn nhất. Trả về lợi nhuận tối đa (hoặc 0 nếu không thể có lãi).`,
    starterCode: `from typing import List

def max_profit(prices: List[int]) -> int:
    # TODO: duy trì min_price và best_profit trong 1 vòng lặp
    pass`,
    referenceSolution: `def max_profit(prices: list[int]) -> int:
    min_price = float('inf')
    best = 0
    for p in prices:
        if p < min_price:
            min_price = p
        elif p - min_price > best:
            best = p - min_price
    return best`,
    source: 'local',
  },
  {
    id: 'lc-56',
    frontendId: '56',
    slug: 'merge-intervals',
    title: 'Merge Intervals',
    category: 'Python',
    difficulty: 'Medium',
    tags: ['Sorting', 'Intervals', 'DE Real-World'],
    deRelevance: 'Bài toán cực thực tế trong DE: gộp các phiên hoạt động (sessionization) hoặc khoảng hiệu lực SCD Type 2 chồng lấn!',
    statement: `Cho danh sách các khoảng thời gian \`intervals[i] = [start_i, end_i]\`. Hãy gộp tất cả các khoảng bị chồng lấn và trả về danh sách các khoảng rời nhau đã sắp xếp.`,
    hints: ['Sắp xếp theo start_i tăng dần, sau đó so sánh start hiện tại với end của khoảng cuối cùng trong mảng kết quả.'],
    starterCode: `from typing import List

def merge_intervals(intervals: List[List[int]]) -> List[List[int]]:
    # TODO
    pass`,
    referenceSolution: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    if not intervals:
        return []
    intervals.sort(key=lambda x: x[0])
    res = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= res[-1][1]:
            res[-1][1] = max(res[-1][1], end)
        else:
            res.append([start, end])
    return res`,
    source: 'local',
  },
  {
    id: 'lc-3',
    frontendId: '3',
    slug: 'longest-substring-without-repeating-characters',
    title: 'Longest Substring Without Repeating Characters',
    category: 'Python',
    difficulty: 'Medium',
    tags: ['Sliding Window', 'String', 'Hash Map'],
    deRelevance: 'Kỹ thuật Sliding Window kinh điển trong phỏng vấn thuật toán DE/Backend.',
    statement: `Cho một chuỗi \`s\`. Tìm độ dài của chuỗi con liên tiếp dài nhất không chứa ký tự lặp lại.`,
    starterCode: `def length_of_longest_substring(s: str) -> int:
    # TODO: Sliding Window với dict lưu vị trí xuất hiện gần nhất
    pass`,
    referenceSolution: `def length_of_longest_substring(s: str) -> int:
    seen = {}
    left = best = 0
    for r, ch in enumerate(s):
        if ch in seen and seen[ch] >= left:
            left = seen[ch] + 1
        seen[ch] = r
        best = max(best, r - left + 1)
    return best`,
    source: 'local',
  },
  {
    id: 'lc-347',
    frontendId: '347',
    slug: 'top-k-frequent-elements',
    title: 'Top K Frequent Elements',
    category: 'Python',
    difficulty: 'Medium',
    tags: ['Hash Map', 'Heap', 'Bucket Sort'],
    deRelevance: 'Tìm Top-K sản phẩm/từ khóa hot nhất trong luồng log (tối ưu hơn sort toàn bộ bằng Min-Heap O(n log k) hoặc Bucket Sort O(n)).',
    statement: `Cho mảng số nguyên \`nums\` và số nguyên \`k\`. Trả về \`k\` phần tử xuất hiện nhiều lần nhất (yêu cầu độ phức tạp tốt hơn O(n log n)).`,
    starterCode: `from collections import Counter
from typing import List

def top_k_frequent(nums: List[int], k: int) -> List[int]:
    # TODO: dùng Bucket Sort O(n) hoặc heapq O(n log k)
    pass`,
    referenceSolution: `from collections import Counter

def top_k_frequent(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for num, freq in counts.items():
        buckets[freq].append(num)
    res = []
    for freq in range(len(buckets) - 1, 0, -1):
        for num in buckets[freq]:
            res.append(num)
            if len(res) == k:
                return res
    return res`,
    source: 'local',
  },
  {
    id: 'lc-146',
    frontendId: '146',
    slug: 'lru-cache',
    title: 'LRU Cache',
    category: 'Python',
    difficulty: 'Medium',
    tags: ['Design', 'Hash Map', 'Linked List'],
    deRelevance: 'Hiểu cơ chế Cache (Dimension lookup cache trong Streaming ETL, Redis/Buffer Pool trong Database).',
    statement: `Thiết kế cấu trúc dữ liệu **LRU Cache** với dung lượng \`capacity\` hỗ trợ 2 thao tác đều đạt **O(1)**:
- \`get(key)\`: trả về giá trị nếu tồn tại (và đánh dấu vừa dùng gần nhất), ngược lại trả về \`-1\`.
- \`put(key, value)\`: cập nhật hoặc chèn mới; nếu vượt \`capacity\`, loại bỏ khóa ít được dùng gần nhất (Least Recently Used).`,
    hints: ['Trong Python có thể cài nhanh bằng collections.OrderedDict (move_to_end & popitem(last=False)), hoặc tự cài bằng dict + Doubly Linked List để chứng tỏ hiểu sâu.'],
    starterCode: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.cache: OrderedDict[int, int] = OrderedDict()

    def get(self, key: int) -> int:
        # TODO
        pass

    def put(self, key: int, value: int) -> None:
        # TODO
        pass`,
    referenceSolution: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.cache = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.capacity:
            self.cache.popitem(last=False)`,
    source: 'local',
  },
  {
    id: 'lc-207',
    frontendId: '207',
    slug: 'course-schedule',
    title: 'Course Schedule (Airflow / dbt DAG Cycle Detection)',
    category: 'Python',
    difficulty: 'Medium',
    tags: ['Graph', 'Topological Sort', 'Airflow / dbt'],
    deRelevance: 'CỰC CHẤT CHO DE: Chính là thuật toán phát hiện vòng lặp (Cyclic Dependency) và sắp xếp thứ tự chạy các task trong Airflow DAG / dbt Lineage!',
    statement: `Cho \`numCourses\` tác vụ (đánh số \`0..n-1\`) và danh sách phụ thuộc \`prerequisites = [[a, b], ...]\` nghĩa là phải chạy \`b\` trước \`a\`.

Trả về \`True\` nếu có thể chạy hết tất cả các tác vụ (tức đồ thị là **DAG hợp lệ — không có chu trình**), ngược lại trả về \`False\`.`,
    hints: ['Dùng Kahn\'s Algorithm (BFS Topological Sort): tính in-degree của mọi node, đẩy các node in-degree = 0 vào queue và đếm số node đã xử lý.'],
    starterCode: `from collections import defaultdict, deque
from typing import List

def can_finish(num_tasks: int, dependencies: List[List[int]]) -> bool:
    # TODO: Kahn's Algorithm (Topological Sort) phát hiện cycle trong DAG
    pass`,
    referenceSolution: `from collections import defaultdict, deque

def can_finish(num_tasks: int, dependencies: list[list[int]]) -> bool:
    graph = defaultdict(list)
    indegree = [0] * num_tasks
    for dst, src in dependencies:
        graph[src].append(dst)
        indegree[dst] += 1

    queue = deque(i for i in range(num_tasks) if indegree[i] == 0)
    visited = 0
    while queue:
        node = queue.popleft()
        visited += 1
        for nxt in graph[node]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return visited == num_tasks`,
    source: 'local',
  },
  {
    id: 'lc-200',
    frontendId: '200',
    slug: 'number-of-islands',
    title: 'Number of Islands',
    category: 'Python',
    difficulty: 'Medium',
    tags: ['Graph', 'BFS', 'DFS'],
    deRelevance: 'Kiểm tra tư duy duyệt đồ thị/ma trận bằng BFS/DFS (thường hỏi ở vòng coding cho DE/SE Intern).',
    statement: `Cho ma trận 2D \`grid\` gồm \`'1'\` (đất liền) và \`'0'\` (nước). Đếm số lượng hòn đảo (các ô \`'1'\` kề nhau theo 4 hướng ngang/dọc).`,
    starterCode: `from typing import List

def num_islands(grid: List[List[str]]) -> int:
    # TODO: BFS hoặc DFS đánh dấu các ô đã thăm
    pass`,
    referenceSolution: `from collections import deque

def num_islands(grid: list[list[str]]) -> int:
    if not grid:
        return 0
    rows, cols = len(grid), len(grid[0])
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1':
                count += 1
                grid[r][c] = '0'
                q = deque([(r, c)])
                while q:
                    cr, cc = q.popleft()
                    for dr, dc in ((1,0), (-1,0), (0,1), (0,-1)):
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == '1':
                            grid[nr][nc] = '0'
                            q.append((nr, nc))
    return count`,
    source: 'local',
  },

  // --- 4 REAL-WORLD PYTHON DE CODING CHALLENGES ---
  {
    id: 'de-py-01',
    frontendId: 'DE-PY1',
    slug: 'flatten-nested-json-api-payload',
    title: 'Flatten Nested JSON API Payload (ETL Ingestion)',
    category: 'Python',
    difficulty: 'Medium',
    tags: ['DE Real-World', 'JSON', 'Recursion', 'ETL'],
    deRelevance: 'Bài toán thực tế 100% khi kéo REST API (Shopee/Facebook/Payment Gateway) về lưu thành bảng phẳng hoặc Parquet.',
    statement: `Viết hàm \`flatten_json(data: dict, sep: str = "_") -> dict\` để làm phẳng một object JSON lồng nhiều tầng (có thể chứa cả \`dict\` con và \`list\`).

**Ví dụ:**
Input: \`{"order_id": 1, "customer": {"name": "An", "addr": {"city": "HCM"}}, "tags": ["vip", "cod"]}\`
Output: \`{"order_id": 1, "customer_name": "An", "customer_addr_city": "HCM", "tags_0": "vip", "tags_1": "cod"}\``,
    hints: ['Dùng đệ quy truyền prefix; kiểm tra isinstance(val, dict) và isinstance(val, list) (xử lý cả dict/list rỗng nếu cần).'],
    starterCode: `from typing import Any

def flatten_json(data: dict[str, Any], parent_key: str = "", sep: str = "_") -> dict[str, Any]:
    # TODO: làm phẳng dict & list lồng nhau
    pass`,
    referenceSolution: `from typing import Any

def flatten_json(data: Any, parent_key: str = "", sep: str = "_") -> dict[str, Any]:
    items: dict[str, Any] = {}
    if isinstance(data, dict):
        for k, v in data.items():
            new_key = f"{parent_key}{sep}{k}" if parent_key else str(k)
            items.update(flatten_json(v, new_key, sep))
    elif isinstance(data, list):
        for idx, v in enumerate(data):
            new_key = f"{parent_key}{sep}{idx}" if parent_key else str(idx)
            items.update(flatten_json(v, new_key, sep))
    else:
        items[parent_key] = data
    return items`,
    source: 'local',
  },
  {
    id: 'de-py-02',
    frontendId: 'DE-PY2',
    slug: 'memory-safe-chunked-log-dedup',
    title: 'Memory-Safe Stream Deduplication (Python Generator)',
    category: 'Python',
    difficulty: 'Medium',
    tags: ['DE Real-World', 'Generators', 'Memory Optimization', 'ETL'],
    deRelevance: 'Phỏng vấn DE rất hay hỏi: "File JSONL nặng 20GB, RAM máy chỉ có 4GB — làm sao đọc, lọc và khử trùng không bị OOM?"',
    statement: `Viết generator \`stream_dedup_events(lines_iter)\` nhận vào một iterator dòng JSONL (mỗi dòng có \`{"event_id": str, "amount": float, "status": str}\`).

**Yêu cầu:**
1. Xử lý từng dòng theo cơ chế streaming (\`yield\`), không load toàn bộ file vào RAM.
2. Bỏ qua các dòng JSON lỗi (malformed JSON) mà không crash pipeline (ghi log cảnh báo).
3. Chỉ \`yield\` các bản ghi có \`status == "COMPLETED"\` và chưa từng thấy \`event_id\` trước đó.`,
    hints: ['Dùng try/except json.JSONDecodeError, set lưu event_id đã gặp, và từ khóa yield để trả về lazy iterator.'],
    starterCode: `import json
import logging
from typing import Iterator

logger = logging.getLogger(__name__)

def stream_dedup_events(lines_iter: Iterator[str]) -> Iterator[dict]:
    # TODO: streaming generator xử lý an toàn bộ nhớ & lỗi JSON
    pass`,
    referenceSolution: `import json
import logging
from typing import Iterator

logger = logging.getLogger(__name__)

def stream_dedup_events(lines_iter: Iterator[str]) -> Iterator[dict]:
    seen_ids: set[str] = set()
    for line_no, raw in enumerate(lines_iter, start=1):
        try:
            record = json.loads(raw)
        except json.JSONDecodeError as exc:
            logger.warning("Malformed JSON at line %d: %s", line_no, exc)
            continue

        event_id = record.get("event_id")
        if not event_id or record.get("status") != "COMPLETED":
            continue
        if event_id in seen_ids:
            continue

        seen_ids.add(event_id)
        yield record`,
    source: 'local',
  },
  {
    id: 'de-py-03',
    frontendId: 'DE-PY3',
    slug: 'scd-type-2-diff-engine-python',
    title: 'Implement SCD Type 2 Diff Engine in Python',
    category: 'Python',
    difficulty: 'Hard',
    tags: ['DE Real-World', 'SCD Type 2', 'Data Modeling', 'ETL'],
    deRelevance: 'Tự code logic SCD Type 2 (detect INSERT / EXPIRE / UNCHANGED) chứng minh bạn hiểu tận gốc cách hoạt động của DWH/dbt snapshot!',
    statement: `Cho:
- \`current_dim\`: danh sách bản ghi đang có hiệu lực (\`is_current=True\`) trong \`dim_customer\`: \`[{"customer_id": 1, "city": "HN", "tier": "Silver"}]\`
- \`incoming_batch\`: dữ liệu mới nhất hôm nay (\`as_of_date = "2026-05-10"\`)

Hãy viết hàm \`compute_scd2_changes(current_dim, incoming_batch, as_of_date)\` trả về dict gồm 2 danh sách:
- \`to_expire\`: danh sách \`customer_id\` cũ cần đóng (\`effective_to = as_of_date, is_current = False\`) vì thuộc tính (\`city\` hoặc \`tier\`) thay đổi.
- \`to_insert\`: danh sách bản ghi mới cần chèn (gồm cả khách hàng hoàn toàn mới và phiên bản mới của khách bị đổi thuộc tính, gắn \`effective_from = as_of_date, effective_to = None, is_current = True\`).`,
    hints: ['Chuyển current_dim thành dict tra cứu theo customer_id trong O(1), so sánh bộ thuộc tính (city, tier) giữa bản cũ và bản mới.'],
    starterCode: `from typing import Any

def compute_scd2_changes(
    current_dim: list[dict[str, Any]],
    incoming_batch: list[dict[str, Any]],
    as_of_date: str,
) -> dict[str, list[Any]]:
    # TODO: trả về {"to_expire": [...], "to_insert": [...]}
    pass`,
    referenceSolution: `from typing import Any

def compute_scd2_changes(
    current_dim: list[dict[str, Any]],
    incoming_batch: list[dict[str, Any]],
    as_of_date: str,
) -> dict[str, list[Any]]:
    current_map = {row["customer_id"]: row for row in current_dim}
    to_expire: list[Any] = []
    to_insert: list[dict[str, Any]] = []

    for row in incoming_batch:
        cid = row["customer_id"]
        old = current_map.get(cid)
        if old is None:
            to_insert.append({
                **row,
                "effective_from": as_of_date,
                "effective_to": None,
                "is_current": True,
            })
        elif (old["city"], old["tier"]) != (row["city"], row["tier"]):
            to_expire.append(cid)
            to_insert.append({
                **row,
                "effective_from": as_of_date,
                "effective_to": None,
                "is_current": True,
            })

    return {"to_expire": to_expire, "to_insert": to_insert}`,
    source: 'local',
  },
  {
    id: 'de-py-04',
    frontendId: 'DE-PY4',
    slug: 'merge-k-sorted-kafka-log-streams',
    title: 'Merge K Sorted Log Streams (Min-Heap)',
    category: 'Python',
    difficulty: 'Hard',
    tags: ['DE Real-World', 'Heap', 'Streaming', 'Kafka'],
    deRelevance: 'Bài toán External Merge Sort & gộp log theo thứ tự thời gian từ K Kafka Partitions bằng Min-Heap O(N log K)!',
    statement: `Bạn có \`K\` luồng log đã được sắp xếp sẵn theo \`timestamp\` tăng dần (mỗi luồng là list các tuple \`(timestamp, message)\` từ từng Kafka Partition).

Viết hàm \`merge_k_log_streams(streams)\` trả về một danh sách/generator duy nhất đã sắp xếp theo \`timestamp\` tăng dần với độ phức tạp **O(N log K)** (KHÔNG gom hết rồi \`sort()\`!).`,
    hints: ['Dùng heapq.heappush / heapq.heappop lưu bộ (timestamp, stream_idx, item_idx, message) hoặc dùng heapq.merge(*streams, key=lambda x: x[0]).'],
    starterCode: `import heapq
from typing import Iterator

def merge_k_log_streams(streams: list[list[tuple[int, str]]]) -> Iterator[tuple[int, str]]:
    # TODO: dùng Min-Heap (heapq) đạt O(N log K) và bộ nhớ O(K)
    pass`,
    referenceSolution: `import heapq
from typing import Iterator

def merge_k_log_streams(streams: list[list[tuple[int, str]]]) -> Iterator[tuple[int, str]]:
    heap: list[tuple[int, int, int, str]] = []
    for s_idx, stream in enumerate(streams):
        if stream:
            ts, msg = stream[0]
            heapq.heappush(heap, (ts, s_idx, 0, msg))

    while heap:
        ts, s_idx, i_idx, msg = heapq.heappop(heap)
        yield (ts, msg)
        nxt = i_idx + 1
        if nxt < len(streams[s_idx]):
            n_ts, n_msg = streams[s_idx][nxt]
            heapq.heappush(heap, (n_ts, s_idx, nxt, n_msg))`,
    source: 'local',
  },
];
