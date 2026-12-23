import { NextResponse } from 'next/server';
import { callCalendarReady, getSlots } from '@/lib/call/calendar';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const headers = { 'Cache-Control': 'no-store' };
  if (!callCalendarReady()) return NextResponse.json({ slots: null }, { headers });
  try {
    const fresh = new URL(req.url).searchParams.has('fresh');
    return NextResponse.json({ slots: await getSlots(fresh) }, { headers });
  } catch (e) {
    console.error('call slots', (e as Error).message);
    return NextResponse.json({ slots: null }, { headers });
  }
}
