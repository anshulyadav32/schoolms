let syllabusCoverage = [
  { subject: 'Mathematics', progress: 86, target: 'Algebra and geometry complete' },
  { subject: 'English', progress: 78, target: 'Poetry unit in progress' },
  { subject: 'Physics', progress: 91, target: 'Motion and forces completed' },
  { subject: 'History', progress: 68, target: 'World wars revision pending' },
];

export const dynamic = 'force-dynamic';

export async function GET() {
  return Response.json(syllabusCoverage);
}

export async function POST(request) {
  const body = await request.json();
  const item = {
    subject: body.subject || 'General',
    progress: Number(body.progress || 0),
    target: body.target || '',
  };

  syllabusCoverage = [item, ...syllabusCoverage];
  return Response.json(item, { status: 201 });
}
