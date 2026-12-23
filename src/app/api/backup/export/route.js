import { NextResponse } from 'next/server';
import { sqlDb } from '@/lib/db';
import { getAuthUser, isAdminRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!isAdminRole(user)) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });

  try {
    const backup = await sqlDb.exportBackup();
    return new NextResponse(JSON.stringify(backup, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': 'attachment; filename="ghristu_backup.json"',
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
