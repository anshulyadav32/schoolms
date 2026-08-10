import prisma from '@/lib/prisma';
import { requireAuthentication, requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;

  const fees = await prisma.fee.findMany({
    orderBy: { id: 'asc' },
    include: { student: true },
  });

  const mapped = fees.map((fee) => ({
    id: fee.id,
    amount: fee.amount,
    status: fee.status,
    dueDate: fee.dueDate,
    studentName: fee.student?.name ?? 'Student',
    studentGrade: fee.student?.grade ?? '',
  }));

  return Response.json(mapped);
}

export async function POST(request) {
  const session = requireRole(request, ['admin', 'teacher']);
  if (session instanceof Response) return session;

  const body = await request.json();
  const fee = await prisma.fee.create({
    data: {
      studentId: Number(body.studentId),
      amount: Number(body.amount),
      status: body.status || 'Pending',
      dueDate: body.dueDate,
    },
    include: { student: true },
  });

  return Response.json({
    id: fee.id,
    amount: fee.amount,
    status: fee.status,
    dueDate: fee.dueDate,
    studentName: fee.student?.name ?? 'Student',
    studentGrade: fee.student?.grade ?? '',
  }, { status: 201 });
}
