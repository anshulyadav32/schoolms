import prisma from '@/lib/prisma';
import { requireAuthentication, requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;

  const grades = await prisma.grade.findMany({
    orderBy: { id: 'asc' },
    include: { student: true },
  });

  const mapped = grades.map((grade) => ({
    id: grade.id,
    studentName: grade.student?.name ?? 'Student',
    studentGrade: grade.student?.grade ?? '',
    subject: grade.subject,
    score: grade.score,
  }));

  return Response.json(mapped);
}

export async function POST(request) {
  const session = requireRole(request, ['admin', 'teacher']);
  if (session instanceof Response) return session;

  const body = await request.json();
  const grade = await prisma.grade.create({
    data: {
      studentId: Number(body.studentId),
      subject: body.subject,
      score: Number(body.score),
    },
    include: { student: true },
  });

  return Response.json({
    id: grade.id,
    studentName: grade.student?.name ?? 'Student',
    studentGrade: grade.student?.grade ?? '',
    subject: grade.subject,
    score: grade.score,
  }, { status: 201 });
}
