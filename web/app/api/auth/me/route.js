import { requireAuthentication } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;

  return Response.json({
    id: session.sub,
    name: session.name,
    role: session.role,
    initials: session.initials,
  });
}
