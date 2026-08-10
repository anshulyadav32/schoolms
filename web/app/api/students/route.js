import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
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
