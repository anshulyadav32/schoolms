import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const teachers = await prisma.teacher.findMany({ orderBy: { id: 'asc' } });
  return Response.json(teachers);
}
