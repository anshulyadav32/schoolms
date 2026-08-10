import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const assignments = await prisma.assignment.findMany({ orderBy: { id: 'desc' } });
  return Response.json(assignments);
}

export async function POST(request) {
  const body = await request.json();
  const assignment = await prisma.assignment.create({
    data: {
      title: body.title,
      subject: body.subject,
      dueDate: body.dueDate,
      status: body.status || 'Upcoming',
      teacher: body.teacher || 'Staff',
    },
  });
  return Response.json(assignment, { status: 201 });
}
