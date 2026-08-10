import prisma from '@/lib/prisma';
import { verifyPassword, createSessionToken, getSessionCookie } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const findUser = async ({ email, username, phone }) => {
  if (email) return prisma.user.findUnique({ where: { email } });
  if (username) return prisma.user.findUnique({ where: { username } });
  if (phone) return prisma.user.findUnique({ where: { phone } });
  return null;
};

export async function POST(request) {
  const body = await request.json();
  const { email, username, phone, password, otp } = body || {};

  if ((!password && !otp) || (!email && !username && !phone)) {
    return Response.json({ error: 'Identifier plus password or otp is required' }, { status: 400 });
  }

  const user = await findUser({ email, username, phone });

  if (!user) {
    return Response.json({ error: 'Invalid login credentials' }, { status: 401 });
  }

  const passwordMatches = password ? verifyPassword(password, user.password) : false;
  const otpMatches = otp && user.otpCode ? user.otpCode === otp && new Date(user.otpExpiresAt) > new Date() : false;

  if (!passwordMatches && !otpMatches) {
    return Response.json({ error: 'Invalid credentials or expired otp' }, { status: 401 });
  }

  if (otpMatches && !passwordMatches) {
    await prisma.user.update({ where: { id: user.id }, data: { otpCode: null, otpExpiresAt: null } });
  }

  const token = createSessionToken(user);
  const { password: _password, otpCode, otpExpiresAt, ...safeUser } = user;

  return new Response(JSON.stringify(safeUser), {
    status: 200,
    headers: {
      'Set-Cookie': getSessionCookie(token),
      'Content-Type': 'application/json',
    },
  });
}
