let testCopies = [
  { title: 'Unit Test - Algebra', subject: 'Mathematics', score: '92%', status: 'Checked' },
  { title: 'Essay Review', subject: 'English', score: '88%', status: 'Reviewed' },
  { title: 'Motion Quiz', subject: 'Physics', score: '95%', status: 'Published' },
  { title: 'Lab Test', subject: 'Biology', score: '86%', status: 'Pending' },
];

export const dynamic = 'force-dynamic';

export async function GET() {
  return Response.json(testCopies);
}

export async function POST(request) {
  const body = await request.json();
  const item = {
    title: body.title || 'New test',
    subject: body.subject || 'General',
    score: body.score || '0%',
    status: body.status || 'Pending',
  };

  testCopies = [item, ...testCopies];
  return Response.json(item, { status: 201 });
}
