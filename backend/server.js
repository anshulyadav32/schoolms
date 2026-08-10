import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();
const prisma = new PrismaClient();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));

const verifyPassword = (password, stored) => {
  if (!stored) return false;
  const [salt, key] = stored.split(':');
  if (!salt || !key) {
    return password === stored;
  }
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(derived, 'hex'), Buffer.from(key, 'hex'));
};

app.post('/api/auth/login', async (req, res) => {
  let { email, username, phone, password, otp, identifier } = req.body;

  if (!email && !username && !phone && identifier) {
    const trimmed = identifier.trim();
    if (trimmed.includes('@')) {
      email = trimmed;
    } else if (/^\d+$/.test(trimmed)) {
      phone = trimmed;
    } else {
      username = trimmed;
    }
  }

  if ((!password && !otp) || (!email && !username && !phone)) {
    return res.status(400).json({ error: 'Identifier plus password or otp is required' });
  }

  let user = null;
  if (email) user = await prisma.user.findUnique({ where: { email } });
  if (!user && username) user = await prisma.user.findUnique({ where: { username } });
  if (!user && phone) user = await prisma.user.findUnique({ where: { phone } });

  if (!user) {
    return res.status(401).json({ error: 'Invalid login credentials' });
  }

  const passwordMatches = password ? verifyPassword(password, user.password) : false;
  const otpMatches = otp && user.otpCode ? user.otpCode === otp && new Date(user.otpExpiresAt) > new Date() : false;

  if (!passwordMatches && !otpMatches) {
    return res.status(401).json({ error: 'Invalid credentials or expired otp' });
  }

  if (otpMatches && !passwordMatches) {
    await prisma.user.update({ where: { id: user.id }, data: { otpCode: null, otpExpiresAt: null } });
  }

  const { password: _, otpCode, otpExpiresAt, ...safeUser } = user;
  res.json(safeUser);
});

app.post('/api/auth/request-otp', async (req, res) => {
  const { email, username, phone } = req.body;

  if (!email && !username && !phone) {
    return res.status(400).json({ error: 'Email, username, or phone is required' });
  }

  let user = null;
  if (email) user = await prisma.user.findUnique({ where: { email } });
  if (!user && username) user = await prisma.user.findUnique({ where: { username } });
  if (!user && phone) user = await prisma.user.findUnique({ where: { phone } });

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.user.update({
    where: { id: user.id },
    data: { otpCode: otp, otpExpiresAt: expiresAt },
  });

  return res.json({ success: true, message: 'OTP generated. Use the received code to login.' });
});

app.post('/api/auth/reset-password', async (req, res) => {
  const { email, username, phone, otp, newPassword } = req.body;

  if (!otp || !newPassword || (!email && !username && !phone)) {
    return res.status(400).json({ error: 'Identifier, otp, and newPassword are required' });
  }

  let user = null;
  if (email) user = await prisma.user.findUnique({ where: { email } });
  if (!user && username) user = await prisma.user.findUnique({ where: { username } });
  if (!user && phone) user = await prisma.user.findUnique({ where: { phone } });

  if (!user || user.otpCode !== otp || new Date(user.otpExpiresAt) <= new Date()) {
    return res.status(401).json({ error: 'Invalid otp or expired code' });
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(newPassword, salt, 64).toString('hex');
  const hashedPassword = `${salt}:${derived}`;

  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword, otpCode: null, otpExpiresAt: null },
  });

  return res.json({ success: true, message: 'Password reset successful' });
});

// Profile and simple auth helpers
app.get('/api/auth/me', async (_req, res) => {
  try {
    const id = _req.query.id;
    let user = null;
    if (id) user = await prisma.user.findUnique({ where: { id: Number(id) } });
    if (!user) user = await prisma.user.findFirst({ where: { email: 'admin@school.edu' } });
    if (!user) user = await prisma.user.findFirst();
    if (!user) return res.status(404).json({ error: 'No user found' });
    const { password: _, otpCode, otpExpiresAt, ...safeUser } = user;
    res.json(safeUser);
  } catch (e) {
    res.status(500).json({ error: 'Failed to load profile' });
  }
});

app.get('/api/auth/profile/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const { password: _, otpCode, otpExpiresAt, ...safeUser } = user;
    res.json(safeUser);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

app.put('/api/auth/profile/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { username, profilePic } = req.body;
    const data = {};
    if (typeof username === 'string') data.username = username;
    if (typeof profilePic === 'string') data.profilePic = profilePic;
    const updated = await prisma.user.update({ where: { id }, data });
    const { password: _, otpCode, otpExpiresAt, ...safeUser } = updated;
    res.json(safeUser);
  } catch (e) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

app.post('/api/auth/logout', async (_req, res) => {
  // no-op placeholder for logout in this simple demo
  res.json({ success: true });
});

app.get('/api/students', async (_req, res) => {
  const students = await prisma.student.findMany({
    orderBy: { id: 'desc' }
  });
  res.json(students);
});

app.post('/api/students', async (req, res) => {
  const { name, grade, guardian, status = 'Present', email = null, attendance = 0 } = req.body;

  const student = await prisma.student.create({
    data: { name, grade, guardian, status, email, attendance: Number(attendance) }
  });

  res.status(201).json(student);
});

app.get('/api/teachers', async (_req, res) => {
  const teachers = await prisma.teacher.findMany({
    orderBy: { id: 'desc' }
  });
  res.json(teachers);
});

app.get('/api/announcements', async (_req, res) => {
  const announcements = await prisma.announcement.findMany({
    orderBy: { id: 'desc' }
  });
  res.json(announcements);
});

app.post('/api/announcements', async (req, res) => {
  const { title, detail } = req.body;
  const announcement = await prisma.announcement.create({
    data: { title, detail }
  });
  res.status(201).json(announcement);
});

app.get('/api/attendance', async (_req, res) => {
  const records = await prisma.attendance.findMany({
    orderBy: { id: 'desc' },
    include: {
      student: {
        select: { id: true, name: true, grade: true }
      }
    }
  });

  res.json(records.map((record) => ({
    id: record.id,
    studentId: record.studentId,
    status: record.status,
    recordedOn: record.recordedOn,
    studentName: record.student.name,
    studentGrade: record.student.grade
  })));
});

app.post('/api/attendance', async (req, res) => {
  const { studentId, status } = req.body;
  const attendance = await prisma.attendance.create({
    data: {
      studentId: Number(studentId),
      status,
      recordedOn: new Date()
    }
  });

  res.status(201).json(attendance);
});

app.get('/api/grades', async (_req, res) => {
  const grades = await prisma.grade.findMany({
    orderBy: { id: 'desc' },
    include: {
      student: {
        select: { id: true, name: true }
      }
    }
  });

  res.json(grades.map((grade) => ({
    id: grade.id,
    subject: grade.subject,
    score: grade.score,
    studentId: grade.studentId,
    studentName: grade.student.name
  })));
});

app.get('/api/assignments', async (_req, res) => {
  const assignments = await prisma.assignment.findMany({
    orderBy: { id: 'desc' }
  });

  res.json(assignments);
});

app.post('/api/assignments', async (req, res) => {
  const { title, subject, dueDate, status = 'Upcoming', teacher = 'School Team' } = req.body;

  if (!title || !subject || !dueDate) {
    return res.status(400).json({ error: 'Title, subject, and due date are required' });
  }

  const assignment = await prisma.assignment.create({
    data: { title, subject, dueDate, status, teacher }
  });

  res.status(201).json(assignment);
});

app.get('/api/fees', async (_req, res) => {
  const fees = await prisma.fee.findMany({
    orderBy: { id: 'desc' },
    include: {
      student: {
        select: { id: true, name: true, grade: true }
      }
    }
  });

  res.json(fees.map((fee) => ({
    id: fee.id,
    studentId: fee.studentId,
    studentName: fee.student.name,
    studentGrade: fee.student.grade,
    amount: fee.amount,
    status: fee.status,
    dueDate: fee.dueDate
  })));
});

app.post('/api/fees', async (req, res) => {
  const { studentId, amount, status = 'Pending', dueDate } = req.body;

  if (!studentId || !amount || !dueDate) {
    return res.status(400).json({ error: 'Student, amount, and due date are required' });
  }

  const fee = await prisma.fee.create({
    data: {
      studentId: Number(studentId),
      amount: Number(amount),
      status,
      dueDate
    }
  });

  const student = await prisma.student.findUnique({
    where: { id: Number(studentId) },
    select: { id: true, name: true, grade: true }
  });

  res.status(201).json({
    ...fee,
    studentName: student?.name,
    studentGrade: student?.grade
  });
});

const distPath = path.join(__dirname, 'dist');
const indexFile = path.join(distPath, 'index.html');

if (fs.existsSync(indexFile)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => res.sendFile(indexFile));
} else {
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API route not found' });
    }

    res.status(404).json({
      error: 'Frontend build not found',
      hint: 'Run the frontend build or use the Next.js app on port 3000.'
    });
  });
}

const port = process.env.PORT || 5001;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
