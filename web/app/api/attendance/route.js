import prisma from '@/lib/prisma';
import { requireAuthentication, requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;

  const attendance = await prisma.attendance.findMany({
    orderBy: { recordedOn: 'desc' },
    include: { student: true },
  });
  return Response.json(attendance);
}

export async function POST(request) {
  const session = requireRole(request, ['admin', 'teacher']);
  if (session instanceof Response) return session;

  const body = await request.json();
  const item = await prisma.attendance.create({
    data: {
      studentId: Number(body.studentId),
      status: body.status || 'Present',
      recordedOn: new Date(),
    },
    include: { student: true },
  });
  return Response.json(item, { status: 201 });
}
