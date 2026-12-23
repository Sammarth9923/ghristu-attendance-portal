import { NextResponse } from 'next/server';
import { sqlDb } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  try {
    const { searchParams } = new URL(request.url);
    const batch = searchParams.get('batch') || null;
    return NextResponse.json(await sqlDb.getStudents(batch));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  try {
    const body = await request.json();
    if (!body.name || !body.collegeId || !body.batch) {
      return NextResponse.json({ error: 'Name, ISTU No, and Batch are required' }, { status: 400 });
    }
    const student = await sqlDb.addStudent(body);
    return NextResponse.json(student, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
