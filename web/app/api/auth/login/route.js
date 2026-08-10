import prisma from '@/lib/prisma';
import { verifyPassword, createSessionToken, getSessionCookie } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const body = await request.json();
  const { email, password } = body || {};

  if (!email || !password) {
    return Response.json({ error: 'Email and password are required' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !verifyPassword(password, user.password)) {
    return Response.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const token = createSessionToken(user);
  const { password: _password, ...safeUser } = user;

  return new Response(JSON.stringify(safeUser), {
    status: 200,
    headers: {
      'Set-Cookie': getSessionCookie(token),
      'Content-Type': 'application/json',
    },
  });
}
