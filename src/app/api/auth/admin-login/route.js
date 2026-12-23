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
      return NextResponse.json({ error: 'Username and password required' }, { status: 400 });
    }

    const admin = await sqlDb.findAdmin(username, password);
    if (!admin) {
      return NextResponse.json(
        { error: 'Invalid administrator credentials. Access denied.' },
        { status: 401 }
      );
    }

    const token = createSessionToken({
      sub: admin.username,
      username: admin.username,
      name: admin.name,
      role: admin.role,
    });

    return NextResponse.json({ success: true, token, user: admin });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
