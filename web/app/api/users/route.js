import prisma from '@/lib/prisma';
import { requireRole, hashPassword } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = requireRole(request, ['admin']);
  if (session instanceof Response) return session;

  const users = await prisma.user.findMany({
    orderBy: { id: 'desc' },
    select: { id: true, name: true, email: true, username: true, role: true },
  });

  return Response.json(users);
}

export async function POST(request) {
  const session = requireRole(request, ['admin']);
  if (session instanceof Response) return session;

  const body = await request.json();
  const requiredFields = ['name', 'email', 'username', 'password'];
  for (const field of requiredFields) {
    if (!body[field]) {
      return Response.json({ error: `${field} is required` }, { status: 400 });
    }
  }

  const hashed = hashPassword(body.password);
  const user = await prisma.user.create({
    data: {
      name: body.name,
      email: body.email,
      username: body.username,
      phone: body.phone || null,
      password: hashed,
      role: body.role || 'admin',
      grade: body.grade || null,
      section: body.section || null,
      profilePic: body.profilePic || null,
      initials: body.name ? body.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() : null,
    },
    select: { id: true, name: true, email: true, username: true, role: true },
  });

  return Response.json(user, { status: 201 });
}
