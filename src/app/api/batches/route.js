import { NextResponse } from 'next/server';
import { sqlDb } from '@/lib/db';
import { getAuthUser, isAdminRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  try {
    return NextResponse.json(await sqlDb.getBatches());
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(request) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!isAdminRole(user)) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });

  try {
    const body = await request.json();
    if (!body?.batchCode || !String(body.batchCode).trim()) {
      return NextResponse.json({ error: 'Batch code is required (e.g. FA8, FB1).' }, { status: 400 });
    }
    const created = await sqlDb.addBatch(body.batchCode, body.description || '');
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
