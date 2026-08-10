import prisma from '@/lib/prisma';
import { requireAuthentication, requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;

  const announcements = await prisma.announcement.findMany({ orderBy: { id: 'desc' } });
  return Response.json(announcements);
}

export async function POST(request) {
  const session = requireRole(request, ['admin', 'teacher']);
  if (session instanceof Response) return session;

  const body = await request.json();
  const announcement = await prisma.announcement.create({
    data: {
      title: body.title,
      detail: body.detail,
    },
  });
  return Response.json(announcement, { status: 201 });
}
