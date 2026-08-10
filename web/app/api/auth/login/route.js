import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const body = await request.json();
  const { email, password } = body || {};

  if (!email || !password) {
    return Response.json({ error: 'Email and password are required' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || user.password !== password) {
    return Response.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const { password: _password, ...safeUser } = user;
  return Response.json(safeUser);
}
