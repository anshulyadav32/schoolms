import { requireAuthentication } from '@/lib/auth';

const defaultTimetable = [
  { day: 'Monday', slots: ['Math • 9:00 AM', 'English • 11:00 AM', 'Science • 2:00 PM'] },
  { day: 'Tuesday', slots: ['Physics • 9:30 AM', 'Art • 1:00 PM', 'Computer Science • 3:00 PM'] },
  { day: 'Wednesday', slots: ['Biology • 9:00 AM', 'History • 10:30 AM', 'Sports • 2:30 PM'] },
  { day: 'Thursday', slots: ['Mathematics • 8:30 AM', 'English • 12:00 PM', 'Coding Lab • 3:00 PM'] },
  { day: 'Friday', slots: ['Physics • 9:00 AM', 'Geography • 11:30 AM', 'Club • 3:00 PM'] },
];

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;

  return Response.json(defaultTimetable);
}
