import prisma from '@/lib/prisma';
import { requireAuthentication } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;

  const teachers = await prisma.teacher.findMany({ orderBy: { id: 'asc' } });
  return Response.json(teachers);
}
