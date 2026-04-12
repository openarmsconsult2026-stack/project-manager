import { NextResponse } from 'next/server';
import { readData } from '@/lib/fileStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = readData();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error reading data:', error);
    return NextResponse.json(
      { error: 'Failed to read data' },
      { status: 500 }
    );
  }
}
