import { NextResponse } from 'next/server';
import { sqlDb } from '@/lib/db';
import { getAuthUser, isAdminRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// Admin-only: Edit a student's attendance status (P/A/L/E) across sessions
export async function PATCH(request, context) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!isAdminRole(user)) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });

  try {
    const { id } = await context.params;
    const body = await request.json();
    if (!Array.isArray(body.updates) || body.updates.length === 0) {
      return NextResponse.json({ error: 'Updates array required.' }, { status: 400 });
    }
    const result = await sqlDb.updateStudentAttendance(id, body.updates);
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Admin-only: Reset (delete) all attendance marks for a single student
export async function DELETE(request, context) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!isAdminRole(user)) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });

  try {
    const { id } = await context.params;
    const result = await sqlDb.resetStudentAttendance(id);
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
