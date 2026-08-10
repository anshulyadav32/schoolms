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
      section: body.section,
      subject: body.subject,
      guardian: body.guardian,
      status: body.status || 'Present',
      email: body.email,
      attendance: Number(body.attendance || 0),
    },
  });
  return Response.json(student, { status: 201 });
}

export async function PATCH(request) {
  const session = requireRole(request, ['admin', 'teacher']);
  if (session instanceof Response) return session;

  const body = await request.json();
  const studentId = Number(body.id);
  if (!studentId) {
    return Response.json({ error: 'Student id is required' }, { status: 400 });
  }

  const data = {
    section: body.section,
    subject: body.subject,
    grade: body.grade,
    guardian: body.guardian,
    status: body.status,
    email: body.email,
    attendance: body.attendance !== undefined ? Number(body.attendance) : undefined,
  };

  const updateData = Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
  const student = await prisma.student.update({
    where: { id: studentId },
    data: updateData,
  });

  return Response.json(student);
}
