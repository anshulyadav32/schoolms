import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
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
