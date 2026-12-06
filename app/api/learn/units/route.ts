import { NextResponse } from 'next/server';
import { getLearnUnitsData } from '@/lib/db';
import { expandUnitsTo50PerLevel } from '@/lib/units-50';

export async function GET() {
  try {
    const baseUnits = getLearnUnitsData();
    const units = expandUnitsTo50PerLevel(baseUnits);
    return NextResponse.json({ units });
  } catch (error) {
    console.error('Error fetching units:', error);
    return NextResponse.json({ error: 'Failed to fetch units' }, { status: 500 });
  }
}
