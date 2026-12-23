import { NextResponse } from 'next/server';
import { sqlDb } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  try {
    const { searchParams } = new URL(request.url);
    const history = await sqlDb.getAttendance(
      searchParams.get('batch'),
      searchParams.get('subject'),
      searchParams.get('date')
    );
    return NextResponse.json(history);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  try {
    const body = await request.json();
    if (!body.date || !body.batch || !body.subject || !body.records) {
      return NextResponse.json({ error: 'Date, batch, subject, and records are required' }, { status: 400 });
    }
    const session = await sqlDb.saveAttendance(body);
    return NextResponse.json(session, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
