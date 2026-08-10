import prisma from '@/lib/prisma';
import { generateOtp } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const body = await request.json();
  const { email, username, phone } = body || {};

  if (!email && !username && !phone) {
    return Response.json({ error: 'Email, username, or phone is required' }, { status: 400 });
  }

  let user = null;

  if (email) user = await prisma.user.findUnique({ where: { email } });
  if (!user && username) user = await prisma.user.findUnique({ where: { username } });
  if (!user && phone) user = await prisma.user.findUnique({ where: { phone } });

  if (!user) {
    return Response.json({ error: 'User not found' }, { status: 404 });
  }

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      otpCode: otp,
      otpExpiresAt: expiresAt,
    },
  });

  return Response.json({ success: true, message: 'OTP generated. Use the received code to login.' });
}
