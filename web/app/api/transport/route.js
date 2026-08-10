import { requireAuthentication, requireRole } from '@/lib/auth';

let busRoutes = [
  { route: 'North Loop', driver: 'Ravi Kumar', time: '7:15 AM', seats: 18 },
  { route: 'City Center', driver: 'Nisha Roy', time: '7:40 AM', seats: 14 },
  { route: 'Hill View', driver: 'Arjun Sen', time: '8:00 AM', seats: 12 },
];

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;

  return Response.json(busRoutes);
}

export async function POST(request) {
  const session = requireRole(request, ['admin', 'teacher']);
  if (session instanceof Response) return session;

  const body = await request.json();
  const route = {
    route: body.route || 'New route',
    driver: body.driver || 'Unknown',
    time: body.time || 'TBD',
    seats: Number(body.seats || 12),
  };

  busRoutes = [route, ...busRoutes];
  return Response.json(route, { status: 201 });
}
