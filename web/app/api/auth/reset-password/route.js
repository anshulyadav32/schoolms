import prisma from '@/lib/prisma';
import { hashPassword, otpIsValid } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const findUser = async ({ email, username, phone }) => {
  if (email) return prisma.user.findUnique({ where: { email } });
  if (username) return prisma.user.findUnique({ where: { username } });
  if (phone) return prisma.user.findUnique({ where: { phone } });
  return null;
};

export async function POST(request) {
  const body = await request.json();
  const { email, username, phone, otp, newPassword } = body || {};

  if (!newPassword || !otp || (!email && !username && !phone)) {
    return Response.json(
      { error: 'Identifier, otp, and newPassword are required' },
      { status: 400 }
    );
  }

  const user = await findUser({ email, username, phone });
  if (!user) {
    return Response.json({ error: 'User not found' }, { status: 404 });
  }

  if (!otpIsValid(user, otp)) {
    return Response.json({ error: 'Invalid or expired OTP' }, { status: 401 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashPassword(newPassword),
      otpCode: null,
      otpExpiresAt: null,
    },
  });

  return Response.json({ success: true, message: 'Password reset successfully' });
}
