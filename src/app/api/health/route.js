import { NextResponse } from 'next/server';
import { ensureDbReady, getDbMode } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureDbReady();
    return NextResponse.json({
      status: 'healthy',
      framework: 'Next.js 15 (App Router)',
      database: getDbMode(),
      security: 'scrypt + HMAC-SHA256 Token Auth',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json({ status: 'error', error: err.message }, { status: 500 });
  }
}
