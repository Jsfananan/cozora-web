import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { getBundlesWithSessions } from '@/lib/supabase/admin';

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const bundles = await getBundlesWithSessions();
    return NextResponse.json(bundles);
  } catch (error) {
    console.error('[GET /api/admin/bundles]', error);
    return NextResponse.json(
      { error: 'Failed to fetch bundles' },
      { status: 500 }
    );
  }
}
