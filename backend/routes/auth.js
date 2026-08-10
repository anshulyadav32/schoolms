import express from 'express';
import prisma from '../prismaClient.js';
import crypto from 'crypto';

const router = express.Router();

const verifyPassword = (password, stored) => {
  if (!stored) return false;
  const [salt, key] = stored.split(':');
  if (!salt || !key) {
    return password === stored;
  }
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(derived, 'hex'), Buffer.from(key, 'hex'));
};

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

router.post('/login', async (req, res) => {
  const { email, username, phone, password, otp } = req.body;

  if (!password || (!email && !username && !phone)) {
    return res.status(400).json({ error: 'Email, username, or phone plus password is required' });
  }

  let user = null;
  if (email) user = await prisma.user.findUnique({ where: { email } });
  if (!user && username) user = await prisma.user.findUnique({ where: { username } });
  if (!user && phone) user = await prisma.user.findUnique({ where: { phone } });

  if (!user) return res.status(401).json({ error: 'Invalid login credentials' });

  const passwordMatches = verifyPassword(password, user.password);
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

router.post('/request-otp', async (req, res) => {
  const { email, username, phone } = req.body;
  if (!email && !username && !phone) {
    return res.status(400).json({ error: 'Email, username, or phone is required' });
  }

  let user = null;
  if (email) user = await prisma.user.findUnique({ where: { email } });
  if (!user && username) user = await prisma.user.findUnique({ where: { username } });
  if (!user && phone) user = await prisma.user.findUnique({ where: { phone } });

  if (!user) return res.status(404).json({ error: 'User not found' });

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await prisma.user.update({ where: { id: user.id }, data: { otpCode: otp, otpExpiresAt: expiresAt } });

  res.json({ success: true, message: 'OTP generated. Enter it with password to login.' });
});

export default router;
