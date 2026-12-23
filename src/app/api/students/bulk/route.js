import { NextResponse } from 'next/server';
import { sqlDb } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  try {
    const { students } = await request.json();
    if (!Array.isArray(students) || students.length === 0) {
      return NextResponse.json({ error: 'Students array required' }, { status: 400 });
    }
    const added = await sqlDb.addBulkStudents(students);
    return NextResponse.json({ count: added.length, added }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
