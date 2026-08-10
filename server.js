import express from 'express';
import path from 'path';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const db = new Database(path.join(__dirname, 'schoolms.db'));

const app = express();
app.use(express.json());

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    grade TEXT,
    initials TEXT
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    grade TEXT NOT NULL,
    guardian TEXT NOT NULL,
    status TEXT NOT NULL,
    email TEXT,
    attendance REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS teachers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    subject TEXT NOT NULL,
    experience INTEGER NOT NULL,
    status TEXT NOT NULL,
    email TEXT,
    department TEXT
  );

  CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    detail TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    status TEXT NOT NULL,
    recorded_on TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS grades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    subject TEXT NOT NULL,
    score INTEGER NOT NULL
  );
`);

const seed = db.prepare('SELECT COUNT(*) AS count FROM users');
if (seed.get().count === 0) {
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password, role, grade, initials)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertUser.run('Ava Wilson', 'ava@student.edu', 'student123', 'student', 'Grade 10A', 'AW');
  insertUser.run('Maya Patel', 'maya@teacher.edu', 'teacher123', 'teacher', 'Mathematics', 'MP');
  insertUser.run('Alex Morgan', 'admin@school.edu', 'admin123', 'admin', 'Administration', 'AM');

  const insertStudent = db.prepare(`
    INSERT INTO students (name, grade, guardian, status, email, attendance)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertStudent.run('Ava Wilson', 'Grade 10A', 'Mina Wilson', 'Present', 'ava@student.edu', 96);
  insertStudent.run('Liam Carter', 'Grade 10A', 'Noah Carter', 'Present', 'liam@student.edu', 92);
  insertStudent.run('Sofia Martin', 'Grade 10A', 'Elena Martin', 'Absent', 'sofia@student.edu', 89);

  const insertTeacher = db.prepare(`
    INSERT INTO teachers (name, subject, experience, status, email, department)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertTeacher.run('Maya Patel', 'Mathematics', 10, 'Available', 'maya@teacher.edu', 'STEM');
  insertTeacher.run('Omar Hassan', 'English', 8, 'Busy', 'omar@teacher.edu', 'Language');

  const insertAnnouncement = db.prepare(`INSERT INTO announcements (title, detail) VALUES (?, ?)`);
  insertAnnouncement.run('Parent-teacher meeting', 'Friday at 4:00 PM');
  insertAnnouncement.run('Sports day', 'Register before Thursday');

  const insertAttendance = db.prepare(`INSERT INTO attendance (student_id, status, recorded_on) VALUES (?, ?, ?)`);
  insertAttendance.run(1, 'Present', '2026-08-10');
  insertAttendance.run(2, 'Present', '2026-08-10');
  insertAttendance.run(3, 'Absent', '2026-08-10');

  const insertGrade = db.prepare(`INSERT INTO grades (student_id, subject, score) VALUES (?, ?, ?)`);
  insertGrade.run(1, 'Mathematics', 88);
  insertGrade.run(1, 'English', 82);
  insertGrade.run(2, 'Mathematics', 91);
}

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT id, name, email, role, grade, initials FROM users WHERE email = ? AND password = ?').get(email, password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  res.json(user);
});

app.get('/api/students', (_req, res) => {
  const rows = db.prepare('SELECT * FROM students ORDER BY id DESC').all();
  res.json(rows);
});

app.post('/api/students', (req, res) => {
  const { name, grade, guardian, status = 'Present', email = null, attendance = 0 } = req.body;
  const result = db.prepare(`
    INSERT INTO students (name, grade, guardian, status, email, attendance)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(name, grade, guardian, status, email, attendance);
  const created = db.prepare('SELECT * FROM students WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(created);
});

app.get('/api/teachers', (_req, res) => {
  const rows = db.prepare('SELECT * FROM teachers ORDER BY id DESC').all();
  res.json(rows);
});

app.get('/api/announcements', (_req, res) => {
  const rows = db.prepare('SELECT * FROM announcements ORDER BY id DESC').all();
  res.json(rows);
});

app.post('/api/announcements', (req, res) => {
  const { title, detail } = req.body;
  const result = db.prepare(`
    INSERT INTO announcements (title, detail)
    VALUES (?, ?)
  `).run(title, detail);
  const created = db.prepare('SELECT * FROM announcements WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(created);
});

app.get('/api/attendance', (_req, res) => {
  const rows = db.prepare(`
    SELECT a.id, a.student_id, a.status, a.recorded_on, s.name, s.grade
    FROM attendance a
    JOIN students s ON s.id = a.student_id
    ORDER BY a.id DESC
  `).all();
  res.json(rows);
});

app.post('/api/attendance', (req, res) => {
  const { studentId, status } = req.body;
  const result = db.prepare(`
    INSERT INTO attendance (student_id, status, recorded_on)
    VALUES (?, ?, ?)
  `).run(studentId, status, new Date().toISOString().slice(0, 10));
  res.status(201).json({ id: result.lastInsertRowid, studentId, status });
});

app.get('/api/grades', (_req, res) => {
  const rows = db.prepare(`
    SELECT g.id, g.subject, g.score, s.name
    FROM grades g
    JOIN students s ON s.id = g.student_id
    ORDER BY g.id DESC
  `).all();
  res.json(rows);
});

app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'dist', 'index.html')));

const port = process.env.PORT || 5001;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
