import { NextResponse } from 'next/server';
import { sqlDb } from '@/lib/db';
import { getAuthUser, isAdminRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!isAdminRole(user)) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });

  try {
    const body = await request.json();
    const summary = await sqlDb.importBackup(body);
    const data = await sqlDb.getState(user);
    return NextResponse.json({ success: true, restored: summary, data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
