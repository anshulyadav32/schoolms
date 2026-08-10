import prisma from '@/lib/prisma';
import { requireAuthentication, verifyPassword, hashPassword, createSessionToken, getSessionCookie } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;

  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  if (!user) return Response.json({ error: 'User not found' }, { status: 404 });

  const { password, otpCode, otpExpiresAt, ...safeUser } = user;
  return Response.json(safeUser);
}

export async function PATCH(request) {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;

  const body = await request.json();
  let { name, username, email, phone, grade, section, profilePic, currentPassword, newPassword } = body || {};

  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  if (!user) return Response.json({ error: 'User not found' }, { status: 404 });

  // Store the incoming profile picture value directly in PostgreSQL.
  // Data URLs and remote image URLs are both saved as text in the user row.
  const updateData = { name, username, email, phone, grade, section, profilePic };

  if (newPassword) {
    if (!currentPassword || !verifyPassword(currentPassword, user.password)) {
      return Response.json({ error: 'Current password is required and must be correct' }, { status: 400 });
    }
    updateData.password = hashPassword(newPassword);
  }

  const updatedUser = await prisma.user.update({
    where: { id: session.sub },
    data: Object.fromEntries(Object.entries(updateData).filter(([, value]) => value !== undefined)),
  });

  const token = createSessionToken(updatedUser);

  const { password: _password, otpCode, otpExpiresAt, ...safeUser } = updatedUser;
  return new Response(JSON.stringify(safeUser), {
    status: 200,
    headers: {
      'Set-Cookie': getSessionCookie(token),
      'Content-Type': 'application/json',
    },
  });
}
