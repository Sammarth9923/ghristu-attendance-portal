import { NextResponse } from 'next/server';
import { sqlDb } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  try {
    const state = await sqlDb.getState(user);
    return NextResponse.json(state);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
