import prisma from '@/lib/prisma';
import { requireAuthentication, requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;

  const students = await prisma.student.findMany({
    orderBy: { id: 'asc' },
    include: {
      fees: true,
      grades: true,
      attendanceRecords: true,
    },
  });
  return Response.json(students);
}

export async function POST(request) {
  const session = requireRole(request, ['admin', 'teacher']);
  if (session instanceof Response) return session;

  const body = await request.json();
  const student = await prisma.student.create({
    data: {
      name: body.name,
      grade: body.grade,
      guardian: body.guardian,
      status: body.status || 'Present',
      email: body.email,
      attendance: Number(body.attendance || 0),
    },
  });
  return Response.json(student, { status: 201 });
}
