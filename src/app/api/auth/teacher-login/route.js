import { NextResponse } from 'next/server';
import { sqlDb } from '@/lib/db';
import { createSessionToken, checkRateLimit } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!checkRateLimit(request)) {
    return NextResponse.json(
      { error: 'Too many login attempts. Please wait a few minutes and try again.' },
      { status: 429 }
    );
  }

  try {
    const { username, password } = await request.json();
    if (!username || !password) {
      return NextResponse.json({ error: 'Username/Email and password required' }, { status: 400 });
    }

    const teacher = await sqlDb.findTeacher(username, password);
    if (!teacher) {
      return NextResponse.json({ error: 'Invalid faculty username or password.' }, { status: 401 });
    }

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
