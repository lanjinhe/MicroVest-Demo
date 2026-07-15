const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "your_super_secret_key_123";

app.use(cors());
app.use(express.json());

// Database
const db = new sqlite3.Database('./database.db');

// 初始化数据库表
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    username TEXT UNIQUE,
    email TEXT UNIQUE,
    password TEXT,
    balance REAL DEFAULT 10000.00
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS loans (
    id INTEGER PRIMARY KEY,
    title TEXT,
    description TEXT,
    amount REAL,
    interest_rate REAL,
    term_days INTEGER,
    funded_amount REAL DEFAULT 0,
    status TEXT DEFAULT 'open'
  )`);

  // 添加测试数据
  db.get("SELECT COUNT(*) as count FROM loans", (err, row) => {
    if (row.count === 0) {
      const seed = [
        ["学生教育贷款", "支持完成学业", 5000, 8.5, 180],
        ["小微企业资金", "店铺扩张", 8000, 12.0, 365],
        ["医疗紧急借款", "家庭医疗费用", 3000, 9.0, 90]
      ];
      const stmt = db.prepare("INSERT INTO loans (title, description, amount, interest_rate, term_days) VALUES (?, ?, ?, ?, ?)");
      seed.forEach(l => stmt.run(l));
      stmt.finalize();
      console.log("✅ 测试数据已添加");
    }
  });
});

// 注册
app.post('/api/register', async (req, res) => {
  const { username, email, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  
  db.run("INSERT INTO users (username, email, password) VALUES (?, ?, ?)", 
    [username, email, hashed], function(err) {
      if (err) return res.status(400).json({ error: "用户名或邮箱已存在" });
      res.json({ message: "注册成功！", userId: this.lastID });
    });
});

// 登录
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "邮箱或密码错误" });
    }
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ 
      token, 
      user: { id: user.id, username: user.username, balance: user.balance } 
    });
  });
});

// 获取所有投资标的
app.get('/api/loans', (req, res) => {
  db.all("SELECT * FROM loans WHERE status = 'open'", [], (err, loans) => {
    res.json(loans);
  });
});

app.listen(PORT, () => {
  console.log(`✅ Server is running at http://localhost:${PORT}`);
});