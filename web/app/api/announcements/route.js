import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const announcements = await prisma.announcement.findMany({ orderBy: { id: 'desc' } });
  return Response.json(announcements);
}

export async function POST(request) {
  const body = await request.json();
  const announcement = await prisma.announcement.create({
    data: {
      title: body.title,
      detail: body.detail,
    },
  });
  return Response.json(announcement, { status: 201 });
}
