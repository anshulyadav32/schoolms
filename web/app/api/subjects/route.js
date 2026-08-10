import { requireAuthentication } from '@/lib/auth';

const defaultSubjects = [
  { name: 'Mathematics', teacher: 'Maya Patel', room: 'Room 204' },
  { name: 'English', teacher: 'Omar Hassan', room: 'Room 114' },
  { name: 'Physics', teacher: 'Aisha Khan', room: 'Lab 3' },
  { name: 'Biology', teacher: 'Grace James', room: 'Lab 2' },
  { name: 'Computer Science', teacher: 'Daniel Reed', room: 'Tech Hub' },
  { name: 'History', teacher: 'Liam Brooks', room: 'Room 306' },
];

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;

  return Response.json(defaultSubjects);
}
