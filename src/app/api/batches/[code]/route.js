import { NextResponse } from 'next/server';
import { sqlDb } from '@/lib/db';
import { getAuthUser, isAdminRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function DELETE(request, context) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!isAdminRole(user)) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });

  try {
    const { code } = await context.params;
    const result = await sqlDb.deleteBatch(decodeURIComponent(code));
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
