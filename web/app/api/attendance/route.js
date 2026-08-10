import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const attendance = await prisma.attendance.findMany({
    orderBy: { recordedOn: 'desc' },
    include: { student: true },
  });
  return Response.json(attendance);
}

export async function POST(request) {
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
