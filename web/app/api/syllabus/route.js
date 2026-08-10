import { requireAuthentication, requireRole } from '@/lib/auth';

let syllabusCoverage = [
  { subject: 'Mathematics', progress: 86, target: 'Algebra and geometry complete' },
  { subject: 'English', progress: 78, target: 'Poetry unit in progress' },
  { subject: 'Physics', progress: 91, target: 'Motion and forces completed' },
  { subject: 'History', progress: 68, target: 'World wars revision pending' },
];

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;

  return Response.json(syllabusCoverage);
}

export async function POST(request) {
  const session = requireRole(request, ['admin', 'teacher']);
  if (session instanceof Response) return session;

  const body = await request.json();
  const item = {
    subject: body.subject || 'General',
    progress: Number(body.progress || 0),
    target: body.target || '',
  };

  syllabusCoverage = [item, ...syllabusCoverage];
  return Response.json(item, { status: 201 });
}
