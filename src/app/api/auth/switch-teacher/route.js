import { NextResponse } from 'next/server';
import { sqlDb } from '@/lib/db';
import { getAuthUser, isAdminRole, createSessionToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!isAdminRole(user)) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });

  try {
    const { teacherId } = await request.json();
    const teachers = await sqlDb.getTeachers();
    const teacher = teachers.find((t) => t.id === teacherId);
    if (!teacher) return NextResponse.json({ error: 'Teacher not found.' }, { status: 404 });

    const token = createSessionToken({
      sub: teacher.id,
      username: teacher.username,
      name: teacher.name,
      role: 'teacher',
    });

    return NextResponse.json({ success: true, token, teacher });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
